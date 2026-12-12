import mongoose from "mongoose";

import env from "../config/env.js";
import Post from "../models/Post.js";
import { createAndEmit } from "../services/notificationService.js";
import asyncHandler from "../utils/asyncHandler.js";


export const toggleLike = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const viewerId = req.user._id;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ status: "error", message: "Post not found." });
  }

  const post = await Post.findOne({ _id: id, isHidden: false }).select("author likes likesCount");

  if (!post) {
    return res.status(404).json({ status: "error", message: "Post not found." });
  }

  const viewerKey = String(viewerId);
  const alreadyLiked = post.likes.some((likeId) => String(likeId) === viewerKey);

  if (alreadyLiked) {

    const result = await Post.updateOne(
      { _id: post._id, likes: viewerId },
      { $pull: { likes: viewerId }, $inc: { likesCount: -1 } }
    );

    if (result.modifiedCount === 0) {
      const fresh = await Post.findById(post._id).select("likesCount");
      return res.json({
        status: "success",
        liked: false,
        likesCount: fresh?.likesCount ?? 0,
      });
    }

    return res.json({
      status: "success",
      liked: false,
      likesCount: Math.max(0, post.likesCount - 1),
    });
  }


  const result = await Post.updateOne(
    { _id: post._id, likes: { $ne: viewerId } },
    { $addToSet: { likes: viewerId }, $inc: { likesCount: 1 } }
  );

  if (result.modifiedCount === 0) {
    const fresh = await Post.findById(post._id).select("likesCount");
    return res.json({
      status: "success",
      liked: true,
      likesCount: fresh?.likesCount ?? post.likesCount,
    });
  }


  try {
    await createAndEmit({
      recipient: post.author,
      sender: viewerId,
      type: "like",
      post: post._id,
    });
  } catch (err) {
    if (!env.isProduction) {
      console.error("[notification] failed to emit like notification:", err);
    }
  }

  return res.json({
    status: "success",
    liked: true,
    likesCount: post.likesCount + 1,
  });
});

export default { toggleLike };

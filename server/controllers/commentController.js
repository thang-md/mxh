import mongoose from "mongoose";

import env from "../config/env.js";
import Comment from "../models/Comment.js";
import Post from "../models/Post.js";
import { createAndEmit } from "../services/notificationService.js";
import asyncHandler from "../utils/asyncHandler.js";


const AUTHOR_PUBLIC_FIELDS = "username name avatar";


const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 50;


const resolveLimit = (raw) => {
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return DEFAULT_PAGE_SIZE;
  return Math.min(parsed, MAX_PAGE_SIZE);
};


const resolveCursor = (raw) => {
  if (typeof raw !== "string" || raw.length === 0) return null;
  if (!mongoose.isValidObjectId(raw)) return null;
  return new mongoose.Types.ObjectId(raw);
};


export const createComment = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const { content } = req.body;

  if (!mongoose.isValidObjectId(postId)) {
    return res.status(404).json({ status: "error", message: "Post not found." });
  }


  const post = await Post.findOne({ _id: postId, isHidden: false }).select("author");
  if (!post) {
    return res.status(404).json({ status: "error", message: "Post not found." });
  }

  const comment = await Comment.create({
    post: post._id,
    author: req.user._id,
    content: typeof content === "string" ? content.trim() : "",
  });


  await Post.findByIdAndUpdate(post._id, { $inc: { commentsCount: 1 } });

  await comment.populate("author", AUTHOR_PUBLIC_FIELDS);


  try {
    await createAndEmit({
      recipient: post.author,
      sender: req.user._id,
      type: "comment",
      post: post._id,
    });
  } catch (err) {
    if (!env.isProduction) {
      console.error("[notification] failed to emit comment notification:", err);
    }
  }

  return res.status(201).json({ status: "success", comment });
});


export const getCommentsByPost = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const limit = resolveLimit(req.query.limit);
  const cursor = resolveCursor(req.query.cursor);

  if (!mongoose.isValidObjectId(postId)) {
    return res.status(404).json({ status: "error", message: "Post not found." });
  }


  const postExists = await Post.exists({ _id: postId, isHidden: false });
  if (!postExists) {
    return res.status(404).json({ status: "error", message: "Post not found." });
  }

  const filter = {
    post: postId,
    ...(cursor ? { _id: { $lt: cursor } } : {}),
  };


  const docs = await Comment.find(filter)
    .sort({ _id: -1 })
    .limit(limit + 1)
    .populate("author", AUTHOR_PUBLIC_FIELDS);

  const hasMore = docs.length > limit;
  const items = hasMore ? docs.slice(0, limit) : docs;
  const nextCursor = hasMore ? String(items[items.length - 1]._id) : null;

  return res.json({
    status: "success",
    items,
    nextCursor,
    hasMore,
  });
});


const canDeleteComment = (comment, post, user) => {
  if (!user) return false;
  if (user.role === "admin") return true;
  if (comment.author.equals(user._id)) return true;
  if (post && post.author.equals(user._id)) return true;
  return false;
};


export const deleteComment = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ status: "error", message: "Comment not found." });
  }

  const comment = await Comment.findById(id);
  if (!comment) {
    return res.status(404).json({ status: "error", message: "Comment not found." });
  }

  const post = await Post.findById(comment.post).select("author");

  if (!canDeleteComment(comment, post, req.user)) {
    return res
      .status(403)
      .json({ status: "error", message: "You are not allowed to delete this comment." });
  }

  await comment.deleteOne();

  return res.json({ status: "success" });
});

export default {
  createComment,
  getCommentsByPost,
  deleteComment,
};

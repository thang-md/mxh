import mongoose from "mongoose";

// Trending is ordered by likesCount, createdAt, then _id. A single ObjectId
// cannot represent that ordering, so the cursor carries all three values.
export const encodeTrendingCursor = (post) =>
  Buffer.from(
    JSON.stringify({
      likesCount: post.likesCount,
      createdAt: new Date(post.createdAt).getTime(),
      id: String(post._id),
    })
  ).toString("base64url");

export const decodeTrendingCursor = (raw) => {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 256) return null;

  try {
    const value = JSON.parse(Buffer.from(raw, "base64url").toString("utf8"));
    if (
      !Number.isSafeInteger(value?.likesCount) ||
      value.likesCount < 0 ||
      !Number.isSafeInteger(value?.createdAt) ||
      value.createdAt < 0 ||
      !mongoose.isValidObjectId(value?.id)
    ) {
      return null;
    }

    return {
      likesCount: value.likesCount,
      createdAt: new Date(value.createdAt),
      id: new mongoose.Types.ObjectId(value.id),
    };
  } catch {
    return null;
  }
};

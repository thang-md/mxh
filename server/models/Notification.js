import mongoose from "mongoose";

const { Schema, model } = mongoose;


const NOTIFICATION_TYPES = ["like", "comment", "follow"];

const POST_REQUIRED_TYPES = new Set(["like", "comment"]);

const notificationSchema = new Schema(
  {
    recipient: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Notification recipient is required."],
      index: true,
    },
    sender: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Notification sender is required."],
    },
    type: {
      type: String,
      required: [true, "Notification type is required."],
      enum: {
        values: NOTIFICATION_TYPES,
        message: "Notification type must be one of: like, comment, follow.",
      },
    },

    post: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      default: null,
      validate: {
        validator(value) {
          if (POST_REQUIRED_TYPES.has(this.type)) {
            return value != null;
          }
          return true;
        },
        message: "Notification post is required for like and comment types.",
      },
    },
    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);


notificationSchema.index({ createdAt: -1 });
notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });


notificationSchema.pre("validate", function () {
  if (this.recipient && this.sender && this.recipient.equals(this.sender)) {
    this.invalidate("sender", "A notification cannot be sent to its own recipient.");
  }
});

const Notification = model("Notification", notificationSchema);

export default Notification;

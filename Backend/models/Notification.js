import mongoose, { Schema } from "mongoose";
import { publishNotificationEvent } from "../utils/notificationBus.js";
const NotificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    category: {
      type: String,
      enum: ["Order", "Recommendation", "Monitoring", "Community", "Consultation", "System"],
      default: "System"
    },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    message: { type: String, required: true, trim: true, maxlength: 500 },
    isRead: { type: Boolean, default: false, index: true }
  },
  {
    timestamps: true,
    collection: "notifications"
  }
);
NotificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });
NotificationSchema.post("save", function emitSavedNotification(doc) {
  publishNotificationEvent(doc.userId.toString(), {
    type: "created",
    notification: {
      _id: doc._id.toString(),
      category: doc.category,
      title: doc.title,
      message: doc.message,
      isRead: Boolean(doc.isRead),
      createdAt: (doc.createdAt || /* @__PURE__ */ new Date()).toISOString()
    }
  });
});
const Notification = mongoose.model("Notification", NotificationSchema);
export {
  Notification
};

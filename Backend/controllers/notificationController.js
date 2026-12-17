import { Notification } from "../models/Notification.js";
import {
  publishNotificationEvent,
  subscribeNotificationStream
} from "../utils/notificationBus.js";
async function streamNotifications(req, res) {
  const userId = req.user.id;
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();
  const unreadCount = await Notification.countDocuments({ userId, isRead: false });
  res.write(
    `event: connected
data: ${JSON.stringify({
      type: "connected",
      unreadCount,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    })}

`
  );
  const unsubscribe = subscribeNotificationStream(userId, res);
  const heartbeat = setInterval(() => {
    try {
      res.write(": keepalive\n\n");
    } catch {
      clearInterval(heartbeat);
      unsubscribe();
    }
  }, 25e3);
  req.on("close", () => {
    clearInterval(heartbeat);
    unsubscribe();
    res.end();
  });
}
async function listNotifications(req, res) {
  const notifications = await Notification.find({ userId: req.user.id }).sort({ isRead: 1, createdAt: -1 }).limit(50).lean();
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  res.json({ notifications, unreadCount });
}
async function markNotificationRead(req, res) {
  const { id } = req.params;
  const updated = await Notification.findByIdAndUpdate(
    id,
    { $set: { isRead: true } },
    { new: true }
  ).lean();
  const unreadCount = await Notification.countDocuments({
    userId: req.user.id,
    isRead: false
  });
  publishNotificationEvent(req.user.id, { type: "sync", unreadCount });
  res.json({ notification: updated });
}
async function markAllNotificationsRead(req, res) {
  await Notification.updateMany({ userId: req.user.id, isRead: false }, { $set: { isRead: true } });
  publishNotificationEvent(req.user.id, { type: "sync", unreadCount: 0 });
  res.json({ message: "All notifications marked as read." });
}
async function deleteNotification(req, res) {
  const { id } = req.params;
  await Notification.deleteOne({ _id: id });
  const unreadCount = await Notification.countDocuments({
    userId: req.user.id,
    isRead: false
  });
  publishNotificationEvent(req.user.id, { type: "sync", unreadCount });
  res.json({ message: "Notification removed." });
}
export {
  deleteNotification,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  streamNotifications
};

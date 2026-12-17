import { useEffect, useState } from "react";
import { Bell, CheckCheck, Trash2 } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import {
  getLocalizedNotificationMessage,
  getLocalizedNotificationTitle
} from "../../utils/demoContentLocalization";
import { formatDateTimeID, formatNumberID } from "../../utils/formatters";
function NotificationsPage() {
  const { user, refreshUnreadCount, notificationSyncTick } = useAuth();
  const { bi, language, tStatus } = useLanguage();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const userTz = user?.regionLocation?.provinceCode || user?.region;
  const loadNotifications = async (silent = false) => {
    if (!silent) {
      setLoading(true);
    }
    setError("");
    try {
      const res = await apiRequest("/notifications");
      setNotifications(res.notifications);
      await refreshUnreadCount();
    } catch (err) {
      if (!silent) {
        setError(
          err instanceof Error ? err.message : bi("Unable to load notifications.", "Gagal memuat notifikasi.")
        );
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };
  useEffect(() => {
    void loadNotifications(false);
  }, []);
  useEffect(() => {
    if (notificationSyncTick > 0) {
      void loadNotifications(true);
    }
  }, [notificationSyncTick]);
  const handleMarkRead = async (id) => {
    try {
      await apiRequest(`/notifications/${id}/read`, { method: "PATCH" });
      await loadNotifications();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Failed to mark notification read.", "Gagal menandai notifikasi telah dibaca.")
      );
    }
  };
  const handleMarkAllRead = async () => {
    try {
      await apiRequest("/notifications/read-all", { method: "PATCH" });
      await loadNotifications();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Failed to mark all notifications read.", "Gagal menandai semua telah dibaca.")
      );
    }
  };
  const handleDelete = async (id) => {
    try {
      await apiRequest(`/notifications/${id}`, { method: "DELETE" });
      await loadNotifications();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Failed to remove notification.", "Gagal menghapus notifikasi.")
      );
    }
  };
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  return <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            {bi("Alerts & Notifications", "Peringatan & Notifikasi")}
          </h2>
          <p className="text-sm text-slate-600">
            {bi(
    "Real-time order updates, high-priority field recommendations, and community forum replies.",
    "Pembaruan pesanan real-time, rekomendasi lapangan prioritas tinggi, dan balasan forum."
  )}
          </p>
        </div>

        {unreadCount > 0 ? <button
    type="button"
    onClick={() => void handleMarkAllRead()}
    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:border-emerald-700 hover:text-emerald-800"
  >
            <CheckCheck className="h-4 w-4 text-emerald-700" />
            <span>
              {bi("Mark All Read", "Tandai Semua Dibaca")} ({formatNumberID(unreadCount, 0)})
            </span>
          </button> : null}
      </div>

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div> : null}

      {loading ? <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white" />)}
        </div> : notifications.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <Bell className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 text-base font-semibold text-slate-900">
            {bi("All caught up", "Semua sudah terbaca")}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {bi(
    "No unread alerts or marketplace updates right now.",
    "Tidak ada peringatan atau pembaruan marketplace yang belum dibaca saat ini."
  )}
          </p>
        </div> : <div className="space-y-3">
          {notifications.map((n) => <article
    key={n._id}
    className={`flex flex-wrap items-start justify-between gap-4 rounded-xl border p-5 ${n.isRead ? "border-slate-200 bg-slate-50/70" : "border-emerald-200 bg-white"}`}
  >
              <div className="min-w-0 flex-1">
                <div className="text-xs font-medium text-slate-500">
                  {tStatus(n.category)} ·{" "}
                  <span className="font-mono tabular-nums">
                    {formatDateTimeID(n.createdAt, userTz)}
                  </span>
                  {!n.isRead ? <span className="ml-2 font-semibold text-emerald-700">
                      {bi("Unread", "Belum Dibaca")}
                    </span> : null}
                </div>
                <h3 className="mt-1 font-display text-sm font-bold text-slate-900">
                  {getLocalizedNotificationTitle(n.title, language)}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {getLocalizedNotificationMessage(n.message, language)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {!n.isRead ? <button
    type="button"
    onClick={() => void handleMarkRead(n._id)}
    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-700 hover:text-emerald-800"
  >
                    {bi("Mark Read", "Tandai Dibaca")}
                  </button> : null}
                <button
    type="button"
    onClick={() => void handleDelete(n._id)}
    aria-label={bi("Delete notification", "Hapus notifikasi")}
    className="rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50"
  >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>)}
        </div>}
    </div>;
}
export {
  NotificationsPage
};

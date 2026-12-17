import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Inbox,
  MessagesSquare,
  RefreshCw,
  ShieldCheck,
  Star
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { StatusText } from "../../components/StatusText";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import {
  getLocalizedConsultantActivitySubtitle,
  getLocalizedConsultantActivityTitle,
  getLocalizedDemoText
} from "../../utils/demoContentLocalization";
import { formatDateID, formatDateTimeID, formatNumberID } from "../../utils/formatters";
function ConsultantDashboardPage() {
  const { user } = useAuth();
  const { bi, language, tEnum, tStatus } = useLanguage();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const userTz = user?.regionLocation?.provinceCode || user?.region;
  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/consultants/dashboard");
      setData(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load Consultant Dashboard.", "Gagal memuat Dashboard Konsultan.")
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void loadDashboard();
  }, []);
  if (loading) {
    return <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map((n) => <div key={n} className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white" />)}
        </div>
        <div className="h-72 animate-pulse rounded-xl border border-slate-200 bg-white" />
      </div>;
  }
  if (error || !data) {
    return <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        <p className="font-semibold">
          {bi("Unable to load Consultant Dashboard", "Gagal memuat Dashboard Konsultan")}
        </p>
        <p className="mt-1">{error}</p>
        <button
      type="button"
      onClick={() => void loadDashboard()}
      className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2 text-xs font-semibold text-white"
    >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>{bi("Retry", "Coba Lagi")}</span>
        </button>
      </div>;
  }
  const { consultant, stats, recentRequests, upcomingSchedules, recentActivities } = data;
  return <div className="space-y-6">
      {
    /* Welcome Header */
  }
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              {bi(`Welcome back, ${consultant.name}!`, `Selamat datang kembali, ${consultant.name}!`)}
            </h2>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
              <span>{bi("Verified Consultant", "Konsultan Terverifikasi")}</span>
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {bi("Specialization:", "Spesialisasi:")}{" "}
            <span className="font-medium text-slate-800">
              {getLocalizedDemoText(consultant.expertiseArea, language)}
            </span>{" "}
            ·{" "}
            {consultant.acceptingRequests ? bi(
    "Currently accepting new consultation requests",
    "Sedang menerima permintaan konsultasi baru"
  ) : bi(
    "Request intake paused in Consultant Profile",
    "Penerimaan permintaan dijeda di Profil Konsultan"
  )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
    type="button"
    onClick={() => navigate("/consultant/requests")}
    className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900"
  >
            <Inbox className="h-4 w-4" />
            <span>
              {bi("Review Requests", "Tinjau Permintaan")} ({formatNumberID(stats.pendingRequests, 0)})
            </span>
          </button>
          <button
    type="button"
    onClick={() => void loadDashboard()}
    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-emerald-700 hover:text-emerald-800"
  >
            <RefreshCw className="h-4 w-4" />
            <span>{bi("Refresh", "Segarkan")}</span>
          </button>
        </div>
      </div>

      {
    /* 5 KPI Cards */
  }
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{bi("Total Requests", "Total Permintaan")}</span>
            <Inbox className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900">
            {formatNumberID(stats.totalRequests, 0)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            {bi("Assigned & open queue", "Antrean ditugaskan & terbuka")}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{bi("Pending Requests", "Permintaan Tertunda")}</span>
            <CalendarClock className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-amber-700">
            {formatNumberID(stats.pendingRequests, 0)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            {bi("Awaiting your decision", "Menunggu keputusan Anda")}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{bi("Active Consultations", "Konsultasi Aktif")}</span>
            <MessagesSquare className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-emerald-800">
            {formatNumberID(stats.activeConsultations, 0)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            {bi("Scheduled & in progress", "Dijadwalkan & berlangsung")}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{bi("Completed", "Selesai")}</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900">
            {formatNumberID(stats.completedConsultations, 0)}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            {bi("Closed & reported sessions", "Sesi selesai & terlapor")}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>{bi("Average Rating", "Rata-rata Rating")}</span>
            <Star className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900">
            {stats.averageRating > 0 ? formatNumberID(stats.averageRating, 1) : "—"}
          </div>
          <div className="mt-1.5 text-xs tabular-nums text-slate-500">
            {formatNumberID(stats.totalRatings, 0)} {bi("reviews", "ulasan")}
          </div>
        </div>
      </div>

      {
    /* Main Content Grid */
  }
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {
    /* Recent Consultation Requests */
  }
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                {bi("Recent Consultation Requests", "Permintaan Konsultasi Terbaru")}
              </h3>
              <p className="text-xs text-slate-500">
                {bi(
    "Direct and open farmer/user advisory requests",
    "Permintaan pendampingan langsung dan terbuka dari petani/pengguna"
  )}
              </p>
            </div>
            <button
    type="button"
    onClick={() => navigate("/consultant/requests")}
    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline"
  >
              <span>{bi("All Requests", "Semua Permintaan")}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {recentRequests.length === 0 ? <div className="rounded-lg border border-dashed border-slate-200 p-8 text-center">
              <Inbox className="mx-auto h-7 w-7 text-slate-400" />
              <p className="mt-2 text-sm font-semibold text-slate-800">
                {bi("No incoming requests right now", "Belum ada permintaan masuk saat ini")}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {bi(
    "Requests submitted by Farmers and Users will appear here automatically.",
    "Permintaan yang dikirim oleh Petani dan Pengguna akan muncul otomatis di sini."
  )}
              </p>
            </div> : <div className="divide-y divide-slate-100">
              {recentRequests.map((req) => <div
    key={req._id}
    className="flex flex-wrap items-center justify-between gap-3 py-3.5"
  >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {req.requestCode ? <span className="font-mono text-xs font-semibold text-slate-500">
                          {req.requestCode}
                        </span> : null}
                      <span className="truncate text-sm font-semibold text-slate-900">
                        {getLocalizedDemoText(req.topic, language)}
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {req.requesterName} ({tStatus(req.requesterRole)}) ·{" "}
                      {tEnum("consultationCategory", req.category)} ·{" "}
                      <span className="font-mono tabular-nums">
                        {formatDateID(req.createdAt, userTz)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusText status={req.status} />
                    <button
    type="button"
    onClick={() => navigate(
      req.status === "pending" || req.status === "open" ? "/consultant/requests" : `/consultant/active/${req._id}`
    )}
    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-700 hover:text-emerald-800"
  >
                      {bi("Open", "Buka")}
                    </button>
                  </div>
                </div>)}
            </div>}
        </section>

        {
    /* Upcoming Schedule & Recent Activity */
  }
        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-slate-900">
                {bi("Upcoming Schedule", "Jadwal Mendatang")}
              </h3>
              <button
    type="button"
    onClick={() => navigate("/consultant/schedule")}
    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline"
  >
                <span>{bi("Calendar", "Kalender")}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {upcomingSchedules.length === 0 ? <div className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                {bi(
    "No upcoming scheduled sessions. Accept pending requests to schedule consultation slots.",
    "Belum ada sesi terjadwal mendatang. Terima permintaan tertunda untuk menjadwalkan sesi."
  )}
              </div> : <div className="space-y-2.5">
                {upcomingSchedules.map((slot) => <div
    key={slot._id}
    className="flex items-start justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/70 p-3"
  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-slate-900">
                        {getLocalizedDemoText(slot.title, language)}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-600">
                        {bi("With", "Dengan")} {slot.requesterName} ·{" "}
                        {tEnum("consultationCategory", slot.category)}
                      </div>
                      <div className="mt-1 font-mono text-xs tabular-nums text-emerald-800">
                        {formatDateTimeID(slot.startTime, userTz)}
                      </div>
                    </div>
                    <StatusText status={slot.status} />
                  </div>)}
              </div>}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="mb-3 font-display text-base font-semibold text-slate-900">
              {bi("Recent Activity", "Aktivitas Terbaru")}
            </h3>
            {recentActivities.length === 0 ? <p className="text-xs text-slate-500">
                {bi(
    "Your recent consultation messages and submitted reports will appear here.",
    "Pesan konsultasi terbaru dan laporan yang dikirim akan muncul di sini."
  )}
              </p> : <div className="divide-y divide-slate-100">
                {recentActivities.map((act) => <div key={act.id} className="py-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-900">
                        {getLocalizedConsultantActivityTitle(act.title, language)}
                      </span>
                      <span className="font-mono tabular-nums text-slate-400">
                        {formatDateID(act.timestamp, userTz)}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-xs text-slate-500">
                      {getLocalizedConsultantActivitySubtitle(act.subtitle, language)}
                    </div>
                  </div>)}
              </div>}
          </section>
        </div>
      </div>
    </div>;
}
export {
  ConsultantDashboardPage
};

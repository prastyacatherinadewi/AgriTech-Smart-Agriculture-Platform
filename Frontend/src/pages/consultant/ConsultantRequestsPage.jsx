import { useEffect, useState } from "react";
import { Calendar, CheckCircle2, Eye, Inbox, XCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Modal } from "../../components/Modal";
import { StatusText } from "../../components/StatusText";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import { getLocalizedDemoText } from "../../utils/demoContentLocalization";
import { formatDateID, formatDateTimeID, getIndonesianTimezone } from "../../utils/formatters";
function toLocalDateTimeInput(value) {
  const dt = value ? new Date(value) : new Date(Date.now() + 2 * 60 * 60 * 1e3);
  if (Number.isNaN(dt.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(
    dt.getHours()
  )}:${pad(dt.getMinutes())}`;
}
function ConsultantRequestsPage() {
  const { user } = useAuth();
  const { bi, language, tEnum, tStatus } = useLanguage();
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [detailTarget, setDetailTarget] = useState(null);
  const [acceptTarget, setAcceptTarget] = useState(null);
  const [scheduledAt, setScheduledAt] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("45");
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [modalError, setModalError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const userTz = getIndonesianTimezone(user?.regionLocation?.provinceCode, user?.region);
  const loadRequests = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest(
        "/consultants/consultations?scope=inbox"
      );
      setRequests(res.consultations);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load consultation requests.", "Gagal memuat permintaan konsultasi.")
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void loadRequests();
  }, []);
  const openAcceptModal = (item) => {
    setModalError("");
    setNotice("");
    setAcceptTarget(item);
    setScheduledAt(toLocalDateTimeInput(item.requestedSchedule));
    setDurationMinutes(String(item.durationMinutes || 45));
  };
  const handleAcceptSubmit = async (e) => {
    e.preventDefault();
    if (!acceptTarget) return;
    setSubmitting(true);
    setModalError("");
    try {
      await apiRequest(`/consultants/consultations/${acceptTarget._id}/decision`, {
        method: "PATCH",
        body: {
          decision: "accept",
          scheduledAt: new Date(scheduledAt).toISOString(),
          durationMinutes: Number(durationMinutes),
          timezone: userTz.iana
        }
      });
      setAcceptTarget(null);
      setNotice(
        bi(
          "Consultation request accepted and added to your schedule.",
          "Permintaan konsultasi diterima dan ditambahkan ke jadwal Anda."
        )
      );
      await loadRequests();
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : bi("Unable to accept request.", "Gagal menerima permintaan.")
      );
    } finally {
      setSubmitting(false);
    }
  };
  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectTarget) return;
    setSubmitting(true);
    setModalError("");
    try {
      await apiRequest(`/consultants/consultations/${rejectTarget._id}/decision`, {
        method: "PATCH",
        body: {
          decision: "reject",
          rejectionReason
        }
      });
      setRejectTarget(null);
      setRejectionReason("");
      setNotice(
        bi(
          "Consultation request declined with feedback.",
          "Permintaan konsultasi ditolak dengan alasan."
        )
      );
      await loadRequests();
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : bi("Unable to decline request.", "Gagal menolak permintaan.")
      );
    } finally {
      setSubmitting(false);
    }
  };
  const visibleRequests = requests.filter((r) => {
    if (filter === "all") return true;
    if (filter === "pending") return r.status === "pending" || r.status === "open";
    if (filter === "scheduled") {
      return r.status === "accepted" || r.status === "scheduled" || r.status === "in_progress";
    }
    return r.status === filter;
  });
  return <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            {bi("Consultation Requests", "Permintaan Konsultasi")}
          </h2>
          <p className="text-sm text-slate-600">
            {bi(
    "Inspect incoming requests, confirm non-overlapping session times, or decline with a clear reason.",
    "Tinjau permintaan masuk, konfirmasi jadwal sesi tanpa bentrok, atau tolak dengan alasan jelas."
  )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1.5">
          {[
    { id: "all", label: bi("All", "Semua") },
    { id: "pending", label: bi("Pending", "Menunggu") },
    { id: "scheduled", label: bi("Scheduled / Active", "Terjadwal / Aktif") },
    { id: "rejected", label: bi("Rejected", "Ditolak") }
  ].map((tab) => <button
    key={tab.id}
    type="button"
    onClick={() => setFilter(tab.id)}
    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${filter === tab.id ? "bg-emerald-800 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
  >
              {tab.label}
            </button>)}
        </div>
      </div>

      {notice ? <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {notice}
        </div> : null}

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div> : null}

      {loading ? <div className="space-y-4">
          {[1, 2, 3].map((i) => <div key={i} className="h-36 animate-pulse rounded-xl border border-slate-200 bg-white" />)}
        </div> : visibleRequests.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <Inbox className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 text-base font-semibold text-slate-900">
            {bi(
    "No consultation requests match this filter",
    "Tidak ada permintaan konsultasi yang cocok dengan filter"
  )}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {bi(
    "New requests from Farmers and Users appear here for scheduling review.",
    "Permintaan baru dari Petani dan Pengguna akan muncul di sini untuk penjadwalan."
  )}
          </p>
        </div> : <div className="space-y-4">
          {visibleRequests.map((item) => {
    const isPending = item.status === "pending" || item.status === "open";
    const isActive = item.status === "accepted" || item.status === "scheduled" || item.status === "in_progress";
    return <article key={item._id} className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {item.requestCode ? <span className="font-mono text-xs font-bold text-slate-500">
                          {item.requestCode}
                        </span> : null}
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {getLocalizedDemoText(item.topic, language)}
                      </h3>
                      <StatusText status={item.status} />
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      {bi("Requester:", "Pemohon:")}{" "}
                      <span className="font-medium text-slate-700">{item.requesterName}</span> (
                      {tStatus(item.requesterRole)}) ·{" "}
                      {tEnum("consultationCategory", item.category)} · {bi("Submitted", "Dikirim")}{" "}
                      <span className="font-mono tabular-nums">
                        {formatDateID(item.createdAt, userTz.iana)}
                      </span>
                    </div>
                    {item.requestedSchedule ? <div className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs tabular-nums text-emerald-800">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>
                          {bi("Preferred time:", "Waktu pilihan:")}{" "}
                          {formatDateTimeID(item.requestedSchedule, userTz.iana)}
                        </span>
                      </div> : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
      type="button"
      onClick={() => setDetailTarget(item)}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{bi("View Details", "Lihat Detail")}</span>
                    </button>

                    {isPending ? <>
                        <button
      type="button"
      onClick={() => openAcceptModal(item)}
      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900"
    >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{bi("Accept", "Terima")}</span>
                        </button>
                        <button
      type="button"
      onClick={() => {
        setRejectionReason("");
        setModalError("");
        setRejectTarget(item);
      }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
    >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>{bi("Reject", "Tolak")}</span>
                        </button>
                      </> : isActive ? <button
      type="button"
      onClick={() => navigate(`/consultant/active/${item._id}`)}
      className="rounded-lg bg-emerald-800 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900"
    >
                        {bi("Open Session", "Buka Sesi")}
                      </button> : null}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-start gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm text-slate-700">
                      {getLocalizedDemoText(item.question, language)}
                    </p>
                    {item.cropOrFarmContext ? <div className="mt-1.5 text-xs font-medium text-emerald-800">
                        {bi("Crop / Context:", "Tanaman / Konteks:")}{" "}
                        {getLocalizedDemoText(item.cropOrFarmContext, language)}
                      </div> : null}
                    {item.status === "rejected" && item.rejectionReason ? <div className="mt-2 text-xs text-red-700">
                        {bi("Rejection reason:", "Alasan penolakan:")} {item.rejectionReason}
                      </div> : null}
                  </div>
                  {item.attachmentImageUrl ? <img
      src={item.attachmentImageUrl}
      alt={bi("Crop issue attachment", "Lampiran masalah tanaman")}
      className="h-16 w-24 shrink-0 rounded-lg border border-slate-200 object-cover"
    /> : null}
                </div>
              </article>;
  })}
        </div>}

      {
    /* Detail Modal */
  }
      <Modal
    open={Boolean(detailTarget)}
    onClose={() => setDetailTarget(null)}
    title={detailTarget ? getLocalizedDemoText(detailTarget.topic, language) : bi("Request Details", "Detail Permintaan")}
    subtitle={detailTarget ? `${detailTarget.requestCode || ""} · ${detailTarget.requesterName} (${tEnum(
      "consultationCategory",
      detailTarget.category
    )})` : void 0}
    maxWidthClass="max-w-2xl"
  >
        {detailTarget ? <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs">
              <div>
                <span className="text-slate-500">{bi("Status:", "Status:")} </span>
                <StatusText status={detailTarget.status} />
              </div>
              <div className="font-mono tabular-nums text-slate-600">
                {bi("Submitted:", "Dikirim:")} {formatDateTimeID(detailTarget.createdAt, userTz.iana)}
              </div>
            </div>

            {detailTarget.cropOrFarmContext ? <div>
                <div className="text-xs font-semibold text-slate-500">
                  {bi("Crop & Field Context", "Konteks Tanaman & Lahan")}
                </div>
                <div className="mt-1 font-medium text-slate-900">
                  {getLocalizedDemoText(detailTarget.cropOrFarmContext, language)}
                </div>
              </div> : null}

            <div>
              <div className="text-xs font-semibold text-slate-500">
                {bi("Detailed Question", "Pertanyaan Rinci")}
              </div>
              <p className="mt-1 whitespace-pre-line leading-relaxed text-slate-800">
                {getLocalizedDemoText(detailTarget.question, language)}
              </p>
            </div>

            {detailTarget.attachmentImageUrl ? <div>
                <div className="mb-1.5 text-xs font-semibold text-slate-500">
                  {bi("Submitted Crop / Soil Photo", "Foto Tanaman / Tanah yang Dikirim")}
                </div>
                <img
    src={detailTarget.attachmentImageUrl}
    alt={bi("Submitted plant or soil symptom", "Gejala tanaman atau tanah")}
    className="max-h-72 w-full rounded-lg border border-slate-200 object-contain"
  />
              </div> : null}
          </div> : null}
      </Modal>

      {
    /* Accept & Schedule Modal */
  }
      <Modal
    open={Boolean(acceptTarget)}
    onClose={() => {
      setAcceptTarget(null);
      setModalError("");
    }}
    title={bi("Accept & Schedule Consultation", "Terima & Jadwalkan Konsultasi")}
    subtitle={acceptTarget ? `${getLocalizedDemoText(acceptTarget.topic, language)} — ${acceptTarget.requesterName}` : void 0}
  >
        <form onSubmit={handleAcceptSubmit} className="space-y-4">
          {modalError ? <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              {modalError}
            </div> : null}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {bi("Scheduled Date & Time", "Tanggal & Waktu Terjadwal")} ({userTz.code})
            </label>
            <input
    type="datetime-local"
    required
    value={scheduledAt}
    onChange={(e) => setScheduledAt(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 font-mono text-sm focus:border-emerald-700 focus:outline-none"
  />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {bi("Session Duration", "Durasi Sesi")}
            </label>
            <select
    value={durationMinutes}
    onChange={(e) => setDurationMinutes(e.target.value)}
    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  >
              <option value="30">{bi("30 minutes", "30 menit")}</option>
              <option value="45">{bi("45 minutes", "45 menit")}</option>
              <option value="60">{bi("60 minutes", "60 menit")}</option>
              <option value="90">{bi("90 minutes", "90 menit")}</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
    type="button"
    onClick={() => setAcceptTarget(null)}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
  >
              {bi("Cancel", "Batal")}
            </button>
            <button
    type="submit"
    disabled={submitting}
    className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
              {submitting ? bi("Scheduling...", "Menjadwalkan...") : bi("Confirm & Schedule", "Konfirmasi & Jadwalkan")}
            </button>
          </div>
        </form>
      </Modal>

      {
    /* Reject Modal */
  }
      <Modal
    open={Boolean(rejectTarget)}
    onClose={() => {
      setRejectTarget(null);
      setModalError("");
    }}
    title={bi("Decline Consultation Request", "Tolak Permintaan Konsultasi")}
    subtitle={rejectTarget ? `${getLocalizedDemoText(rejectTarget.topic, language)} — ${rejectTarget.requesterName}` : void 0}
  >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          {modalError ? <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              {modalError}
            </div> : null}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {bi("Rejection Reason (Mandatory)", "Alasan Penolakan (Wajib)")}
            </label>
            <textarea
    rows={3}
    required
    minLength={5}
    value={rejectionReason}
    onChange={(e) => setRejectionReason(e.target.value)}
    placeholder={bi(
      "Explain why you cannot take this consultation or suggest what information is needed...",
      "Jelaskan mengapa Anda belum dapat mengambil konsultasi ini atau saran informasi tambahan..."
    )}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
    type="button"
    onClick={() => setRejectTarget(null)}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
  >
              {bi("Cancel", "Batal")}
            </button>
            <button
    type="submit"
    disabled={submitting}
    className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60"
  >
              {submitting ? bi("Submitting...", "Mengirim...") : bi("Confirm Rejection", "Konfirmasi Penolakan")}
            </button>
          </div>
        </form>
      </Modal>
    </div>;
}
export {
  ConsultantRequestsPage
};

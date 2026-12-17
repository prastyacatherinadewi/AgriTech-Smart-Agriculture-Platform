import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  RotateCcw,
  Tractor,
  XCircle
} from "lucide-react";
import { Modal } from "../../components/Modal";
import { StatusText } from "../../components/StatusText";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import { getLocalizedDemoText } from "../../utils/demoContentLocalization";
import {
  formatDateID,
  formatIndonesiaRegionText,
  formatNumberID
} from "../../utils/formatters";
function AdminFarmerVerificationPage() {
  const { user } = useAuth();
  const { bi, language } = useLanguage();
  const userTz = user?.regionLocation?.provinceCode || user?.region;
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submittingId, setSubmittingId] = useState(null);
  const [feedbackModal, setFeedbackModal] = useState(null);
  const [reason, setReason] = useState("");
  const [modalError, setModalError] = useState("");
  const [previewDocUrl, setPreviewDocUrl] = useState(null);
  const loadApplications = async () => {
    setLoading(true);
    setError("");
    try {
      const query = statusFilter === "all" ? "" : `?status=${statusFilter}`;
      const res = await apiRequest(
        `/farmer-applications${query}`
      );
      setApplications(res.applications);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load farmer applications.", "Tidak dapat memuat pengajuan petani.")
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void loadApplications();
  }, [statusFilter]);
  const handleApprove = async (id) => {
    setSubmittingId(id);
    setError("");
    setNotice("");
    try {
      await apiRequest(`/farmer-applications/${id}/review`, {
        method: "PATCH",
        body: { decision: "approved" }
      });
      setNotice(
        bi(
          "Farmer application approved. Account role upgraded to Farmer.",
          "Pengajuan petani disetujui. Peran akun ditingkatkan menjadi Petani."
        )
      );
      await loadApplications();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Failed to approve farmer application.", "Gagal menyetujui pengajuan petani.")
      );
    } finally {
      setSubmittingId(null);
    }
  };
  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackModal) return;
    setSubmittingId(feedbackModal.app._id);
    setModalError("");
    setNotice("");
    try {
      await apiRequest(`/farmer-applications/${feedbackModal.app._id}/review`, {
        method: "PATCH",
        body: {
          decision: feedbackModal.decision,
          rejectionReason: reason
        }
      });
      setNotice(
        feedbackModal.decision === "revision_requested" ? bi("Revision feedback sent to applicant.", "Catatan revisi dikirim ke pemohon.") : bi("Farmer application rejected with reason.", "Pengajuan petani ditolak beserta alasan.")
      );
      setFeedbackModal(null);
      setReason("");
      await loadApplications();
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : bi("Failed to submit review decision.", "Gagal mengirim keputusan peninjauan.")
      );
    } finally {
      setSubmittingId(null);
    }
  };
  const pendingCount = applications.filter((a) => a.status === "pending").length;
  const filterTabs = [
    { id: "all", label: bi("All Applications", "Semua Pengajuan") },
    { id: "pending", label: bi("Pending", "Menunggu") },
    { id: "revision_requested", label: bi("Revision Requested", "Perlu Revisi") },
    { id: "approved", label: bi("Approved", "Disetujui") },
    { id: "rejected", label: bi("Rejected", "Ditolak") }
  ];
  return <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            {bi("Farmer Verification Queue", "Antrean Verifikasi Petani")}
          </h2>
          <p className="text-sm text-slate-600">
            {bi(
    "Review Become a Farmer applications from User accounts. Approving upgrades role to Farmer while preserving existing consultant permissions.",
    "Tinjau pengajuan Daftar sebagai Petani dari akun Pengguna. Persetujuan menaikkan peran ke Petani sambil mempertahankan hak konsultan yang sudah ada."
  )}
          </p>
        </div>
        <div className="text-xs font-medium text-slate-600">
          {bi("Pending Review:", "Menunggu Tinjauan:")}{" "}
          <span className="font-mono font-bold tabular-nums text-amber-700">
            {formatNumberID(pendingCount, 0)}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-2">
        {filterTabs.map((tab) => <button
    key={tab.id}
    type="button"
    onClick={() => setStatusFilter(tab.id)}
    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${statusFilter === tab.id ? "bg-emerald-800 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
  >
            {tab.label}
          </button>)}
      </div>

      {notice ? <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {notice}
        </div> : null}

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div> : null}

      {loading ? <div className="space-y-4">
          {[1, 2].map((i) => <div key={i} className="h-44 animate-pulse rounded-xl border border-slate-200 bg-white" />)}
        </div> : applications.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <Tractor className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 text-base font-semibold text-slate-900">
            {bi("No farmer applications found", "Tidak ada pengajuan petani")}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {bi(
    "Applications submitted via Become a Farmer will appear here for verification.",
    "Pengajuan melalui Daftar sebagai Petani akan muncul di sini untuk diverifikasi."
  )}
          </p>
        </div> : <div className="space-y-4">
          {applications.map((app) => {
    const applicant = typeof app.userId === "object" ? app.userId : null;
    const formattedLocation = formatIndonesiaRegionText(app.regionLocation) || app.farmLocation;
    return <article key={app._id} className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        {app.farmName}
                      </h3>
                      <StatusText status={app.status} />
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      {bi("Applicant:", "Pemohon:")} {app.fullName}{" "}
                      {applicant ? `(@${applicant.username} · ${applicant.email}${applicant.isConsultant ? ` · ${bi("Verified Consultant", "Konsultan Terverifikasi")}` : ""})` : ""}{" "}
                      · {bi("Submitted", "Dikirim")}{" "}
                      <span className="font-mono tabular-nums">
                        {formatDateID(app.createdAt, userTz)}
                      </span>
                    </div>
                  </div>

                  {app.status === "pending" || app.status === "revision_requested" ? <div className="flex flex-wrap items-center gap-2">
                      <button
      type="button"
      disabled={submittingId === app._id}
      onClick={() => void handleApprove(app._id)}
      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-900 disabled:opacity-50"
    >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{bi("Approve", "Setujui")}</span>
                      </button>
                      <button
      type="button"
      disabled={submittingId === app._id}
      onClick={() => {
        setReason("");
        setModalError("");
        setFeedbackModal({ app, decision: "revision_requested" });
      }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 px-3.5 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-50 disabled:opacity-50"
    >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>{bi("Request Revision", "Minta Revisi")}</span>
                      </button>
                      <button
      type="button"
      disabled={submittingId === app._id}
      onClick={() => {
        setReason("");
        setModalError("");
        setFeedbackModal({ app, decision: "rejected" });
      }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
    >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>{bi("Reject", "Tolak")}</span>
                      </button>
                    </div> : null}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
                  <div>
                    <div className="text-xs font-medium text-slate-500">
                      {bi("Farm Location (Indonesia)", "Lokasi Lahan (Indonesia)")}
                    </div>
                    <div className="mt-0.5 font-semibold text-slate-900">{formattedLocation}</div>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-500">
                      {bi("Business Type", "Jenis Usaha")}
                    </div>
                    <div className="mt-0.5 text-slate-800">
                      {getLocalizedDemoText(app.agriculturalBusinessType, language)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-slate-500">
                      {bi("Land Area", "Luas Lahan")}
                    </div>
                    <div className="mt-0.5 font-mono text-slate-800">{app.landArea}</div>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-700">
                  {getLocalizedDemoText(app.businessDescription, language)}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs">
                  {app.supportingDocuments ? app.supportingDocuments.startsWith("data:") ? <button
      type="button"
      onClick={() => setPreviewDocUrl(app.supportingDocuments)}
      className="inline-flex items-center gap-1.5 font-semibold text-emerald-800 hover:underline"
    >
                        <FileText className="h-3.5 w-3.5" />
                        <span>{bi("Inspect Uploaded Document", "Periksa Dokumen Terunggah")}</span>
                      </button> : <a
      href={app.supportingDocuments}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 font-semibold text-emerald-800 hover:underline"
    >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>{bi("View Supporting Document", "Lihat Dokumen Pendukung")}</span>
                      </a> : <span className="text-slate-400">
                      {bi("No supporting document attached", "Tidak ada dokumen pendukung terlampir")}
                    </span>}

                  {app.rejectionReason ? <span className="text-red-700">
                      {bi("Feedback:", "Catatan:")} <span className="font-medium">{app.rejectionReason}</span>
                    </span> : app.reviewedAt ? <span className="font-mono text-slate-500 tabular-nums">
                      {bi("Reviewed", "Ditinjau")} {formatDateID(app.reviewedAt, userTz)}
                    </span> : null}
                </div>
              </article>;
  })}
        </div>}

      <Modal
    open={Boolean(feedbackModal)}
    onClose={() => {
      setFeedbackModal(null);
      setModalError("");
    }}
    title={feedbackModal?.decision === "revision_requested" ? bi("Request Farmer Application Revision", "Minta Revisi Pengajuan Petani") : bi("Reject Farmer Application", "Tolak Pengajuan Petani")}
    subtitle={feedbackModal ? bi(
      `Provide clear feedback for ${feedbackModal.app.farmName}.`,
      `Berikan catatan yang jelas untuk ${feedbackModal.app.farmName}.`
    ) : void 0}
  >
        <form onSubmit={handleFeedbackSubmit} className="space-y-4">
          {modalError ? <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-800">
              {modalError}
            </div> : null}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {feedbackModal?.decision === "revision_requested" ? bi("Revision Instructions", "Instruksi Revisi") : bi("Rejection Reason", "Alasan Penolakan")}
            </label>
            <textarea
    rows={3}
    required
    minLength={5}
    value={reason}
    onChange={(e) => setReason(e.target.value)}
    placeholder={bi(
      "e.g. Please upload land registration proof or clarify irrigation area.",
      "mis. Mohon unggah bukti kepemilikan/garapan lahan atau perjelas luas irigasi."
    )}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
          </div>
          <div className="flex justify-end gap-3">
            <button
    type="button"
    onClick={() => setFeedbackModal(null)}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
  >
              {bi("Cancel", "Batal")}
            </button>
            <button
    type="submit"
    disabled={Boolean(submittingId)}
    className={`rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 ${feedbackModal?.decision === "revision_requested" ? "bg-amber-700 hover:bg-amber-800" : "bg-red-700 hover:bg-red-800"}`}
  >
              {feedbackModal?.decision === "revision_requested" ? bi("Send Revision Request", "Kirim Permintaan Revisi") : bi("Confirm Rejection", "Konfirmasi Penolakan")}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
    open={Boolean(previewDocUrl)}
    onClose={() => setPreviewDocUrl(null)}
    title={bi("Submitted Farm Document", "Dokumen Lahan Terkirim")}
    maxWidthClass="max-w-2xl"
  >
        {previewDocUrl ? previewDocUrl.startsWith("data:image/") ? <img
    src={previewDocUrl}
    alt={bi("Farm verification document", "Dokumen verifikasi lahan")}
    className="max-h-[70vh] w-full rounded-lg border border-slate-200 object-contain"
  /> : <div className="space-y-3 text-sm text-slate-700">
              <p>
                {bi(
    "PDF supporting document attached by applicant.",
    "Dokumen pendukung PDF dilampirkan oleh pemohon."
  )}
              </p>
              <a
    href={previewDocUrl}
    download="farmer-verification-document.pdf"
    className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white"
  >
                {bi("Download PDF Document", "Unduh Dokumen PDF")}
              </a>
            </div> : null}
      </Modal>
    </div>;
}
export {
  AdminFarmerVerificationPage
};

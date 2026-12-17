import { useEffect, useState } from "react";
import {
  CheckCircle2,
  FileCheck2,
  Image as ImageIcon,
  MessagesSquare,
  Play,
  Send
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { Modal } from "../../components/Modal";
import { StatusText } from "../../components/StatusText";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import { getLocalizedDemoText } from "../../utils/demoContentLocalization";
import { formatDateTimeID, formatNumberID } from "../../utils/formatters";
import { readCompressedImageFile } from "../../utils/imageUpload";
function ConsultantActivePage() {
  const { id: routeId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { bi, language, tEnum, tStatus } = useLanguage();
  const userTz = user?.regionLocation?.provinceCode || user?.region;
  const [sessions, setSessions] = useState([]);
  const [selectedId, setSelectedId] = useState(routeId || "");
  const [activeDetail, setActiveDetail] = useState(null);
  const [messages, setMessages] = useState([]);
  const [existingReport, setExistingReport] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [msgText, setMsgText] = useState("");
  const [msgRecs, setMsgRecs] = useState("");
  const [msgImage, setMsgImage] = useState("");
  const [sending, setSending] = useState(false);
  const [starting, setStarting] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [consultationSummary, setConsultationSummary] = useState("");
  const [identifiedProblem, setIdentifiedProblem] = useState("");
  const [analysis, setAnalysis] = useState("");
  const [recommendations, setRecommendations] = useState("");
  const [suggestedTreatment, setSuggestedTreatment] = useState("");
  const [followUpAdvice, setFollowUpAdvice] = useState("");
  const [submittingReport, setSubmittingReport] = useState(false);
  const [reportError, setReportError] = useState("");
  const loadSessions = async () => {
    setLoadingList(true);
    setError("");
    try {
      const res = await apiRequest(
        "/consultants/consultations?scope=inbox"
      );
      const activeList = res.consultations.filter(
        (c) => ["accepted", "scheduled", "in_progress", "answered"].includes(c.status)
      );
      setSessions(activeList);
      if (!selectedId && activeList.length > 0) {
        setSelectedId(activeList[0]._id);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load active consultations.", "Gagal memuat konsultasi aktif.")
      );
    } finally {
      setLoadingList(false);
    }
  };
  const loadDetail = async (id) => {
    if (!id) return;
    try {
      const res = await apiRequest(`/consultants/consultations/${id}`);
      setActiveDetail(res.consultation);
      setMessages(res.messages);
      setExistingReport(res.report);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load consultation session.", "Gagal memuat sesi konsultasi.")
      );
    }
  };
  useEffect(() => {
    void loadSessions();
  }, []);
  useEffect(() => {
    if (routeId) setSelectedId(routeId);
  }, [routeId]);
  useEffect(() => {
    if (!selectedId) return;
    void loadDetail(selectedId);
    const interval = window.setInterval(() => {
      void apiRequest(
        `/consultants/consultations/${selectedId}/messages`
      ).then((res) => setMessages(res.messages)).catch(() => {
      });
    }, 4e3);
    return () => window.clearInterval(interval);
  }, [selectedId]);
  const handleStartSession = async () => {
    if (!selectedId) return;
    setStarting(true);
    setError("");
    try {
      const res = await apiRequest(
        `/consultants/consultations/${selectedId}/start`,
        { method: "PATCH" }
      );
      setActiveDetail(res.consultation);
      setNotice(
        bi("Consultation session marked as In Progress.", "Sesi konsultasi ditandai Sedang Berlangsung.")
      );
      await loadSessions();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to start consultation session.", "Gagal memulai sesi konsultasi.")
      );
    } finally {
      setStarting(false);
    }
  };
  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readCompressedImageFile(file, 900);
      setMsgImage(dataUrl);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to attach image.", "Gagal melampirkan gambar.")
      );
    }
  };
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!selectedId) return;
    if (!msgText.trim() && !msgImage) {
      setError(
        bi(
          "Please enter a message or attach an image before sending.",
          "Silakan tulis pesan atau lampirkan gambar sebelum mengirim."
        )
      );
      return;
    }
    setSending(true);
    setError("");
    try {
      await apiRequest(`/consultants/consultations/${selectedId}/messages`, {
        method: "POST",
        body: {
          message: msgText.trim(),
          recommendations: msgRecs.trim(),
          imageUrl: msgImage
        }
      });
      setMsgText("");
      setMsgRecs("");
      setMsgImage("");
      await Promise.all([loadDetail(selectedId), loadSessions()]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Failed to send message.", "Gagal mengirim pesan.")
      );
    } finally {
      setSending(false);
    }
  };
  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!selectedId) return;
    setSubmittingReport(true);
    setReportError("");
    try {
      await apiRequest(`/consultants/consultations/${selectedId}/report`, {
        method: "POST",
        body: {
          consultationSummary,
          identifiedProblem,
          analysis,
          recommendations,
          suggestedTreatment,
          followUpAdvice
        }
      });
      setReportModalOpen(false);
      setNotice(
        bi(
          "Consultation completed and structured report saved.",
          "Konsultasi selesai dan laporan terstruktur telah disimpan."
        )
      );
      setSelectedId("");
      setActiveDetail(null);
      await loadSessions();
    } catch (err) {
      setReportError(
        err instanceof Error ? err.message : bi("Unable to submit consultation report.", "Gagal mengirim laporan konsultasi.")
      );
    } finally {
      setSubmittingReport(false);
    }
  };
  return <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            {bi("Active Consultations & Advisory Chat", "Konsultasi Aktif & Chat Pendampingan")}
          </h2>
          <p className="text-sm text-slate-600">
            {bi(
    "Communicate directly with Farmers and Users, share field guidance, and complete sessions with a structured report. Messages refresh automatically every 4s.",
    "Berkomunikasi langsung dengan Petani dan Pengguna, bagikan panduan lapangan, dan akhiri sesi dengan laporan terstruktur. Pesan diperbarui otomatis tiap 4 detik."
  )}
          </p>
        </div>
      </div>

      {notice ? <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div> : null}

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div> : null}

      {loadingList ? <div className="h-96 animate-pulse rounded-xl border border-slate-200 bg-white" /> : sessions.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <MessagesSquare className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 text-base font-semibold text-slate-900">
            {bi("No active consultations", "Belum ada konsultasi aktif")}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {bi(
    "Accept pending requests in Consultation Requests to start advising Farmers and Users.",
    "Terima permintaan tertunda di Permintaan Konsultasi untuk mulai mendampingi Petani dan Pengguna."
  )}
          </p>
          <button
    type="button"
    onClick={() => navigate("/consultant/requests")}
    className="mt-4 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
  >
            {bi("View Requests Queue", "Lihat Antrean Permintaan")}
          </button>
        </div> : <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {
    /* Left Sessions List */
  }
          <aside className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 lg:col-span-4">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              {bi("Active Sessions", "Sesi Aktif")} ({formatNumberID(sessions.length, 0)})
            </div>
            <div className="space-y-2">
              {sessions.map((s) => <button
    key={s._id}
    type="button"
    onClick={() => {
      setSelectedId(s._id);
      navigate(`/consultant/active/${s._id}`);
    }}
    className={`w-full rounded-lg border p-3.5 text-left transition-colors ${selectedId === s._id ? "border-emerald-700 bg-emerald-50/70" : "border-slate-200 bg-white hover:bg-slate-50"}`}
  >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-slate-500">
                      {s.requestCode || tEnum("consultationCategory", s.category)}
                    </span>
                    <StatusText status={s.status} />
                  </div>
                  <div className="mt-1 truncate text-sm font-bold text-slate-900">
                    {getLocalizedDemoText(s.topic, language)}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-600">
                    {s.requesterName} ({tStatus(s.requesterRole)})
                  </div>
                </button>)}
            </div>
          </aside>

          {
    /* Right Chat & Session Workspace */
  }
          <section className="flex flex-col rounded-xl border border-slate-200 bg-white lg:col-span-8">
            {!activeDetail ? <div className="flex h-96 items-center justify-center p-8 text-sm text-slate-500">
                {bi(
    "Select a consultation session on the left to view messages and submit advice.",
    "Pilih sesi konsultasi di sebelah kiri untuk melihat pesan dan memberikan saran."
  )}
              </div> : <>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 p-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {getLocalizedDemoText(activeDetail.topic, language)}
                      </h3>
                      <StatusText status={activeDetail.status} />
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      {bi("Requester:", "Pemohon:")} {activeDetail.requesterName} ·{" "}
                      {tEnum("consultationCategory", activeDetail.category)}
                      {activeDetail.scheduledAt ? ` · ${bi("Scheduled:", "Dijadwalkan:")} ${formatDateTimeID(
    activeDetail.scheduledAt,
    userTz
  )}` : ""}
                    </div>
                    {activeDetail.cropOrFarmContext ? <div className="mt-1 text-xs font-medium text-emerald-800">
                        {bi("Context:", "Konteks:")}{" "}
                        {getLocalizedDemoText(activeDetail.cropOrFarmContext, language)}
                      </div> : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {activeDetail.status === "accepted" || activeDetail.status === "scheduled" ? <button
    type="button"
    disabled={starting}
    onClick={() => void handleStartSession()}
    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 disabled:opacity-50"
  >
                        <Play className="h-3.5 w-3.5" />
                        <span>
                          {starting ? bi("Starting...", "Memulai...") : bi("Start Session", "Mulai Sesi")}
                        </span>
                      </button> : null}
                    <button
    type="button"
    onClick={() => {
      setReportError("");
      if (existingReport) {
        setConsultationSummary(existingReport.consultationSummary);
        setIdentifiedProblem(existingReport.identifiedProblem);
        setAnalysis(existingReport.analysis);
        setRecommendations(existingReport.recommendations);
        setSuggestedTreatment(existingReport.suggestedTreatment);
        setFollowUpAdvice(existingReport.followUpAdvice);
      } else {
        setConsultationSummary("");
        setIdentifiedProblem("");
        setAnalysis("");
        setRecommendations("");
        setSuggestedTreatment("");
        setFollowUpAdvice("");
      }
      setReportModalOpen(true);
    }}
    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900"
  >
                      <FileCheck2 className="h-3.5 w-3.5" />
                      <span>{bi("Complete & Write Report", "Selesaikan & Tulis Laporan")}</span>
                    </button>
                  </div>
                </div>

                {
    /* Initial Issue & Attachment */
  }
                <div className="border-b border-slate-100 bg-slate-50/70 p-4 text-sm">
                  <div className="text-xs font-semibold text-slate-500">
                    {bi("Initial Issue Description", "Deskripsi Masalah Awal")}
                  </div>
                  <p className="mt-1 text-slate-800">
                    {getLocalizedDemoText(activeDetail.question, language)}
                  </p>
                  {activeDetail.attachmentImageUrl ? <img
    src={activeDetail.attachmentImageUrl}
    alt={bi("Submitted crop photo", "Foto tanaman yang dikirim")}
    className="mt-3 max-h-44 rounded-lg border border-slate-200 object-contain"
  /> : null}
                </div>

                {
    /* Chat Messages */
  }
                <div className="max-h-[420px] flex-1 space-y-3 overflow-y-auto p-5">
                  {messages.length === 0 ? <p className="text-center text-xs text-slate-500">
                      {bi(
    "No messages exchanged yet. Send your initial assessment below.",
    "Belum ada pesan. Kirim penilaian awal Anda di bawah ini."
  )}
                    </p> : messages.map((m) => {
    const isMine = m.senderId === user?.id;
    return <div
      key={m._id}
      className={`rounded-lg border p-3.5 text-sm ${isMine ? "ml-6 border-emerald-200 bg-emerald-50/70" : "mr-6 border-slate-200 bg-white"}`}
    >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-slate-900">
                              {m.senderName}{" "}
                              {m.senderIsConsultant ? `· ${bi("Verified Consultant", "Konsultan Terverifikasi")}` : `· ${tStatus(m.senderRole)}`}
                            </span>
                            <span className="font-mono tabular-nums text-slate-400">
                              {formatDateTimeID(m.createdAt, userTz)}
                            </span>
                          </div>
                          <p className="mt-1.5 whitespace-pre-line text-slate-800">
                            {getLocalizedDemoText(m.message, language)}
                          </p>
                          {m.imageUrl ? <img
      src={m.imageUrl}
      alt={bi("Chat attachment", "Lampiran chat")}
      className="mt-2 max-h-48 rounded-lg border border-slate-200 object-contain"
    /> : null}
                          {m.recommendations ? <div className="mt-2 rounded-md border border-emerald-200 bg-white p-2.5 text-xs text-slate-700">
                              <span className="font-semibold text-emerald-900">
                                {bi("Actionable Recommendations:", "Rekomendasi Tindakan:")}{" "}
                              </span>
                              {getLocalizedDemoText(m.recommendations, language)}
                            </div> : null}
                        </div>;
  })}
                </div>

                {
    /* Composer */
  }
                <form
    onSubmit={handleSendMessage}
    className="space-y-3 border-t border-slate-200 p-4"
  >
                  <textarea
    rows={2}
    value={msgText}
    onChange={(e) => setMsgText(e.target.value)}
    placeholder={bi(
      "Write your guidance or reply to the farmer/user...",
      "Tulis panduan atau balasan untuk petani/pengguna..."
    )}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                  <input
    type="text"
    value={msgRecs}
    onChange={(e) => setMsgRecs(e.target.value)}
    placeholder={bi(
      "Optional quick recommendation summary (e.g. dosage, irrigation timing)",
      "Ringkasan rekomendasi cepat opsional (cth. dosis, waktu irigasi)"
    )}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-emerald-700 focus:outline-none"
  />
                  {msgImage ? <div className="flex items-center gap-3">
                      <img
    src={msgImage}
    alt={bi("Pending upload", "Gambar siap kirim")}
    className="h-14 w-20 rounded border border-slate-200 object-cover"
  />
                      <button
    type="button"
    onClick={() => setMsgImage("")}
    className="text-xs font-semibold text-red-700 hover:underline"
  >
                        {bi("Remove Image", "Hapus Gambar")}
                      </button>
                    </div> : null}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                      <ImageIcon className="h-3.5 w-3.5" />
                      <span>{bi("Attach Image", "Lampirkan Gambar")}</span>
                      <input
    type="file"
    accept="image/png,image/jpeg,image/webp"
    onChange={(e) => void handleUploadImage(e)}
    className="hidden"
  />
                    </label>
                    <button
    type="submit"
    disabled={sending}
    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
                      <Send className="h-3.5 w-3.5" />
                      <span>
                        {sending ? bi("Sending...", "Mengirim...") : bi("Send Message", "Kirim Pesan")}
                      </span>
                    </button>
                  </div>
                </form>
              </>}
          </section>
        </div>}

      {
    /* Structured Report Modal */
  }
      <Modal
    open={reportModalOpen}
    onClose={() => {
      setReportModalOpen(false);
      setReportError("");
    }}
    title={bi(
      "Complete Session & Submit Consultation Report",
      "Selesaikan Sesi & Kirim Laporan Konsultasi"
    )}
    subtitle={activeDetail ? `${getLocalizedDemoText(activeDetail.topic, language)} — ${activeDetail.requesterName}` : void 0}
    maxWidthClass="max-w-2xl"
  >
        <form onSubmit={handleSubmitReport} className="space-y-4">
          {reportError ? <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-800">
              {reportError}
            </div> : null}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              {bi("Consultation Summary", "Ringkasan Konsultasi")}
            </label>
            <textarea
    rows={2}
    required
    value={consultationSummary}
    onChange={(e) => setConsultationSummary(e.target.value)}
    placeholder={bi(
      "Brief overview of what was discussed during the session...",
      "Gambaran singkat pembahasan selama sesi konsultasi..."
    )}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              {bi("Identified Problem", "Masalah Teridentifikasi")}
            </label>
            <textarea
    rows={2}
    required
    value={identifiedProblem}
    onChange={(e) => setIdentifiedProblem(e.target.value)}
    placeholder={bi(
      "Root cause diagnosed (nutrient deficiency, fungal infection, moisture imbalance...)",
      "Akar masalah yang terdiagnosis (defisiensi hara, infeksi jamur, ketidakseimbangan air...)"
    )}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              {bi("Agronomic Analysis", "Analisis Agronomi")}
            </label>
            <textarea
    rows={2}
    required
    value={analysis}
    onChange={(e) => setAnalysis(e.target.value)}
    placeholder={bi(
      "Technical evaluation of soil, crop stage, weather, or plant symptoms...",
      "Evaluasi teknis kondisi tanah, fase tanaman, cuaca, atau gejala tanaman..."
    )}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              {bi("Recommendations", "Rekomendasi")}
            </label>
            <textarea
    rows={2}
    required
    value={recommendations}
    onChange={(e) => setRecommendations(e.target.value)}
    placeholder={bi(
      "Step-by-step corrective actions for the grower...",
      "Langkah perbaikan bertahap bagi petani/pengguna..."
    )}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {bi("Suggested Treatment", "Saran Penanganan")}
              </label>
              <textarea
    rows={2}
    value={suggestedTreatment}
    onChange={(e) => setSuggestedTreatment(e.target.value)}
    placeholder={bi(
      "Specific organic/mineral inputs & dosage...",
      "Input organik/mineral spesifik & dosisnya..."
    )}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {bi("Follow-up Advice", "Saran Tindak Lanjut")}
              </label>
              <textarea
    rows={2}
    value={followUpAdvice}
    onChange={(e) => setFollowUpAdvice(e.target.value)}
    placeholder={bi(
      "Monitoring milestones & next check-in window...",
      "Tahap pemantauan & jadwal pengecekan berikutnya..."
    )}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
    type="button"
    onClick={() => setReportModalOpen(false)}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
  >
              {bi("Cancel", "Batal")}
            </button>
            <button
    type="submit"
    disabled={submittingReport}
    className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
              {submittingReport ? bi("Completing...", "Menyelesaikan...") : bi("Complete & Save Report", "Selesaikan & Simpan Laporan")}
            </button>
          </div>
        </form>
      </Modal>
    </div>;
}
export {
  ConsultantActivePage
};

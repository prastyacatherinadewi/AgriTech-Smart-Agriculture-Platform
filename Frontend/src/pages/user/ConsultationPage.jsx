import { useEffect, useState } from "react";
import {
  Award,
  CalendarClock,
  CheckCircle2,
  Eye,
  FileCheck2,
  Image as ImageIcon,
  MessagesSquare,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Star,
  Stethoscope,
  Upload
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Modal } from "../../components/Modal";
import { StatusText } from "../../components/StatusText";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import { getLocalizedDemoText } from "../../utils/demoContentLocalization";
import {
  formatDateID,
  formatDateTimeID,
  formatNumberID,
  getIndonesianTimezone
} from "../../utils/formatters";
import { translateWeekdayShort } from "../../utils/i18nHelpers";
import { readCertificateFile, readCompressedImageFile } from "../../utils/imageUpload";
const CONSULTATION_CATEGORIES = [
  "Crop Cultivation",
  "Soil Health",
  "Pest & Disease",
  "Irrigation",
  "Agribusiness"
];
function ConsultationPage({ initialTab = "find" }) {
  const { user, refreshProfile } = useAuth();
  const { bi, language, tEnum, tStatus } = useLanguage();
  const navigate = useNavigate();
  const userTz = user?.regionLocation?.provinceCode || user?.region;
  const canApplyConsultant = user?.role === "user" || user?.role === "farmer";
  const isActiveConsultant = Boolean(
    user?.isConsultant && user?.consultantStatus === "approved" && !user?.consultantSuspended
  );
  const [tab, setTab] = useState(initialTab);
  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);
  const [consultations, setConsultations] = useState([]);
  const [approvedConsultants, setApprovedConsultants] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [expertiseFilter, setExpertiseFilter] = useState("All");
  const [minRating, setMinRating] = useState("0");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [consultantStatus, setConsultantStatus] = useState(
    user?.consultantStatus || "not_applied"
  );
  const [consultantSuspendedReason, setConsultantSuspendedReason] = useState("");
  const [consultantProfile, setConsultantProfile] = useState({});
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [profileModal, setProfileModal] = useState(null);
  const [askModalOpen, setAskModalOpen] = useState(false);
  const [topic, setTopic] = useState("");
  const [category, setCategory] = useState("Crop Cultivation");
  const [consultantId, setConsultantId] = useState("");
  const [cropOrFarmContext, setCropOrFarmContext] = useState("");
  const [requestedSchedule, setRequestedSchedule] = useState("");
  const [attachmentImageUrl, setAttachmentImageUrl] = useState("");
  const [question, setQuestion] = useState("");
  const [submittingAsk, setSubmittingAsk] = useState(false);
  const [askError, setAskError] = useState("");
  const [threadModalId, setThreadModalId] = useState(null);
  const [threadDetail, setThreadDetail] = useState(null);
  const [msgText, setMsgText] = useState("");
  const [msgImage, setMsgImage] = useState("");
  const [sendingMsg, setSendingMsg] = useState(false);
  const [rescheduleTime, setRescheduleTime] = useState("");
  const [rescheduleNote, setRescheduleNote] = useState("");
  const [rescheduling, setRescheduling] = useState(false);
  const [threadError, setThreadError] = useState("");
  const [ratingTarget, setRatingTarget] = useState(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [submittingRating, setSubmittingRating] = useState(false);
  const [ratingError, setRatingError] = useState("");
  const [fullName, setFullName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [expertiseArea, setExpertiseArea] = useState("");
  const [education, setEducation] = useState("");
  const [experience, setExperience] = useState("");
  const [description, setDescription] = useState("");
  const [documentUrl, setDocumentUrl] = useState("");
  const [applying, setApplying] = useState(false);
  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);
  const loadConsultantsDirectory = async () => {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("search", searchQuery.trim());
    if (expertiseFilter !== "All") params.set("expertise", expertiseFilter);
    if (Number(minRating) > 0) params.set("minRating", minRating);
    if (availableOnly) params.set("availableOnly", "true");
    const q = params.toString() ? `?${params.toString()}` : "";
    const res = await apiRequest(
      `/consultants/approved${q}`
    );
    setApprovedConsultants(res.consultants);
  };
  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [consultationsRes, , myAppRes] = await Promise.all([
        apiRequest(
          "/consultants/consultations?scope=mine"
        ),
        loadConsultantsDirectory(),
        canApplyConsultant ? apiRequest("/consultants/my-application") : Promise.resolve(null)
      ]);
      setConsultations(consultationsRes.consultations);
      if (myAppRes) {
        setConsultantStatus(myAppRes.consultantStatus);
        setConsultantSuspendedReason(myAppRes.consultantSuspendedReason || "");
        setConsultantProfile(myAppRes.consultantProfile || {});
        setApplications(myAppRes.applications || []);
        const latestApp = myAppRes.applications?.[0];
        if (latestApp?.email) {
          setEmail(latestApp.email);
        }
        if (latestApp?.phone) {
          setPhone(latestApp.phone);
        }
        if (myAppRes.consultantProfile?.fullName) {
          setFullName(myAppRes.consultantProfile.fullName);
        }
        if (myAppRes.consultantProfile?.expertiseArea) {
          setExpertiseArea(myAppRes.consultantProfile.expertiseArea);
        }
        if (myAppRes.consultantProfile?.education) {
          setEducation(myAppRes.consultantProfile.education);
        }
        if (myAppRes.consultantProfile?.experience) {
          setExperience(myAppRes.consultantProfile.experience);
        }
        if (myAppRes.consultantProfile?.description) {
          setDescription(myAppRes.consultantProfile.description);
        }
        if (myAppRes.consultantProfile?.documentUrl) {
          setDocumentUrl(myAppRes.consultantProfile.documentUrl);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load consultation hub.", "Gagal memuat pusat konsultasi.")
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void loadData();
  }, []);
  const loadThreadDetail = async (id) => {
    try {
      const res = await apiRequest(`/consultants/consultations/${id}`);
      setThreadDetail(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load consultation session.", "Gagal memuat sesi konsultasi.")
      );
    }
  };
  useEffect(() => {
    if (!threadModalId) return;
    void loadThreadDetail(threadModalId);
    const timer = window.setInterval(() => {
      void apiRequest(
        `/consultants/consultations/${threadModalId}/messages`
      ).then(
        (res) => setThreadDetail((prev) => prev ? { ...prev, messages: res.messages } : prev)
      ).catch(() => {
      });
    }, 4e3);
    return () => window.clearInterval(timer);
  }, [threadModalId]);
  const handleOpenProfile = async (id) => {
    try {
      const res = await apiRequest(`/consultants/profile/${id}`);
      setProfileModal(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load consultant profile.", "Gagal memuat profil konsultan.")
      );
    }
  };
  const handleSearchFilter = (e) => {
    e.preventDefault();
    void loadConsultantsDirectory().catch(
      (err) => setError(err instanceof Error ? err.message : bi("Search failed.", "Pencarian gagal."))
    );
  };
  const handleCertificateUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    try {
      const dataUrl = await readCertificateFile(file);
      setDocumentUrl(dataUrl);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Failed to read certificate file.", "Gagal membaca file sertifikat.")
      );
    }
  };
  const handleIssueImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAskError("");
    try {
      const dataUrl = await readCompressedImageFile(file, 900);
      setAttachmentImageUrl(dataUrl);
    } catch (err) {
      setAskError(
        err instanceof Error ? err.message : bi("Unable to process crop photo.", "Gagal memproses foto tanaman.")
      );
    }
  };
  const handleChatImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setThreadError("");
    try {
      const dataUrl = await readCompressedImageFile(file, 900);
      setMsgImage(dataUrl);
    } catch (err) {
      setThreadError(
        err instanceof Error ? err.message : bi("Unable to attach image.", "Gagal melampirkan gambar.")
      );
    }
  };
  const handleApplyConsultant = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setApplying(true);
    try {
      await apiRequest("/consultants/apply", {
        method: "POST",
        body: {
          fullName,
          email,
          phone,
          expertiseArea,
          education,
          experience,
          description,
          documentUrl
        }
      });
      await Promise.all([refreshProfile(), loadData()]);
      setNotice(
        bi(
          "Consultant application submitted! An administrator will review your credentials.",
          "Pengajuan konsultan berhasil dikirim! Administrator akan meninjau kredensial Anda."
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Failed to submit consultant application.", "Gagal mengirim pengajuan konsultan.")
      );
    } finally {
      setApplying(false);
    }
  };
  const handleAskConsultation = async (e) => {
    e.preventDefault();
    setAskError("");
    setSubmittingAsk(true);
    try {
      await apiRequest("/consultants/consultations", {
        method: "POST",
        body: {
          topic,
          category,
          consultantId: consultantId || void 0,
          cropOrFarmContext,
          requestedSchedule: requestedSchedule ? new Date(requestedSchedule).toISOString() : void 0,
          attachmentImageUrl,
          question
        }
      });
      setTopic("");
      setCropOrFarmContext("");
      setRequestedSchedule("");
      setAttachmentImageUrl("");
      setQuestion("");
      setConsultantId("");
      setAskModalOpen(false);
      setNotice(bi("Consultation request submitted.", "Permintaan konsultasi dikirim."));
      setTab("mine");
      await loadData();
    } catch (err) {
      setAskError(
        err instanceof Error ? err.message : bi("Unable to submit consultation request.", "Gagal mengirim permintaan konsultasi.")
      );
    } finally {
      setSubmittingAsk(false);
    }
  };
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!threadModalId) return;
    if (!msgText.trim() && !msgImage) {
      setThreadError(
        bi(
          "Please write a message or attach an image before sending.",
          "Silakan tulis pesan atau lampirkan gambar sebelum mengirim."
        )
      );
      return;
    }
    setSendingMsg(true);
    setThreadError("");
    try {
      await apiRequest(`/consultants/consultations/${threadModalId}/messages`, {
        method: "POST",
        body: { message: msgText.trim(), imageUrl: msgImage }
      });
      setMsgText("");
      setMsgImage("");
      await Promise.all([loadThreadDetail(threadModalId), loadData()]);
    } catch (err) {
      setThreadError(
        err instanceof Error ? err.message : bi("Unable to send message.", "Gagal mengirim pesan.")
      );
    } finally {
      setSendingMsg(false);
    }
  };
  const handleRequestReschedule = async (e) => {
    e.preventDefault();
    if (!threadDetail?.schedule || !rescheduleTime) return;
    setRescheduling(true);
    setThreadError("");
    try {
      await apiRequest(`/consultants/schedules/${threadDetail.schedule._id}`, {
        method: "PATCH",
        body: {
          startTime: new Date(rescheduleTime).toISOString(),
          rescheduleNote
        }
      });
      setRescheduleTime("");
      setRescheduleNote("");
      setNotice(
        bi("Reschedule request sent to your consultant.", "Permintaan penjadwalan ulang dikirim ke konsultan.")
      );
      await loadThreadDetail(threadDetail.consultation._id);
    } catch (err) {
      setThreadError(
        err instanceof Error ? err.message : bi("Failed to request reschedule.", "Gagal mengirim permintaan penjadwalan ulang.")
      );
    } finally {
      setRescheduling(false);
    }
  };
  const handleSubmitRating = async (e) => {
    e.preventDefault();
    if (!ratingTarget) return;
    setSubmittingRating(true);
    setRatingError("");
    try {
      await apiRequest(`/consultants/consultations/${ratingTarget._id}/rate`, {
        method: "POST",
        body: { rating: ratingValue, review: reviewText }
      });
      setRatingTarget(null);
      setReviewText("");
      setNotice(
        bi(
          "Thank you! Your consultation rating and review have been saved.",
          "Terima kasih! Penilaian dan ulasan konsultasi Anda telah disimpan."
        )
      );
      await loadData();
    } catch (err) {
      setRatingError(
        err instanceof Error ? err.message : bi("Failed to submit rating.", "Gagal menyimpan penilaian.")
      );
    } finally {
      setSubmittingRating(false);
    }
  };
  return <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            {bi("Expert Consultation & Advisory", "Konsultasi & Pendampingan Pakar")}
          </h2>
          <p className="text-sm text-slate-600">
            {bi(
    "Find verified agricultural consultants, schedule consultations, chat, and track reports",
    "Temukan konsultan pertanian terverifikasi, jadwalkan sesi, diskusi langsung, dan pantau laporan"
  )}
            {canApplyConsultant ? bi(
    " — or apply for Consultant access on your account.",
    " — atau ajukan akses Konsultan pada akun Anda."
  ) : "."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isActiveConsultant ? <button
    type="button"
    onClick={() => navigate("/consultant/dashboard")}
    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
  >
              <ShieldCheck className="h-4 w-4" />
              <span>{bi("Open Consultant Center", "Buka Pusat Konsultan")}</span>
            </button> : null}
          <button
    type="button"
    onClick={() => {
      setAskError("");
      setAskModalOpen(true);
    }}
    className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900"
  >
            <Plus className="h-4 w-4" />
            <span>{bi("Request Consultation", "Ajukan Konsultasi")}</span>
          </button>
        </div>
      </div>

      {
    /* Tabs */
  }
      <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1.5">
        <button
    type="button"
    onClick={() => setTab("find")}
    className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${tab === "find" ? "bg-emerald-800 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
  >
          {bi("Find Verified Consultants", "Cari Konsultan Terverifikasi")} (
          {formatNumberID(approvedConsultants.length, 0)})
        </button>

        <button
    type="button"
    onClick={() => setTab("mine")}
    className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${tab === "mine" ? "bg-emerald-800 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
  >
          {bi("My Consultations", "Konsultasi Saya")} ({formatNumberID(consultations.length, 0)})
        </button>

        {canApplyConsultant ? <button
    type="button"
    onClick={() => setTab("apply")}
    className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${tab === "apply" ? "bg-emerald-800 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
  >
            {bi("Become a Consultant", "Jadi Konsultan")} ({tStatus(consultantStatus)})
          </button> : null}
      </div>

      {notice ? <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div> : null}

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div> : null}

      {loading ? <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" /> : tab === "apply" && canApplyConsultant ? <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-emerald-700" />
              <h3 className="font-display text-base font-bold text-slate-900">
                {bi("Consultant Verification Status", "Status Verifikasi Konsultan")}
              </h3>
            </div>

            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-medium text-slate-500">
                {bi("Current Consultant Status", "Status Konsultan Saat Ini")}
              </div>
              <div className="mt-1">
                <StatusText status={consultantStatus} />
              </div>

              {isActiveConsultant ? <div className="mt-3 space-y-2 text-xs text-emerald-900">
                  <p>
                    {bi(
    `Your ${user?.role} account holds active Verified Consultant privileges (without altering your primary role).`,
    `Akun ${tStatus(user?.role || "")} Anda memiliki akses Konsultan Terverifikasi aktif tanpa mengubah peran utama.`
  )}
                  </p>
                  <button
    type="button"
    onClick={() => navigate("/consultant/dashboard")}
    className="rounded-lg bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
  >
                    {bi("Open Consultant Center", "Buka Pusat Konsultan")}
                  </button>
                </div> : consultantStatus === "suspended" ? <div className="mt-2 space-y-1 text-xs text-red-800">
                  <div className="font-semibold">
                    {bi("Consultant Privileges Suspended", "Akses Konsultan Ditangguhkan")}
                  </div>
                  <div>
                    {consultantSuspendedReason || bi(
    "An administrator temporarily suspended your consultant privileges.",
    "Administrator menangguhkan sementara hak akses konsultan Anda."
  )}
                  </div>
                </div> : consultantStatus === "pending" ? <p className="mt-2 text-xs leading-relaxed text-amber-800">
                  {bi(
    "Your credentials are currently under review by an AgriTech Administrator.",
    "Kredensial Anda sedang ditinjau oleh Administrator AgriTech."
  )}
                </p> : consultantStatus === "revision_requested" || consultantStatus === "rejected" ? <div className="mt-2 space-y-1 text-xs text-red-800">
                  <div className="font-semibold">
                    {consultantStatus === "revision_requested" ? bi("Revisions Requested by Admin", "Revisi Diminta Admin") : bi("Application Rejected", "Pengajuan Ditolak")}
                  </div>
                  <div>
                    {bi("Feedback:", "Masukan:")}{" "}
                    {consultantProfile.rejectionReason || applications[0]?.rejectionReason || bi(
    "Please review your credentials and submit updated documentation.",
    "Harap tinjau kembali kredensial dan kirim dokumen terbaru."
  )}
                  </div>
                </div> : <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {bi(
    "Both User and Farmer accounts may apply for Consultant access. Approved consultants gain access to the dedicated Consultant Center.",
    "Baik akun User maupun Petani dapat mengajukan akses Konsultan. Konsultan yang disetujui memperoleh akses ke Pusat Konsultan."
  )}
                </p>}
            </div>

            {applications.length > 0 ? <div className="mt-5">
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {bi("Application History", "Riwayat Pengajuan")}
                </h4>
                <div className="divide-y divide-slate-100 text-xs">
                  {applications.map((app) => <div key={app._id} className="flex items-center justify-between py-2.5">
                      <div>
                        <div className="font-semibold text-slate-800">
                          {getLocalizedDemoText(app.expertiseArea, language)}
                        </div>
                        <div className="font-mono text-slate-500">
                          {formatDateID(app.createdAt, userTz)}
                        </div>
                      </div>
                      <StatusText status={app.status} />
                    </div>)}
                </div>
              </div> : null}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <h3 className="font-display text-base font-bold text-slate-900">
              {consultantStatus === "rejected" || consultantStatus === "revision_requested" ? bi(
    "Update & Resubmit Consultant Application",
    "Perbarui & Kirim Ulang Pengajuan Konsultan"
  ) : bi("Consultant Privilege Application", "Pengajuan Hak Akses Konsultan")}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {bi(
    `Your primary role (${user?.role}) stays intact — Consultant access is added as an approved capability.`,
    `Peran utama Anda (${tStatus(user?.role || "")}) tetap dipertahankan — akses Konsultan ditambahkan sebagai kapabilitas tambahan.`
  )}
            </p>

            {isActiveConsultant ? <div className="mt-6 flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span>
                  {bi(
    "You are an active Verified Agricultural Consultant.",
    "Anda adalah Konsultan Pertanian Terverifikasi yang aktif."
  )}
                </span>
              </div> : consultantStatus === "pending" ? <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                {bi(
    "Your application is awaiting administrator verification.",
    "Pengajuan Anda sedang menunggu verifikasi administrator."
  )}
              </div> : consultantStatus === "suspended" ? <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900">
                {bi(
    "Consultant privileges are currently suspended. Contact an administrator to reactivate access.",
    "Hak akses konsultan sedang ditangguhkan. Hubungi administrator untuk mengaktifkan kembali."
  )}
              </div> : <form onSubmit={handleApplyConsultant} className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      {bi("Full Name", "Nama Lengkap")}
                    </label>
                    <input
    type="text"
    required
    value={fullName}
    onChange={(e) => setFullName(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      {bi("Contact Email", "Email Kontak")}
                    </label>
                    <input
    type="email"
    required
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      {bi("Phone / WhatsApp", "Nomor Telepon / WhatsApp")}
                    </label>
                    <input
    type="text"
    required
    value={phone}
    onChange={(e) => setPhone(e.target.value)}
    placeholder="+62 812-3456-7890"
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      {bi("Expertise Area", "Bidang Keahlian")}
                    </label>
                    <input
    type="text"
    required
    value={expertiseArea}
    onChange={(e) => setExpertiseArea(e.target.value)}
    placeholder={bi(
      "e.g. Soil Health & Drip Irrigation",
      "cth. Kesehatan Tanah & Irigasi Tetes"
    )}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      {bi("Education", "Pendidikan")}
                    </label>
                    <input
    type="text"
    required
    value={education}
    onChange={(e) => setEducation(e.target.value)}
    placeholder={bi("e.g. M.Sc. Agronomy", "cth. S2 Agronomi IPB")}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      {bi("Experience", "Pengalaman")}
                    </label>
                    <input
    type="text"
    required
    value={experience}
    onChange={(e) => setExperience(e.target.value)}
    placeholder={bi("e.g. 6 years field advisory", "cth. 6 tahun penyuluhan lapangan")}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    {bi("Expertise Bio & Qualifications", "Biografi Keahlian & Kualifikasi")}
                  </label>
                  <textarea
    rows={3}
    required
    minLength={15}
    value={description}
    onChange={(e) => setDescription(e.target.value)}
    placeholder={bi(
      "Describe your specializations, crops covered, and field consulting background...",
      "Jelaskan spesialisasi Anda, komoditas yang dikuasai, dan pengalaman pendampingan..."
    )}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    {bi(
    "Supporting Certificate / Document (Optional)",
    "Sertifikat / Dokumen Pendukung (Opsional)"
  )}
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{bi("Upload PDF / Image", "Unggah PDF / Gambar")}</span>
                      <input
    type="file"
    accept="application/pdf,image/png,image/jpeg,image/webp"
    onChange={(e) => void handleCertificateUpload(e)}
    className="hidden"
  />
                    </label>
                    <input
    type="text"
    value={documentUrl.startsWith("data:") ? bi("[Uploaded certificate file attached]", "[File sertifikat terlampir]") : documentUrl}
    onChange={(e) => setDocumentUrl(e.target.value)}
    placeholder={bi(
      "Or paste HTTPS certificate URL...",
      "Atau tempel URL HTTPS sertifikat..."
    )}
    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs focus:border-emerald-700 focus:outline-none"
  />
                  </div>
                </div>

                <button
    type="submit"
    disabled={applying}
    className="rounded-lg bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
                  {applying ? bi("Submitting...", "Mengirim...") : consultantStatus === "rejected" || consultantStatus === "revision_requested" ? bi("Resubmit Application", "Kirim Ulang Pengajuan") : bi("Submit Consultant Application", "Kirim Pengajuan Konsultan")}
                </button>
              </form>}
          </div>
        </div> : tab === "find" ? <div className="space-y-5">
          {
    /* Search & Filter Controls */
  }
          <form
    onSubmit={handleSearchFilter}
    className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-12"
  >
            <div className="md:col-span-5">
              <div className="relative">
                <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                <input
    type="search"
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    placeholder={bi(
      "Search consultants by name, specialty, or region...",
      "Cari konsultan berdasarkan nama, spesialisasi, atau wilayah..."
    )}
    className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm focus:border-emerald-700 focus:outline-none"
  />
              </div>
            </div>

            <div className="md:col-span-3">
              <select
    value={expertiseFilter}
    onChange={(e) => setExpertiseFilter(e.target.value)}
    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  >
                <option value="All">{bi("All Expertise Areas", "Semua Bidang Keahlian")}</option>
                {CONSULTATION_CATEGORIES.map((c) => <option key={c} value={c}>
                    {tEnum("consultationCategory", c)}
                  </option>)}
                <option value="Soil">{bi("Soil & Fertility", "Tanah & Kesuburan")}</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <select
    value={minRating}
    onChange={(e) => setMinRating(e.target.value)}
    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  >
                <option value="0">{bi("Any Rating", "Semua Rating")}</option>
                <option value="4">{bi("4,0+ Stars", "Bintang 4,0+")}</option>
                <option value="4.5">{bi("4,5+ Stars", "Bintang 4,5+")}</option>
              </select>
            </div>

            <div className="flex items-center justify-between gap-2 md:col-span-2">
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                <input
    type="checkbox"
    checked={availableOnly}
    onChange={(e) => setAvailableOnly(e.target.checked)}
    className="h-4 w-4 rounded border-slate-300 text-emerald-700"
  />
                <span>{bi("Available", "Tersedia")}</span>
              </label>
              <button
    type="submit"
    className="rounded-lg bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
  >
                {bi("Filter", "Filter")}
              </button>
            </div>
          </form>

          {approvedConsultants.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <Stethoscope className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-3 text-base font-semibold text-slate-900">
                {bi(
    "No active verified consultants match your filter",
    "Tidak ada konsultan terverifikasi yang cocok dengan filter"
  )}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {bi(
    "Reset filters or submit a general request to any available specialist.",
    "Atur ulang filter atau ajukan permintaan umum ke pakar yang tersedia."
  )}
              </p>
            </div> : <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {approvedConsultants.map((c) => <article
    key={c.id}
    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
  >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-display text-base font-bold text-slate-900">
                            {c.name}
                          </h3>
                          <ShieldCheck
    className="h-4 w-4 shrink-0 text-emerald-700"
    aria-label={bi("Verified Consultant", "Konsultan Terverifikasi")}
  />
                        </div>
                        <div className="mt-0.5 text-xs font-semibold text-emerald-800">
                          {getLocalizedDemoText(c.expertiseArea, language)}
                        </div>
                      </div>
                      <div className="inline-flex items-center gap-1 font-mono text-xs font-bold text-amber-700">
                        <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                        <span>
                          {c.averageRating > 0 ? formatNumberID(c.averageRating, 1) : bi("New", "Baru")}
                        </span>
                      </div>
                    </div>

                    <div className="mt-2 text-xs text-slate-500">
                      {c.education} · {getLocalizedDemoText(c.experience, language)} · {c.region}
                    </div>
                    <p className="mt-2.5 line-clamp-3 text-sm text-slate-600">
                      {getLocalizedDemoText(c.description, language)}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                      <span className="font-mono tabular-nums">
                        {formatNumberID(c.completedConsultationsCount, 0)}{" "}
                        {bi("completed sessions", "sesi selesai")}
                      </span>
                      <span>·</span>
                      <span>
                        {c.availability?.acceptingRequests === false ? bi("Intake paused", "Sementara penuh") : bi("Accepting requests", "Menerima permintaan")}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                    <button
    type="button"
    onClick={() => void handleOpenProfile(c.id)}
    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
  >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{bi("View Profile", "Lihat Profil")}</span>
                    </button>
                    {c.id !== user?.id ? <button
    type="button"
    onClick={() => {
      setConsultantId(c.id);
      setAskError("");
      setAskModalOpen(true);
    }}
    className="flex-1 rounded-lg bg-emerald-800 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
  >
                        {bi("Request Consultation", "Ajukan Konsultasi")}
                      </button> : null}
                  </div>
                </article>)}
            </div>}
        </div> : (
    /* My Consultations Tab */
    <div className="space-y-4">
          {consultations.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <MessagesSquare className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-3 text-base font-semibold text-slate-900">
                {bi("No consultations requested yet", "Belum ada permintaan konsultasi")}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {bi(
      "Submit a consultation request to connect with a verified agricultural expert.",
      "Ajukan permintaan konsultasi untuk terhubung dengan pakar pertanian terverifikasi."
    )}
              </p>
              <button
      type="button"
      onClick={() => setAskModalOpen(true)}
      className="mt-4 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
    >
                {bi("Request Consultation", "Ajukan Konsultasi")}
              </button>
            </div> : consultations.map((item) => {
      const isCompleted = item.status === "completed" || item.status === "closed" || item.status === "answered";
      return <article
        key={item._id}
        className="rounded-xl border border-slate-200 bg-white p-6"
      >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                    <div>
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
                        {tEnum("consultationCategory", item.category)} ·{" "}
                        {bi("Consultant", "Konsultan")}:{" "}
                        {getLocalizedDemoText(item.consultantName, language)} ·{" "}
                        <span className="font-mono tabular-nums">
                          {formatDateID(item.createdAt, userTz)}
                        </span>
                        {item.scheduledAt ? ` · ${bi("Scheduled", "Dijadwalkan")} ${formatDateTimeID(
        item.scheduledAt,
        userTz
      )}` : ""}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
        type="button"
        onClick={() => {
          setThreadError("");
          setThreadModalId(item._id);
        }}
        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900"
      >
                        <MessagesSquare className="h-3.5 w-3.5" />
                        <span>
                          {item.hasReport ? bi("Chat & Report", "Chat & Laporan") : bi("Open Chat / Schedule", "Buka Chat / Jadwal")}
                        </span>
                      </button>

                      {isCompleted && !item.rating && item.consultantId ? <button
        type="button"
        onClick={() => {
          setRatingValue(5);
          setReviewText("");
          setRatingError("");
          setRatingTarget(item);
        }}
        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
      >
                          <Star className="h-3.5 w-3.5" />
                          <span>{bi("Rate Consultant", "Beri Penilaian")}</span>
                        </button> : null}
                    </div>
                  </div>

                  <p className="mt-3 text-sm text-slate-700">
                    {getLocalizedDemoText(item.question, language)}
                  </p>
                  {item.status === "rejected" && item.rejectionReason ? <div className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                      {bi("Declined reason:", "Alasan penolakan:")} {item.rejectionReason}
                    </div> : null}
                  {item.rating ? <div className="mt-3 flex items-center gap-2 text-xs text-amber-700">
                      <span className="inline-flex items-center gap-1 font-mono font-bold">
                        <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                        {bi("Your Rating:", "Penilaian Anda:")} {item.rating}/5
                      </span>
                      {item.review ? <span className="text-slate-600">
                          "{getLocalizedDemoText(item.review, language)}"
                        </span> : null}
                    </div> : null}
                </article>;
    })}
        </div>
  )}

      {
    /* Consultant Public Profile Modal */
  }
      <Modal
    open={Boolean(profileModal)}
    onClose={() => setProfileModal(null)}
    title={profileModal?.consultant.name || bi("Consultant Profile", "Profil Konsultan")}
    subtitle={profileModal?.consultant.expertiseArea ? getLocalizedDemoText(profileModal.consultant.expertiseArea, language) : void 0}
    maxWidthClass="max-w-2xl"
  >
        {profileModal ? <div className="space-y-4 text-sm">
            <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-3">
              <div>
                <div className="text-slate-500">{bi("Education", "Pendidikan")}</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {profileModal.consultant.education}
                </div>
              </div>
              <div>
                <div className="text-slate-500">{bi("Experience", "Pengalaman")}</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {getLocalizedDemoText(profileModal.consultant.experience, language)}
                </div>
              </div>
              <div>
                <div className="text-slate-500">
                  {bi("Rating & Track Record", "Rating & Rekam Jejak")}
                </div>
                <div className="mt-0.5 font-mono font-bold text-emerald-800">
                  {profileModal.consultant.averageRating > 0 ? `${formatNumberID(profileModal.consultant.averageRating, 1)}★ (${formatNumberID(
    profileModal.consultant.totalRatings,
    0
  )})` : bi("New", "Baru")}{" "}
                  · {formatNumberID(profileModal.consultant.completedConsultationsCount, 0)}{" "}
                  {bi("completed", "selesai")}
                </div>
              </div>
            </div>

            <p className="leading-relaxed text-slate-700">
              {getLocalizedDemoText(profileModal.consultant.description, language)}
            </p>

            {profileModal.consultant.availability?.weeklySlots?.length ? <div>
                <div className="mb-1.5 text-xs font-semibold text-slate-500">
                  {bi("Weekly Availability", "Ketersediaan Mingguan")} (
                  {getIndonesianTimezone(
    profileModal.consultant.availability.timezone,
    profileModal.consultant.region
  ).code}
                  )
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  {profileModal.consultant.availability.weeklySlots.filter((s) => s.enabled).map((s) => <span
    key={s.day}
    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-slate-700"
  >
                        {translateWeekdayShort(s.day, language)} {s.startTime.replace(":", ".")}–
                        {s.endTime.replace(":", ".")}
                      </span>)}
                </div>
              </div> : null}

            {profileModal.reviews.length > 0 ? <div>
                <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {bi("Recent Verified Reviews", "Ulasan Terverifikasi Terbaru")}
                </div>
                <div className="space-y-2">
                  {profileModal.reviews.map((r) => <div
    key={r._id}
    className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs"
  >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-900">{r.requesterName}</span>
                        <span className="font-mono font-bold text-amber-700">{r.rating}/5 ★</span>
                      </div>
                      {r.review ? <p className="mt-1 text-slate-700">
                          "{getLocalizedDemoText(r.review, language)}"
                        </p> : null}
                    </div>)}
                </div>
              </div> : null}

            {profileModal.consultant.id !== user?.id ? <div className="flex justify-end pt-2">
                <button
    type="button"
    onClick={() => {
      setConsultantId(profileModal.consultant.id);
      setProfileModal(null);
      setAskModalOpen(true);
    }}
    className="rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
  >
                  {bi(
    `Request Consultation with ${profileModal.consultant.name.split(" ")[0]}`,
    `Ajukan Konsultasi dengan ${profileModal.consultant.name.split(" ")[0]}`
  )}
                </button>
              </div> : null}
          </div> : null}
      </Modal>

      {
    /* Request Consultation Modal */
  }
      <Modal
    open={askModalOpen}
    onClose={() => {
      setAskModalOpen(false);
      setAskError("");
    }}
    title={bi("Request Agricultural Consultation", "Ajukan Konsultasi Pertanian")}
    subtitle={bi(
      "Submit crop, soil, or agribusiness details to a verified AgriTech consultant.",
      "Kirim detail tanaman, tanah, atau agribisnis Anda kepada konsultan AgriTech terverifikasi."
    )}
  >
        <form onSubmit={handleAskConsultation} className="space-y-4">
          {askError ? <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-800">
              {askError}
            </div> : null}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {bi("Issue Title", "Judul Permasalahan")}
            </label>
            <input
    type="text"
    required
    minLength={3}
    value={topic}
    onChange={(e) => setTopic(e.target.value)}
    placeholder={bi(
      "e.g. Yellowing lower leaves on paddy rice",
      "cth. Daun bawah menguning pada tanaman padi"
    )}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Category", "Kategori")}
              </label>
              <select
    value={category}
    onChange={(e) => setCategory(e.target.value)}
    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  >
                {CONSULTATION_CATEGORIES.map((c) => <option key={c} value={c}>
                    {tEnum("consultationCategory", c)}
                  </option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Preferred Consultant", "Konsultan Pilihan")}
              </label>
              <select
    value={consultantId}
    onChange={(e) => setConsultantId(e.target.value)}
    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  >
                <option value="">
                  {bi("Any Verified Consultant", "Konsultan Terverifikasi Mana Saja")}
                </option>
                {approvedConsultants.filter((c) => c.id !== user?.id).map((c) => <option key={c.id} value={c.id}>
                      {c.name} ({getLocalizedDemoText(c.expertiseArea, language)})
                    </option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Crop / Soil Context (Optional)", "Konteks Tanaman / Tanah (Opsional)")}
              </label>
              <input
    type="text"
    value={cropOrFarmContext}
    onChange={(e) => setCropOrFarmContext(e.target.value)}
    placeholder={bi(
      "e.g. Loamy soil pH 6,4, drip irrigation",
      "cth. Tanah lempung pH 6,4, irigasi tetes"
    )}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Preferred Date & Time (Optional)", "Tanggal & Jam Pilihan (Opsional)")} (
                {getIndonesianTimezone(userTz).code})
              </label>
              <input
    type="datetime-local"
    value={requestedSchedule}
    onChange={(e) => setRequestedSchedule(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 font-mono text-xs focus:border-emerald-700 focus:outline-none"
  />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {bi("Detailed Question", "Detail Pertanyaan")}
            </label>
            <textarea
    rows={3}
    required
    minLength={5}
    value={question}
    onChange={(e) => setQuestion(e.target.value)}
    placeholder={bi(
      "Describe plant symptoms, soil readings, or farm goals in detail...",
      "Jelaskan gejala tanaman, pembacaan tanah, atau target usaha tani secara rinci..."
    )}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100">
              <ImageIcon className="h-3.5 w-3.5" />
              <span>
                {attachmentImageUrl ? bi("Photo Attached", "Foto Terlampir") : bi("Attach Crop Photo (Optional)", "Lampirkan Foto Tanaman (Opsional)")}
              </span>
              <input
    type="file"
    accept="image/png,image/jpeg,image/webp"
    onChange={(e) => void handleIssueImageUpload(e)}
    className="hidden"
  />
            </label>

            <div className="flex gap-2">
              <button
    type="button"
    onClick={() => setAskModalOpen(false)}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
  >
                {bi("Cancel", "Batal")}
              </button>
              <button
    type="submit"
    disabled={submittingAsk}
    className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
                {submittingAsk ? bi("Sending...", "Mengirim...") : bi("Submit Request", "Kirim Permintaan")}
              </button>
            </div>
          </div>
        </form>
      </Modal>

      {
    /* Active Chat + Schedule + Report Modal */
  }
      <Modal
    open={Boolean(threadModalId)}
    onClose={() => {
      setThreadModalId(null);
      setThreadDetail(null);
      setThreadError("");
    }}
    title={threadDetail?.consultation.topic ? getLocalizedDemoText(threadDetail.consultation.topic, language) : bi("Consultation Session", "Sesi Konsultasi")}
    subtitle={threadDetail ? `${getLocalizedDemoText(threadDetail.consultation.consultantName, language)} · ${tEnum(
      "consultationCategory",
      threadDetail.consultation.category
    )}` : void 0}
    maxWidthClass="max-w-3xl"
  >
        {!threadDetail ? <div className="h-48 animate-pulse rounded-lg bg-slate-100" /> : <div className="space-y-4 text-sm">
            {threadError ? <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-800">
                {threadError}
              </div> : null}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-500">{bi("Status:", "Status:")}</span>
                <StatusText status={threadDetail.consultation.status} />
              </div>
              <span className="text-slate-500">
                {bi("Live messages refresh every 4s", "Pesan diperbarui otomatis tiap 4 detik")}
              </span>
            </div>

            {threadDetail.report ? <div className="space-y-2 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 text-xs">
                <div className="flex items-center gap-1.5 font-display text-sm font-bold text-emerald-900">
                  <FileCheck2 className="h-4 w-4" />
                  <span>{bi("Official Consultation Report", "Laporan Resmi Konsultasi")}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-800">
                    {bi("Summary:", "Ringkasan:")}{" "}
                  </span>
                  {getLocalizedDemoText(threadDetail.report.consultationSummary, language)}
                </div>
                <div>
                  <span className="font-semibold text-slate-800">
                    {bi("Identified Problem:", "Masalah Teridentifikasi:")}{" "}
                  </span>
                  {getLocalizedDemoText(threadDetail.report.identifiedProblem, language)}
                </div>
                <div>
                  <span className="font-semibold text-slate-800">
                    {bi("Analysis:", "Analisis:")}{" "}
                  </span>
                  {getLocalizedDemoText(threadDetail.report.analysis, language)}
                </div>
                <div>
                  <span className="font-semibold text-emerald-900">
                    {bi("Recommendations:", "Rekomendasi:")}{" "}
                  </span>
                  {getLocalizedDemoText(threadDetail.report.recommendations, language)}
                </div>
                {threadDetail.report.suggestedTreatment ? <div>
                    <span className="font-semibold text-slate-800">
                      {bi("Suggested Treatment:", "Saran Penanganan:")}{" "}
                    </span>
                    {getLocalizedDemoText(threadDetail.report.suggestedTreatment, language)}
                  </div> : null}
              </div> : null}

            {
    /* Schedule & Reschedule Request */
  }
            {threadDetail.schedule && threadDetail.schedule.status !== "completed" && threadDetail.schedule.status !== "cancelled" ? <form
    onSubmit={handleRequestReschedule}
    className="flex flex-wrap items-end gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs"
  >
                <div className="mr-2 flex items-center gap-1.5 font-semibold text-slate-800">
                  <CalendarClock className="h-4 w-4 text-emerald-700" />
                  <span>
                    {bi("Scheduled:", "Dijadwalkan:")}{" "}
                    {formatDateTimeID(threadDetail.schedule.startTime, userTz)}
                  </span>
                </div>
                <input
    type="datetime-local"
    required
    value={rescheduleTime}
    onChange={(e) => setRescheduleTime(e.target.value)}
    className="rounded border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs"
  />
                <input
    type="text"
    value={rescheduleNote}
    onChange={(e) => setRescheduleNote(e.target.value)}
    placeholder={bi("Reason to reschedule...", "Alasan penjadwalan ulang...")}
    className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs"
  />
                <button
    type="submit"
    disabled={rescheduling}
    className="rounded border border-emerald-700 px-3 py-1 font-semibold text-emerald-800 hover:bg-emerald-50 disabled:opacity-50"
  >
                  {rescheduling ? bi("Requesting...", "Mengajukan...") : bi("Request Reschedule", "Ajukan Jadwal Ulang")}
                </button>
              </form> : null}

            {
    /* Message Thread */
  }
            <div className="max-h-72 space-y-2.5 overflow-y-auto rounded-lg border border-slate-200 p-3">
              {threadDetail.messages.length === 0 ? <p className="py-6 text-center text-xs text-slate-500">
                  {bi(
    "No messages yet. Start the conversation with your consultant below.",
    "Belum ada pesan. Mulai percakapan dengan konsultan Anda di bawah ini."
  )}
                </p> : threadDetail.messages.map((m) => <div
    key={m._id}
    className={`rounded-lg border p-3 text-xs ${m.senderIsConsultant ? "border-emerald-200 bg-emerald-50/60" : "border-slate-200 bg-slate-50"}`}
  >
                    <div className="flex justify-between font-semibold text-slate-900">
                      <span>
                        {m.senderName}{" "}
                        {m.senderIsConsultant ? `· ${bi("Verified Consultant", "Konsultan Terverifikasi")}` : ""}
                      </span>
                      <span className="font-mono text-slate-400">
                        {formatDateTimeID(m.createdAt, userTz)}
                      </span>
                    </div>
                    <p className="mt-1 whitespace-pre-line text-slate-800">
                      {getLocalizedDemoText(m.message, language)}
                    </p>
                    {m.imageUrl ? <img
    src={m.imageUrl}
    alt={bi("Session attachment", "Lampiran sesi")}
    className="mt-2 max-h-40 rounded border border-slate-200 object-contain"
  /> : null}
                    {m.recommendations ? <div className="mt-2 rounded border border-emerald-200 bg-white p-2 text-slate-700">
                        <span className="font-semibold text-emerald-900">
                          {bi("Recommendations:", "Rekomendasi:")}{" "}
                        </span>
                        {getLocalizedDemoText(m.recommendations, language)}
                      </div> : null}
                  </div>)}
            </div>

            {threadDetail.consultation.status !== "rejected" && threadDetail.consultation.status !== "cancelled" && threadDetail.consultation.status !== "closed" ? <form onSubmit={handleSendMessage} className="space-y-2">
                <textarea
    rows={2}
    value={msgText}
    onChange={(e) => setMsgText(e.target.value)}
    placeholder={bi(
      "Write a message or follow-up details...",
      "Tulis pesan atau detail tindak lanjut..."
    )}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
                    <ImageIcon className="h-3.5 w-3.5" />
                    <span>
                      {msgImage ? bi("Image Ready", "Gambar Siap") : bi("Attach Image", "Lampirkan Gambar")}
                    </span>
                    <input
    type="file"
    accept="image/png,image/jpeg,image/webp"
    onChange={(e) => void handleChatImageUpload(e)}
    className="hidden"
  />
                  </label>
                  <button
    type="submit"
    disabled={sendingMsg}
    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
                    <Send className="h-3.5 w-3.5" />
                    <span>
                      {sendingMsg ? bi("Sending...", "Mengirim...") : bi("Send Message", "Kirim Pesan")}
                    </span>
                  </button>
                </div>
              </form> : null}
          </div>}
      </Modal>

      {
    /* Rating & Review Modal */
  }
      <Modal
    open={Boolean(ratingTarget)}
    onClose={() => {
      setRatingTarget(null);
      setRatingError("");
    }}
    title={bi("Rate & Review Consultation", "Nilai & Ulas Konsultasi")}
    subtitle={ratingTarget ? `${getLocalizedDemoText(ratingTarget.topic, language)} — ${bi("Consultant", "Konsultan")}: ${ratingTarget.consultantName}` : void 0}
  >
        <form onSubmit={handleSubmitRating} className="space-y-4">
          {ratingError ? <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-800">
              {ratingError}
            </div> : null}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {bi("Rating (1 to 5 Stars)", "Penilaian (1 hingga 5 Bintang)")}
            </label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => <button
    key={star}
    type="button"
    onClick={() => setRatingValue(star)}
    className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold ${ratingValue === star ? "border-amber-500 bg-amber-50 text-amber-900" : "border-slate-200 text-slate-600"}`}
  >
                  <Star
    className={`h-3.5 w-3.5 ${star <= ratingValue ? "fill-amber-500 text-amber-500" : "text-slate-300"}`}
  />
                  <span>{star}</span>
                </button>)}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {bi("Written Review", "Ulasan Tertulis")}
            </label>
            <textarea
    rows={3}
    value={reviewText}
    onChange={(e) => setReviewText(e.target.value)}
    placeholder={bi(
      "Share how helpful the consultant's recommendations were...",
      "Bagikan seberapa membantu rekomendasi konsultan bagi Anda..."
    )}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
    type="button"
    onClick={() => setRatingTarget(null)}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
  >
              {bi("Cancel", "Batal")}
            </button>
            <button
    type="submit"
    disabled={submittingRating}
    className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
              {submittingRating ? bi("Saving...", "Menyimpan...") : bi("Submit Rating", "Kirim Penilaian")}
            </button>
          </div>
        </form>
      </Modal>
    </div>;
}
export {
  ConsultationPage
};

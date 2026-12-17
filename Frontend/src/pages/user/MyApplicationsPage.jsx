import { useCallback, useEffect, useState } from "react";
import {
  Award,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  ShieldCheck,
  Tractor,
  Upload
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  createEmptyIndonesiaRegion,
  IndonesiaRegionPicker
} from "../../components/IndonesiaRegionPicker";
import { StatusText } from "../../components/StatusText";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import { getLocalizedDemoText } from "../../utils/demoContentLocalization";
import {
  formatDateTimeID,
  formatIndonesiaRegionText
} from "../../utils/formatters";
import { readCertificateFile } from "../../utils/imageUpload";
function MyApplicationsPage() {
  const { user, refreshProfile } = useAuth();
  const { bi, language, tStatus } = useLanguage();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialParam = searchParams.get("tab");
  const resolvedInitialTab = initialParam === "consultant" || initialParam === "history" || initialParam === "farmer" ? initialParam : user?.role === "farmer" ? "consultant" : "farmer";
  const [activeTab, setActiveTab] = useState(resolvedInitialTab);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [farmerStatus, setFarmerStatus] = useState(
    user?.farmerStatus || "not_applied"
  );
  const [farmerApps, setFarmerApps] = useState([]);
  const [fFullName, setFFullName] = useState(user?.name || "");
  const [farmName, setFarmName] = useState("");
  const [regionLocation, setRegionLocation] = useState(
    () => createEmptyIndonesiaRegion(user?.regionLocation || null)
  );
  const [agriculturalBusinessType, setAgriculturalBusinessType] = useState(
    bi("Mixed Crop & Horticulture", "Budidaya Tanaman Pangan & Hortikultura")
  );
  const [landArea, setLandArea] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [supportingDocuments, setSupportingDocuments] = useState("");
  const [submittingFarmer, setSubmittingFarmer] = useState(false);
  const [consultantStatus, setConsultantStatus] = useState(
    user?.consultantStatus || "not_applied"
  );
  const [consultantSuspendedReason, setConsultantSuspendedReason] = useState("");
  const [consultantApps, setConsultantApps] = useState([]);
  const [cFullName, setCFullName] = useState(user?.name || "");
  const [cEmail, setCEmail] = useState(user?.email || "");
  const [cPhone, setCPhone] = useState(user?.phone || "");
  const [expertiseArea, setExpertiseArea] = useState("");
  const [education, setEducation] = useState("");
  const [experience, setExperience] = useState("");
  const [cDescription, setCDescription] = useState("");
  const [cDocumentUrl, setCDocumentUrl] = useState("");
  const [submittingConsultant, setSubmittingConsultant] = useState(false);
  const userTz = user?.regionLocation?.provinceCode || user?.region;
  const isActiveConsultant = Boolean(
    user?.isConsultant && user?.consultantStatus === "approved" && !user?.consultantSuspended
  );
  useEffect(() => {
    const param = searchParams.get("tab");
    if (param === "farmer" || param === "consultant" || param === "history") {
      setActiveTab(param);
    }
  }, [searchParams]);
  const handleTabChange = (nextTab) => {
    setActiveTab(nextTab);
    setSearchParams({ tab: nextTab }, { replace: true });
    setError("");
    setNotice("");
  };
  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [farmerRes, consultantRes] = await Promise.all([
        apiRequest("/farmer-applications/my-application"),
        apiRequest("/consultants/my-application")
      ]);
      setFarmerStatus(farmerRes.farmerStatus);
      setFarmerApps(farmerRes.applications || []);
      const latestFarmer2 = farmerRes.applications?.[0];
      if (latestFarmer2) {
        setFFullName(latestFarmer2.fullName || user?.name || "");
        setFarmName(latestFarmer2.farmName || "");
        if (latestFarmer2.regionLocation?.provinceCode) {
          setRegionLocation(createEmptyIndonesiaRegion(latestFarmer2.regionLocation));
        }
        setAgriculturalBusinessType(latestFarmer2.agriculturalBusinessType || "");
        setLandArea(latestFarmer2.landArea || "");
        setBusinessDescription(latestFarmer2.businessDescription || "");
        setSupportingDocuments(latestFarmer2.supportingDocuments || "");
      }
      setConsultantStatus(consultantRes.consultantStatus);
      setConsultantSuspendedReason(consultantRes.consultantSuspendedReason || "");
      setConsultantApps(consultantRes.applications || []);
      const latestConsultant2 = consultantRes.applications?.[0];
      if (latestConsultant2) {
        setCFullName(latestConsultant2.fullName || user?.name || "");
        setCEmail(latestConsultant2.email || user?.email || "");
        setCPhone(latestConsultant2.phone || user?.phone || "");
        setExpertiseArea(latestConsultant2.expertiseArea || "");
        setEducation(latestConsultant2.education || "");
        setExperience(latestConsultant2.experience || "");
        setCDescription(latestConsultant2.description || "");
        setCDocumentUrl(latestConsultant2.documentUrl || "");
      } else if (consultantRes.consultantProfile?.fullName) {
        setCFullName(consultantRes.consultantProfile.fullName);
        setExpertiseArea(consultantRes.consultantProfile.expertiseArea || "");
        setEducation(consultantRes.consultantProfile.education || "");
        setExperience(consultantRes.consultantProfile.experience || "");
        setCDescription(consultantRes.consultantProfile.description || "");
        setCDocumentUrl(consultantRes.consultantProfile.documentUrl || "");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load your applications.", "Gagal memuat data pengajuan Anda.")
      );
    } finally {
      setLoading(false);
    }
  }, [user?.name, user?.email, user?.phone, bi]);
  useEffect(() => {
    void loadApplications();
  }, [loadApplications]);
  const handleFarmerDocUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    try {
      const dataUrl = await readCertificateFile(file);
      setSupportingDocuments(dataUrl);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to read supporting document.", "Gagal membaca dokumen pendukung.")
      );
    }
  };
  const handleConsultantDocUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    try {
      const dataUrl = await readCertificateFile(file);
      setCDocumentUrl(dataUrl);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to read certificate file.", "Gagal membaca file sertifikat.")
      );
    }
  };
  const handleSubmitFarmer = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!regionLocation.provinceCode || !regionLocation.regencyCode || !regionLocation.districtCode) {
      setError(
        bi(
          "Please select Province, Regency/City, and District in Indonesia.",
          "Silakan pilih Provinsi, Kabupaten/Kota, dan Kecamatan di Indonesia."
        )
      );
      return;
    }
    setSubmittingFarmer(true);
    try {
      const formattedLoc = formatIndonesiaRegionText(regionLocation);
      await apiRequest("/farmer-applications/apply", {
        method: "POST",
        body: {
          fullName: fFullName,
          farmName,
          farmLocation: formattedLoc,
          regionLocation,
          agriculturalBusinessType,
          landArea,
          businessDescription,
          supportingDocuments
        }
      });
      await Promise.all([refreshProfile(), loadApplications()]);
      setNotice(
        bi(
          "Your Farmer application has been submitted for administrator verification.",
          "Pengajuan menjadi Petani Anda telah dikirim untuk verifikasi administrator."
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Failed to submit Farmer application.", "Gagal mengirim pengajuan Petani.")
      );
    } finally {
      setSubmittingFarmer(false);
    }
  };
  const handleSubmitConsultant = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setSubmittingConsultant(true);
    try {
      await apiRequest("/consultants/apply", {
        method: "POST",
        body: {
          fullName: cFullName,
          email: cEmail,
          phone: cPhone,
          expertiseArea,
          education,
          experience,
          description: cDescription,
          documentUrl: cDocumentUrl
        }
      });
      await Promise.all([refreshProfile(), loadApplications()]);
      setNotice(
        bi(
          "Your Consultant application has been submitted for administrator verification.",
          "Pengajuan menjadi Konsultan Anda telah dikirim untuk verifikasi administrator."
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Failed to submit Consultant application.", "Gagal mengirim pengajuan Konsultan.")
      );
    } finally {
      setSubmittingConsultant(false);
    }
  };
  const latestFarmer = farmerApps[0] || null;
  const latestConsultant = consultantApps[0] || null;
  const canSubmitFarmer = user?.role !== "farmer" && farmerStatus !== "pending" && farmerStatus !== "approved";
  const canSubmitConsultant = consultantStatus !== "pending" && consultantStatus !== "suspended" && !isActiveConsultant;
  return <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">
          {bi("My Applications", "Pengajuan Saya")}
        </h2>
        <p className="text-sm text-slate-600">
          {bi(
    "Submit and track your Farmer account upgrade or Agricultural Consultant verification independently.",
    "Ajukan dan pantau verifikasi akun Petani maupun pengajuan Konsultan Pertanian secara terpisah."
  )}
        </p>
      </div>

      {
    /* Segmented Tabs */
  }
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5">
        <button
    type="button"
    onClick={() => handleTabChange("farmer")}
    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${activeTab === "farmer" ? "bg-emerald-800 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
  >
          <Tractor className="h-3.5 w-3.5" />
          <span>
            {bi("Farmer Application", "Pengajuan Petani")} ({tStatus(user?.role === "farmer" ? "approved" : farmerStatus)})
          </span>
        </button>

        <button
    type="button"
    onClick={() => handleTabChange("consultant")}
    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${activeTab === "consultant" ? "bg-emerald-800 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
  >
          <Award className="h-3.5 w-3.5" />
          <span>
            {bi("Consultant Application", "Pengajuan Konsultan")} ({tStatus(consultantStatus)})
          </span>
        </button>

        <button
    type="button"
    onClick={() => handleTabChange("history")}
    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${activeTab === "history" ? "bg-emerald-800 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
  >
          <ClipboardList className="h-3.5 w-3.5" />
          <span>
            {bi("Application History", "Riwayat Pengajuan")} ({farmerApps.length + consultantApps.length})
          </span>
        </button>
      </div>

      {notice ? <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div> : null}

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div> : null}

      {loading ? <div className="h-72 animate-pulse rounded-xl border border-slate-200 bg-white" /> : activeTab === "farmer" ? <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {
    /* Farmer Verification Status */
  }
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div className="flex items-center gap-2">
              <Tractor className="h-5 w-5 text-emerald-700" />
              <h3 className="font-display text-base font-bold text-slate-900">
                {bi("Farmer Verification Status", "Status Verifikasi Petani")}
              </h3>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-medium text-slate-500">
                {bi("Current Status", "Status Saat Ini")}
              </div>
              <div className="mt-1">
                <StatusText status={user?.role === "farmer" ? "approved" : farmerStatus} />
              </div>

              {user?.role === "farmer" || farmerStatus === "approved" ? <div className="mt-3 space-y-2.5 text-xs text-emerald-900">
                  <p>
                    {bi(
    "Your account has been verified as a Farmer. You now have access to Farm Management, Crop & Soil Monitoring, Weather Updates, and Marketplace Selling.",
    "Akun Anda telah terverifikasi sebagai Petani. Anda dapat mengakses Manajemen Lahan, Pemantauan Tanaman & Tanah, Cuaca, dan Penjualan Marketplace."
  )}
                  </p>
                  <button
    type="button"
    onClick={async () => {
      await refreshProfile();
      navigate("/farmer/dashboard");
    }}
    className="rounded-lg bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
  >
                    {bi("Open Farmer Workspace", "Buka Ruang Petani")}
                  </button>
                </div> : farmerStatus === "pending" ? <p className="mt-2 text-xs leading-relaxed text-amber-800">
                  {bi(
    "Your Farmer application is currently under review by an AgriTech Administrator.",
    "Pengajuan Petani Anda sedang ditinjau oleh Administrator AgriTech."
  )}
                </p> : farmerStatus === "revision_requested" || farmerStatus === "rejected" ? <div className="mt-2 space-y-1 text-xs text-red-800">
                  <div className="font-semibold">
                    {farmerStatus === "revision_requested" ? bi("Administrator Requested Revisions", "Administrator Meminta Revisi") : bi("Application Rejected", "Pengajuan Ditolak")}
                  </div>
                  <div>
                    {bi("Admin feedback:", "Catatan admin:")}{" "}
                    {latestFarmer?.rejectionReason || bi(
    "Please update your farm details and supporting document before resubmitting.",
    "Silakan perbarui data lahan dan dokumen pendukung sebelum mengirim ulang."
  )}
                  </div>
                </div> : <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {bi(
    "Submit your farm details and Indonesian location to apply for Farmer role privileges. Any existing Consultant privileges are preserved.",
    "Kirim data lahan dan lokasi Indonesia Anda untuk mengajukan akun Petani. Hak akses Konsultan yang sudah dimiliki tetap dipertahankan."
  )}
                </p>}
            </div>

            {latestFarmer ? <div className="rounded-lg border border-slate-200 p-4 text-xs">
                <div className="font-semibold text-slate-900">
                  {bi("Latest Submission", "Pengajuan Terbaru")}: {latestFarmer.farmName}
                </div>
                <div className="mt-1 text-slate-600">{latestFarmer.farmLocation}</div>
                <div className="mt-1 font-mono text-slate-500">
                  {bi("Submitted", "Dikirim")}: {formatDateTimeID(latestFarmer.createdAt, userTz)}
                </div>
              </div> : null}
          </section>

          {
    /* Farmer Application Form */
  }
          <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <h3 className="font-display text-base font-bold text-slate-900">
              {farmerStatus === "revision_requested" || farmerStatus === "rejected" ? bi("Update & Resubmit Farmer Application", "Perbarui & Kirim Ulang Pengajuan Petani") : bi("Become a Farmer Form", "Formulir Pengajuan Menjadi Petani")}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {bi(
    "Provide accurate Indonesian farm location, land area, and agricultural business information.",
    "Lengkapi lokasi lahan di Indonesia, luas lahan, serta informasi usaha pertanian Anda."
  )}
            </p>

            {!canSubmitFarmer ? <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                {user?.role === "farmer" || farmerStatus === "approved" ? bi(
    "Your account already holds verified Farmer privileges.",
    "Akun Anda sudah memiliki status Petani terverifikasi."
  ) : bi(
    "Your Farmer application is currently awaiting administrator review.",
    "Pengajuan Petani Anda sedang menunggu peninjauan administrator."
  )}
              </div> : <form onSubmit={handleSubmitFarmer} className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      {bi("Applicant Full Name", "Nama Lengkap Pemohon")}
                    </label>
                    <input
    type="text"
    required
    value={fFullName}
    onChange={(e) => setFFullName(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      {bi("Farm / Business Name", "Nama Lahan / Usaha Tani")}
                    </label>
                    <input
    type="text"
    required
    value={farmName}
    onChange={(e) => setFarmName(e.target.value)}
    placeholder={bi("e.g. Kebun Makmur Lembang", "mis. Kebun Makmur Lembang")}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    {bi("Farm Location (Indonesia)", "Lokasi Lahan (Indonesia)")}
                  </label>
                  <IndonesiaRegionPicker
    idPrefix="my-app-farmer-region"
    value={regionLocation}
    onChange={setRegionLocation}
    includeVillage
    showAddressDetails
    requireDistrict
    compact
  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      {bi("Land Area", "Luas Lahan")}
                    </label>
                    <input
    type="text"
    required
    value={landArea}
    onChange={(e) => setLandArea(e.target.value)}
    placeholder={bi("e.g. 2.5 hectares", "mis. 2,5 ha")}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      {bi("Agricultural Business Type", "Jenis Usaha Pertanian")}
                    </label>
                    <input
    type="text"
    required
    value={agriculturalBusinessType}
    onChange={(e) => setAgriculturalBusinessType(e.target.value)}
    placeholder={bi(
      "e.g. Vegetables, Paddy, Coffee",
      "mis. Sayuran Organik, Padi, Kopi"
    )}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    {bi("Farm & Business Description", "Deskripsi Usaha Pertanian")}
                  </label>
                  <textarea
    rows={3}
    required
    minLength={15}
    value={businessDescription}
    onChange={(e) => setBusinessDescription(e.target.value)}
    placeholder={bi(
      "Describe your crops, irrigation setup, and harvest output...",
      "Jelaskan komoditas yang ditanam, irigasi, dan kapasitas panen Anda..."
    )}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    {bi(
    "Supporting Document (Optional — Land Letter / Photo)",
    "Dokumen Pendukung (Opsional — Surat Lahan / Foto)"
  )}
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{bi("Upload PDF / Image", "Unggah PDF / Gambar")}</span>
                      <input
    type="file"
    accept="application/pdf,image/png,image/jpeg,image/webp"
    onChange={(e) => void handleFarmerDocUpload(e)}
    className="hidden"
  />
                    </label>
                    <input
    type="text"
    value={supportingDocuments.startsWith("data:") ? bi("[Uploaded file attached]", "[File pendukung terlampir]") : supportingDocuments}
    onChange={(e) => setSupportingDocuments(e.target.value)}
    placeholder={bi(
      "Or paste HTTPS document link...",
      "Atau tempel tautan dokumen HTTPS..."
    )}
    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs focus:border-emerald-700 focus:outline-none"
  />
                  </div>
                  {supportingDocuments.startsWith("data:image/") ? <div className="flex items-center gap-2 text-xs text-emerald-800">
                      <FileText className="h-3.5 w-3.5" />
                      <span>{bi("Document preview attached", "Pratinjau dokumen terlampir")}</span>
                    </div> : null}
                </div>

                <button
    type="submit"
    disabled={submittingFarmer}
    className="rounded-lg bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
                  {submittingFarmer ? bi("Submitting...", "Mengirim...") : farmerStatus === "revision_requested" || farmerStatus === "rejected" ? bi("Resubmit Farmer Application", "Kirim Ulang Pengajuan Petani") : bi("Submit Farmer Application", "Kirim Pengajuan Petani")}
                </button>
              </form>}
          </section>
        </div> : activeTab === "consultant" ? <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {
    /* Consultant Verification Status */
  }
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-emerald-700" />
              <h3 className="font-display text-base font-bold text-slate-900">
                {bi("Consultant Verification Status", "Status Verifikasi Konsultan")}
              </h3>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-medium text-slate-500">
                {bi("Current Status", "Status Saat Ini")}
              </div>
              <div className="mt-1">
                <StatusText status={consultantStatus} />
              </div>

              {isActiveConsultant ? <div className="mt-3 space-y-2.5 text-xs text-emerald-900">
                  <p>
                    {bi(
    "Your account holds active Verified Consultant privileges while preserving your primary account role.",
    "Akun Anda memiliki hak akses Konsultan Terverifikasi aktif tanpa mengubah peran akun utama."
  )}
                  </p>
                  <button
    type="button"
    onClick={() => navigate("/consultant/dashboard")}
    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>{bi("Open Consultant Center", "Buka Pusat Konsultan")}</span>
                  </button>
                </div> : consultantStatus === "pending" ? <p className="mt-2 text-xs leading-relaxed text-amber-800">
                  {bi(
    "Your Consultant application is under administrator review.",
    "Pengajuan Konsultan Anda sedang ditinjau oleh administrator."
  )}
                </p> : consultantStatus === "suspended" ? <div className="mt-2 space-y-1 text-xs text-red-800">
                  <div className="font-semibold">
                    {bi("Consultant Privileges Suspended", "Akses Konsultan Ditangguhkan")}
                  </div>
                  <div>{consultantSuspendedReason || bi("Contact support.", "Hubungi administrator.")}</div>
                </div> : consultantStatus === "revision_requested" || consultantStatus === "rejected" ? <div className="mt-2 space-y-1 text-xs text-red-800">
                  <div className="font-semibold">
                    {consultantStatus === "revision_requested" ? bi("Administrator Requested Revisions", "Administrator Meminta Revisi") : bi("Application Rejected", "Pengajuan Ditolak")}
                  </div>
                  <div>
                    {bi("Admin feedback:", "Catatan admin:")}{" "}
                    {latestConsultant?.rejectionReason || bi(
    "Please update your credentials and resubmit.",
    "Silakan perbarui kredensial Anda sebelum mengirim ulang."
  )}
                  </div>
                </div> : <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {bi(
    "Apply with your agricultural education, field experience, and optional certificate to advise farmers and buyers across AgriTech.",
    "Ajukan keahlian agronomi, pendidikan, dan pengalaman Anda untuk menjadi Konsultan Pertanian terverifikasi."
  )}
                </p>}
            </div>

            {latestConsultant ? <div className="rounded-lg border border-slate-200 p-4 text-xs">
                <div className="font-semibold text-slate-900">
                  {bi("Latest Submission", "Pengajuan Terbaru")}:{" "}
                  {getLocalizedDemoText(latestConsultant.expertiseArea, language)}
                </div>
                <div className="mt-1 text-slate-600">
                  {latestConsultant.email}
                  {latestConsultant.phone ? ` · ${latestConsultant.phone}` : ""}
                </div>
                <div className="mt-1 font-mono text-slate-500">
                  {bi("Submitted", "Dikirim")}: {formatDateTimeID(latestConsultant.createdAt, userTz)}
                </div>
              </div> : null}
          </section>

          {
    /* Consultant Application Form */
  }
          <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <h3 className="font-display text-base font-bold text-slate-900">
              {consultantStatus === "revision_requested" || consultantStatus === "rejected" ? bi(
    "Update & Resubmit Consultant Application",
    "Perbarui & Kirim Ulang Pengajuan Konsultan"
  ) : bi("Become a Consultant Form", "Formulir Pengajuan Menjadi Konsultan")}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {bi(
    "Provide your contact details, agronomic specialty, education, and practical experience.",
    "Lengkapi informasi kontak, bidang keahlian agronomi, pendidikan, dan pengalaman lapangan Anda."
  )}
            </p>

            {!canSubmitConsultant ? <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                {isActiveConsultant ? bi(
    "Your account already holds active Verified Consultant privileges.",
    "Akun Anda sudah berstatus Konsultan Terverifikasi aktif."
  ) : consultantStatus === "suspended" ? bi(
    "Your consultant access is currently suspended.",
    "Akses konsultan Anda sedang ditangguhkan."
  ) : bi(
    "Your Consultant application is awaiting administrator review.",
    "Pengajuan Konsultan Anda sedang menunggu peninjauan administrator."
  )}
              </div> : <form onSubmit={handleSubmitConsultant} className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      {bi("Full Name", "Nama Lengkap")}
                    </label>
                    <input
    type="text"
    required
    value={cFullName}
    onChange={(e) => setCFullName(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      {bi("Email Address", "Alamat Email")}
                    </label>
                    <input
    type="email"
    required
    value={cEmail}
    onChange={(e) => setCEmail(e.target.value)}
    placeholder="nama@domain.id"
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      {bi("Phone / WhatsApp Number", "Nomor Telepon / WhatsApp")}
                    </label>
                    <input
    type="text"
    required
    value={cPhone}
    onChange={(e) => setCPhone(e.target.value)}
    placeholder="+62 812-3456-7890"
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      {bi("Agricultural Expertise Area", "Bidang Keahlian Pertanian")}
                    </label>
                    <input
    type="text"
    required
    value={expertiseArea}
    onChange={(e) => setExpertiseArea(e.target.value)}
    placeholder={bi(
      "e.g. Soil Fertility & Horticulture",
      "mis. Kesuburan Tanah & Hortikultura"
    )}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      {bi("Education / Certification", "Pendidikan / Sertifikasi")}
                    </label>
                    <input
    type="text"
    required
    value={education}
    onChange={(e) => setEducation(e.target.value)}
    placeholder={bi(
      "e.g. B.Sc. Agronomy, IPB University",
      "mis. S1 Agronomi, IPB University"
    )}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      {bi("Experience Summary", "Ringkasan Pengalaman")}
                    </label>
                    <input
    type="text"
    required
    value={experience}
    onChange={(e) => setExperience(e.target.value)}
    placeholder={bi(
      "e.g. 6 years field agronomy advisory",
      "mis. 6 tahun pendampingan agronomi lapangan"
    )}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    {bi("Expertise Description", "Deskripsi Keahlian")}
                  </label>
                  <textarea
    rows={3}
    required
    minLength={15}
    value={cDescription}
    onChange={(e) => setCDescription(e.target.value)}
    placeholder={bi(
      "Describe crops supported, pest diagnosis capability, and irrigation/soil advisory experience...",
      "Jelaskan komoditas yang Anda kuasai, pengalaman diagnosis hama, serta pendampingan tanah dan irigasi..."
    )}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    {bi(
    "Supporting Document / Certificate (Optional)",
    "Dokumen Pendukung / Sertifikat (Opsional)"
  )}
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{bi("Upload PDF / Image", "Unggah PDF / Gambar")}</span>
                      <input
    type="file"
    accept="application/pdf,image/png,image/jpeg,image/webp"
    onChange={(e) => void handleConsultantDocUpload(e)}
    className="hidden"
  />
                    </label>
                    <input
    type="text"
    value={cDocumentUrl.startsWith("data:") ? bi("[Uploaded certificate attached]", "[Sertifikat terlampir]") : cDocumentUrl}
    onChange={(e) => setCDocumentUrl(e.target.value)}
    placeholder={bi(
      "Or paste HTTPS credential URL...",
      "Atau tempel tautan sertifikat HTTPS..."
    )}
    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs focus:border-emerald-700 focus:outline-none"
  />
                  </div>
                </div>

                <button
    type="submit"
    disabled={submittingConsultant}
    className="rounded-lg bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
                  {submittingConsultant ? bi("Submitting...", "Mengirim...") : consultantStatus === "revision_requested" || consultantStatus === "rejected" ? bi("Resubmit Consultant Application", "Kirim Ulang Pengajuan Konsultan") : bi("Submit Consultant Application", "Kirim Pengajuan Konsultan")}
                </button>
              </form>}
          </section>
        </div> : (
    /* Separate Farmer & Consultant Application History & Status Timeline */
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Tractor className="h-5 w-5 text-emerald-700" />
                <h3 className="font-display text-base font-bold text-slate-900">
                  {bi("Farmer Applications", "Riwayat Pengajuan Petani")}
                </h3>
              </div>
              <StatusText status={user?.role === "farmer" ? "approved" : farmerStatus} />
            </div>

            {farmerApps.length === 0 ? <p className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                {bi("No Farmer applications submitted yet.", "Belum ada pengajuan Petani.")}
              </p> : <div className="space-y-4">
                {farmerApps.map((app) => <div key={app._id} className="rounded-xl border border-slate-200 p-4 text-xs">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-slate-900">{app.farmName}</div>
                        <div className="mt-0.5 text-slate-600">
                          {getLocalizedDemoText(app.agriculturalBusinessType, language)} ·{" "}
                          {app.landArea}
                        </div>
                        <div className="mt-0.5 text-slate-500">{app.farmLocation}</div>
                      </div>
                      <StatusText status={app.status} />
                    </div>

                    {app.rejectionReason ? <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-900">
                        <span className="font-semibold">
                          {bi("Admin Feedback:", "Catatan Admin:")}
                        </span>{" "}
                        {app.rejectionReason}
                      </div> : null}

                    <div className="mt-3 border-t border-slate-100 pt-2.5">
                      <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-700">
                        <Clock className="h-3.5 w-3.5 text-emerald-700" />
                        <span>{bi("Status History", "Riwayat Perubahan Status")}</span>
                      </div>
                      {app.statusHistory && app.statusHistory.length > 0 ? <ul className="space-y-1.5 text-slate-600">
                          {app.statusHistory.map((entry, idx) => <li key={`${app._id}-fh-${idx}`} className="flex items-start justify-between gap-2">
                              <div>
                                <span className="font-semibold text-slate-800">
                                  {tStatus(entry.status)}
                                </span>
                                {entry.note ? ` — ${getLocalizedDemoText(entry.note, language)}` : ""}
                              </div>
                              <span className="shrink-0 font-mono text-[11px] tabular-nums text-slate-500">
                                {formatDateTimeID(entry.changedAt, userTz)}
                              </span>
                            </li>)}
                        </ul> : <div className="flex items-center justify-between text-slate-600">
                          <span>{tStatus(app.status)}</span>
                          <span className="font-mono text-[11px] tabular-nums text-slate-500">
                            {formatDateTimeID(app.reviewedAt || app.createdAt, userTz)}
                          </span>
                        </div>}
                    </div>
                  </div>)}
              </div>}
          </section>

          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-emerald-700" />
                <h3 className="font-display text-base font-bold text-slate-900">
                  {bi("Consultant Applications", "Riwayat Pengajuan Konsultan")}
                </h3>
              </div>
              <StatusText status={consultantStatus} />
            </div>

            {consultantApps.length === 0 ? <p className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                {bi("No Consultant applications submitted yet.", "Belum ada pengajuan Konsultan.")}
              </p> : <div className="space-y-4">
                {consultantApps.map((app) => <div key={app._id} className="rounded-xl border border-slate-200 p-4 text-xs">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-slate-900">
                          {getLocalizedDemoText(app.expertiseArea, language)}
                        </div>
                        <div className="mt-0.5 text-slate-600">
                          {app.education} · {getLocalizedDemoText(app.experience, language)}
                        </div>
                        <div className="mt-0.5 text-slate-500">
                          {app.email}
                          {app.phone ? ` · ${app.phone}` : ""}
                        </div>
                      </div>
                      <StatusText status={app.status} />
                    </div>

                    {app.rejectionReason ? <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-900">
                        <span className="font-semibold">
                          {bi("Admin Feedback:", "Catatan Admin:")}
                        </span>{" "}
                        {app.rejectionReason}
                      </div> : null}

                    <div className="mt-3 border-t border-slate-100 pt-2.5">
                      <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-700">
                        <Clock className="h-3.5 w-3.5 text-emerald-700" />
                        <span>{bi("Status History", "Riwayat Perubahan Status")}</span>
                      </div>
                      {app.statusHistory && app.statusHistory.length > 0 ? <ul className="space-y-1.5 text-slate-600">
                          {app.statusHistory.map((entry, idx) => <li key={`${app._id}-ch-${idx}`} className="flex items-start justify-between gap-2">
                              <div>
                                <span className="font-semibold text-slate-800">
                                  {tStatus(entry.status)}
                                </span>
                                {entry.note ? ` — ${getLocalizedDemoText(entry.note, language)}` : ""}
                              </div>
                              <span className="shrink-0 font-mono text-[11px] tabular-nums text-slate-500">
                                {formatDateTimeID(entry.changedAt, userTz)}
                              </span>
                            </li>)}
                        </ul> : <div className="flex items-center justify-between text-slate-600">
                          <span>{tStatus(app.status)}</span>
                          <span className="font-mono text-[11px] tabular-nums text-slate-500">
                            {formatDateTimeID(app.reviewedAt || app.createdAt, userTz)}
                          </span>
                        </div>}
                    </div>
                  </div>)}
              </div>}
          </section>
        </div>
  )}
    </div>;
}
export {
  MyApplicationsPage
};

import { useEffect, useState } from "react";
import { CheckCircle2, FileText, Tractor, Upload } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  createEmptyIndonesiaRegion,
  IndonesiaRegionPicker
} from "../../components/IndonesiaRegionPicker";
import { StatusText } from "../../components/StatusText";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import { formatDateID, formatIndonesiaRegionText } from "../../utils/formatters";
import { readCertificateFile } from "../../utils/imageUpload";
function BecomeFarmerPage() {
  const { user, refreshProfile } = useAuth();
  const { bi } = useLanguage();
  const navigate = useNavigate();
  const [farmerStatus, setFarmerStatus] = useState(
    user?.farmerStatus || "not_applied"
  );
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [fullName, setFullName] = useState(user?.name || "");
  const [farmName, setFarmName] = useState("");
  const [regionLocation, setRegionLocation] = useState(
    () => createEmptyIndonesiaRegion(user?.regionLocation || null)
  );
  const [agriculturalBusinessType, setAgriculturalBusinessType] = useState(
    "Mixed Crop & Horticulture"
  );
  const [landArea, setLandArea] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [supportingDocuments, setSupportingDocuments] = useState("");
  const loadMyApplication = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/farmer-applications/my-application");
      setFarmerStatus(res.farmerStatus);
      setApplications(res.applications || []);
      const latest = res.applications?.[0];
      if (latest) {
        setFullName(latest.fullName || user?.name || "");
        setFarmName(latest.farmName || "");
        if (latest.regionLocation?.provinceCode) {
          setRegionLocation(createEmptyIndonesiaRegion(latest.regionLocation));
        }
        setAgriculturalBusinessType(latest.agriculturalBusinessType || "");
        setLandArea(latest.landArea || "");
        setBusinessDescription(latest.businessDescription || "");
        setSupportingDocuments(latest.supportingDocuments || "");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load farmer application status.", "Gagal memuat status pengajuan petani.")
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void loadMyApplication();
  }, []);
  const handleDocumentUpload = async (e) => {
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
  const handleSubmit = async (e) => {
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
    setSubmitting(true);
    try {
      const formattedLoc = formatIndonesiaRegionText(regionLocation);
      await apiRequest("/farmer-applications/apply", {
        method: "POST",
        body: {
          fullName,
          farmName,
          farmLocation: formattedLoc,
          regionLocation,
          agriculturalBusinessType,
          landArea,
          businessDescription,
          supportingDocuments
        }
      });
      await Promise.all([refreshProfile(), loadMyApplication()]);
      setNotice(
        bi(
          "Your Become a Farmer application has been submitted for administrator verification.",
          "Pengajuan akun Petani Anda telah dikirim untuk verifikasi administrator."
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : bi("Failed to submit farmer application.", "Gagal mengirim pengajuan petani."));
    } finally {
      setSubmitting(false);
    }
  };
  const latestApp = applications[0] || null;
  const canSubmit = user?.role !== "farmer" && farmerStatus !== "pending" && farmerStatus !== "approved";
  return <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">
          {bi("Become a Farmer", "Daftar Jadi Petani")}
        </h2>
        <p className="text-sm text-slate-600">
          {bi(
    "Upgrade your account to unlock farm land registration, crop & soil monitoring, agronomic recommendations, and direct marketplace selling.",
    "Tingkatkan akun Anda untuk membuka pendaftaran lahan pertanian, pemantauan tanaman & tanah, rekomendasi agronomi, dan penjualan langsung di marketplace."
  )}
        </p>
      </div>

      {notice ? <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div> : null}

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div> : null}

      {loading ? <div className="h-72 animate-pulse rounded-xl border border-slate-200 bg-white" /> : <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {
    /* Status & Application History */
  }
          <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div className="flex items-center gap-2">
              <Tractor className="h-5 w-5 text-emerald-700" />
              <h3 className="font-display text-base font-bold text-slate-900">
                {bi("Verification Status", "Status Verifikasi")}
              </h3>
            </div>

            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-medium text-slate-500">
                {bi("Current Farmer Status", "Status Petani Saat Ini")}
              </div>
              <div className="mt-1">
                <StatusText status={user?.role === "farmer" ? "approved" : farmerStatus} />
              </div>

              {user?.role === "farmer" || farmerStatus === "approved" ? <div className="mt-3 space-y-2 text-xs text-emerald-900">
                  <p>
                    {bi(
    "Your account has been verified as a Farmer! You have full access to Farm Management, Crop & Soil Monitoring, and Marketplace Seller tools.",
    "Akun Anda telah terverifikasi sebagai Petani! Anda kini memiliki akses penuh ke Manajemen Lahan, Pemantauan Tanaman & Tanah, dan fitur Penjual Marketplace."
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
                    {bi("Open Farmer Workspace", "Buka Ruang Kerja Petani")}
                  </button>
                </div> : farmerStatus === "pending" ? <p className="mt-2 text-xs leading-relaxed text-amber-800">
                  {bi(
    "Your farm application is currently under review by an AgriTech Administrator.",
    "Pengajuan akun petani Anda sedang ditinjau oleh Administrator AgriTech."
  )}
                </p> : farmerStatus === "revision_requested" || farmerStatus === "rejected" ? <div className="mt-2 space-y-1 text-xs text-red-800">
                  <div className="font-semibold">
                    {farmerStatus === "revision_requested" ? bi("Administrator Requested Revisions", "Administrator Meminta Revisi") : bi("Application Rejected", "Pengajuan Ditolak")}
                  </div>
                  <div>
                    {bi("Feedback:", "Catatan:")}{" "}
                    {latestApp?.rejectionReason || bi(
    "Please review your farm details and supporting documents before resubmitting.",
    "Silakan periksa kembali data lahan dan dokumen pendukung Anda sebelum mengirim ulang."
  )}
                  </div>
                </div> : <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {bi(
    "Submit your farm details and land/ownership documentation. Existing verified Consultant privileges are automatically preserved when your account upgrades to Farmer.",
    "Lengkapi data lahan dan dokumen pendukung kepemilikan/pengelolaan. Hak akses Konsultan Terverifikasi yang sudah ada akan tetap dipertahankan saat akun ditingkatkan menjadi Petani."
  )}
                </p>}
            </div>

            {applications.length > 0 ? <div className="mt-5">
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {bi("Submission History", "Riwayat Pengajuan")}
                </h4>
                <div className="divide-y divide-slate-100 text-xs">
                  {applications.map((app) => <div key={app._id} className="flex items-center justify-between py-2.5">
                      <div>
                        <div className="font-semibold text-slate-900">{app.farmName}</div>
                        <div className="text-slate-500">
                          {app.farmLocation} ·{" "}
                          <span className="font-mono tabular-nums">
                            {formatDateID(app.createdAt)}
                          </span>
                        </div>
                      </div>
                      <StatusText status={app.status} />
                    </div>)}
                </div>
              </div> : null}
          </section>

          {
    /* Application Form */
  }
          <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <h3 className="font-display text-base font-bold text-slate-900">
              {farmerStatus === "revision_requested" || farmerStatus === "rejected" ? bi("Update & Resubmit Farmer Application", "Perbarui & Kirim Ulang Pengajuan Petani") : bi("Farm Verification Form", "Formulir Verifikasi Petani")}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {bi(
    "Provide accurate farm location, land size, and agricultural business information.",
    "Berikan lokasi lahan, luas area, dan informasi usaha tani yang akurat."
  )}
            </p>

            {!canSubmit ? <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                {user?.role === "farmer" || farmerStatus === "approved" ? bi(
    "Your account already holds verified Farmer privileges.",
    "Akun Anda sudah memiliki hak akses Petani terverifikasi."
  ) : bi(
    "Your application is awaiting administrator review.",
    "Pengajuan Anda sedang menunggu peninjauan administrator."
  )}
              </div> : <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      {bi("Applicant Full Name", "Nama Lengkap Pemohon")}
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
                      {bi("Farm / Agribusiness Name", "Nama Lahan / Usaha Tani")}
                    </label>
                    <input
    type="text"
    required
    value={farmName}
    onChange={(e) => setFarmName(e.target.value)}
    placeholder={bi(
      "e.g. Suncrest Organic Growers",
      "mis. Kebun Tani Sejahtera Nusantara"
    )}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    {bi("Farm Location (Indonesia)", "Lokasi Lahan (Indonesia)")}
                  </label>
                  <IndonesiaRegionPicker
    idPrefix="become-farmer-region"
    value={regionLocation}
    onChange={setRegionLocation}
    includeVillage
    showAddressDetails
    requireDistrict
    compact
  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    {bi("Land Area (ha)", "Luas Lahan (ha)")}
                  </label>
                  <input
    type="text"
    required
    value={landArea}
    onChange={(e) => setLandArea(e.target.value)}
    placeholder={bi("e.g. 3.5 ha", "mis. 3,5 ha")}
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
      "e.g. Organic Vegetables, Grains, Fruit Orchards",
      "mis. Sayuran Organik, Padi, Perkebunan Buah"
    )}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    {bi("Farm & Production Description", "Deskripsi Lahan & Produksi")}
                  </label>
                  <textarea
    rows={3}
    required
    minLength={15}
    value={businessDescription}
    onChange={(e) => setBusinessDescription(e.target.value)}
    placeholder={bi(
      "Describe crops grown, irrigation infrastructure, harvest capacity, and marketplace plans...",
      "Jelaskan komoditas yang ditanam, sistem irigasi, kapasitas panen, dan rencana penjualan..."
    )}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    {bi(
    "Supporting Documents (Land Deed, Registration, or Photo — Optional)",
    "Dokumen Pendukung (Surat Lahan, Registrasi, atau Foto — Opsional)"
  )}
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{bi("Upload PDF / Image", "Unggah PDF / Gambar")}</span>
                      <input
    type="file"
    accept="application/pdf,image/png,image/jpeg,image/webp"
    onChange={(e) => void handleDocumentUpload(e)}
    className="hidden"
  />
                    </label>
                    <input
    type="text"
    value={supportingDocuments.startsWith("data:") ? bi("[Uploaded supporting document attached]", "[Dokumen pendukung terlampir]") : supportingDocuments}
    onChange={(e) => setSupportingDocuments(e.target.value)}
    placeholder={bi(
      "Or paste HTTPS verification document URL...",
      "Atau tempel URL dokumen verifikasi HTTPS..."
    )}
    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs focus:border-emerald-700 focus:outline-none"
  />
                  </div>
                  {supportingDocuments.startsWith("data:image/") ? <div className="flex items-center gap-2 text-xs text-emerald-800">
                      <FileText className="h-3.5 w-3.5" />
                      <span>
                        {bi("Document image ready to submit", "Gambar dokumen siap dikirim")}
                      </span>
                    </div> : null}
                </div>

                <button
    type="submit"
    disabled={submitting}
    className="rounded-lg bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
                  {submitting ? bi("Submitting...", "Mengirim...") : farmerStatus === "revision_requested" || farmerStatus === "rejected" ? bi("Resubmit Farmer Application", "Kirim Ulang Pengajuan Petani") : bi("Submit Farmer Application", "Kirim Pengajuan Petani")}
                </button>
              </form>}
          </section>
        </div>}
    </div>;
}
export {
  BecomeFarmerPage
};

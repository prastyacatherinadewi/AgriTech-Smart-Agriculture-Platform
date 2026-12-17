import { useEffect, useState } from "react";
import { Award, CheckCircle2, Save, ShieldCheck, Star, Upload } from "lucide-react";
import { StatusText } from "../../components/StatusText";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import { formatNumberID, getIndonesianTimezone } from "../../utils/formatters";
import { readCertificateFile } from "../../utils/imageUpload";
const DEFAULT_DAYS = [
  { day: "Monday", startTime: "09:00", endTime: "17:00", enabled: true },
  { day: "Tuesday", startTime: "09:00", endTime: "17:00", enabled: true },
  { day: "Wednesday", startTime: "09:00", endTime: "17:00", enabled: true },
  { day: "Thursday", startTime: "09:00", endTime: "17:00", enabled: true },
  { day: "Friday", startTime: "09:00", endTime: "16:00", enabled: true },
  { day: "Saturday", startTime: "10:00", endTime: "13:00", enabled: false },
  { day: "Sunday", startTime: "10:00", endTime: "13:00", enabled: false }
];
const DAY_LABELS_ID = {
  Monday: "Senin",
  Tuesday: "Selasa",
  Wednesday: "Rabu",
  Thursday: "Kamis",
  Friday: "Jumat",
  Saturday: "Sabtu",
  Sunday: "Minggu"
};
const INDONESIAN_TIMEZONES = [
  { iana: "Asia/Jakarta", labelEn: "WIB (UTC+7 · Sumatra, Java, West/Central Kalimantan)", labelId: "WIB (UTC+7 · Sumatra, Jawa, Kalbar/Kalteng)" },
  { iana: "Asia/Makassar", labelEn: "WITA (UTC+8 · Bali, Nusa Tenggara, East/South Kalimantan, Sulawesi)", labelId: "WITA (UTC+8 · Bali, Nusa Tenggara, Kalsel/Kaltim/Kaltara, Sulawesi)" },
  { iana: "Asia/Jayapura", labelEn: "WIT (UTC+9 · Maluku & Papua)", labelId: "WIT (UTC+9 · Maluku & Papua)" }
];
function ConsultantProfilePage() {
  const { user, refreshProfile } = useAuth();
  const { bi, tStatus } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [fullName, setFullName] = useState(user?.name || "");
  const [expertiseArea, setExpertiseArea] = useState("");
  const [education, setEducation] = useState("");
  const [experience, setExperience] = useState("");
  const [description, setDescription] = useState("");
  const [documentUrl, setDocumentUrl] = useState("");
  const [acceptingRequests, setAcceptingRequests] = useState(true);
  const [timezone, setTimezone] = useState(
    getIndonesianTimezone(user?.regionLocation?.provinceCode, user?.region).iana
  );
  const [scheduleNote, setScheduleNote] = useState("");
  const [weeklySlots, setWeeklySlots] = useState(DEFAULT_DAYS);
  const [stats, setStats] = useState({
    averageRating: user?.averageRating || 0,
    totalRatings: user?.totalRatings || 0,
    completedConsultationsCount: user?.completedConsultationsCount || 0,
    consultantStatus: user?.consultantStatus || "approved"
  });
  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await apiRequest("/consultants/my-application");
        const cp = res.consultantProfile || {};
        setFullName(cp.fullName || user?.name || "");
        setExpertiseArea(cp.expertiseArea || "");
        setEducation(cp.education || "");
        setExperience(cp.experience || "");
        setDescription(cp.description || "");
        setDocumentUrl(cp.documentUrl || "");
        if (cp.availability) {
          setAcceptingRequests(cp.availability.acceptingRequests ?? true);
          if (cp.availability.timezone) {
            setTimezone(getIndonesianTimezone(cp.availability.timezone, user?.region).iana);
          }
          setScheduleNote(cp.availability.scheduleNote || "");
          if (cp.availability.weeklySlots && cp.availability.weeklySlots.length > 0) {
            const byDay = new Map(cp.availability.weeklySlots.map((s) => [s.day, s]));
            setWeeklySlots(DEFAULT_DAYS.map((d) => byDay.get(d.day) || d));
          }
        }
        setStats({
          averageRating: res.averageRating || 0,
          totalRatings: res.totalRatings || 0,
          completedConsultationsCount: res.completedConsultationsCount || 0,
          consultantStatus: res.consultantStatus
        });
      } catch (err) {
        setError(
          err instanceof Error ? err.message : bi("Unable to load consultant profile.", "Gagal memuat profil konsultan.")
        );
      } finally {
        setLoading(false);
      }
    };
    void loadProfile();
  }, [user?.name, user?.region]);
  const handleCertUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    try {
      const dataUrl = await readCertificateFile(file);
      setDocumentUrl(dataUrl);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Failed to process certificate file.", "Gagal memproses file sertifikat.")
      );
    }
  };
  const toggleSlot = (index, patch) => {
    setWeeklySlots(
      (prev) => prev.map((slot, idx) => idx === index ? { ...slot, ...patch } : slot)
    );
  };
  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await apiRequest("/consultants/my-profile", {
        method: "PUT",
        body: {
          fullName,
          expertiseArea,
          education,
          experience,
          description,
          documentUrl,
          availability: {
            acceptingRequests,
            timezone,
            scheduleNote,
            weeklySlots
          }
        }
      });
      await refreshProfile();
      setNotice(
        bi(
          "Consultant profile and weekly availability updated.",
          "Profil konsultan dan ketersediaan mingguan berhasil diperbarui."
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to update consultant profile.", "Gagal memperbarui profil konsultan.")
      );
    } finally {
      setSaving(false);
    }
  };
  if (loading) {
    return <div className="h-96 animate-pulse rounded-xl border border-slate-200 bg-white" />;
  }
  return <div className="space-y-6">
      {
    /* Header Summary Card */
  }
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-4">
          {user?.avatarUrl ? <img
    src={user.avatarUrl}
    alt={fullName}
    referrerPolicy="no-referrer"
    className="h-16 w-16 rounded-full border border-slate-200 object-cover"
  /> : <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-800 text-lg font-bold text-white">
              {(fullName || "AC").slice(0, 2).toUpperCase()}
            </div>}

          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-xl font-bold text-slate-900">{fullName}</h2>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                <span>{bi("Verified Consultant", "Konsultan Terverifikasi")}</span>
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-600">
              <span>
                {bi("Account Role:", "Peran Akun:")} {tStatus(user?.role || "")}
              </span>
              <span>·</span>
              <StatusText status={stats.consultantStatus} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 font-mono text-lg font-bold tabular-nums text-slate-900">
              <Star className="h-4 w-4 text-amber-500" />
              <span>{stats.averageRating > 0 ? formatNumberID(stats.averageRating, 1) : "—"}</span>
            </div>
            <div className="text-[11px] text-slate-500">{bi("Avg Rating", "Rata-rata Rating")}</div>
          </div>
          <div className="text-center">
            <div className="font-mono text-lg font-bold tabular-nums text-slate-900">
              {formatNumberID(stats.totalRatings, 0)}
            </div>
            <div className="text-[11px] text-slate-500">{bi("Reviews", "Ulasan")}</div>
          </div>
          <div className="text-center">
            <div className="font-mono text-lg font-bold tabular-nums text-emerald-800">
              {formatNumberID(stats.completedConsultationsCount, 0)}
            </div>
            <div className="text-[11px] text-slate-500">{bi("Completed", "Selesai")}</div>
          </div>
        </div>
      </div>

      {notice ? <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div> : null}

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div> : null}

      <form onSubmit={handleSave} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {
    /* Professional Credentials */
  }
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Award className="h-4 w-4 text-emerald-700" />
            <h3 className="font-display text-base font-semibold text-slate-900">
              {bi("Professional Details & Credentials", "Detail Profesional & Kredensial")}
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {bi("Consultant Display Name", "Nama Tampilan Konsultan")}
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
                {bi("Primary Expertise Area", "Bidang Keahlian Utama")}
              </label>
              <input
    type="text"
    required
    value={expertiseArea}
    onChange={(e) => setExpertiseArea(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {bi("Education / Certifications", "Pendidikan / Sertifikasi")}
              </label>
              <input
    type="text"
    required
    value={education}
    onChange={(e) => setEducation(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {bi("Field Experience", "Pengalaman Lapangan")}
              </label>
              <input
    type="text"
    required
    value={experience}
    onChange={(e) => setExperience(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              {bi("Expertise Bio & Advisory Scope", "Biografi Keahlian & Cakupan Pendampingan")}
            </label>
            <textarea
    rows={4}
    required
    value={description}
    onChange={(e) => setDescription(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              {bi("Verified Credential / Certificate", "Sertifikat / Kredensial Terverifikasi")}
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100">
                <Upload className="h-3.5 w-3.5" />
                <span>{bi("Replace Certificate", "Ganti Sertifikat")}</span>
                <input
    type="file"
    accept="application/pdf,image/png,image/jpeg,image/webp"
    onChange={(e) => void handleCertUpload(e)}
    className="hidden"
  />
              </label>
              <input
    type="text"
    value={documentUrl.startsWith("data:") ? bi("[Uploaded certificate file attached]", "[File sertifikat terlampir]") : documentUrl}
    onChange={(e) => setDocumentUrl(e.target.value)}
    placeholder={bi(
      "https://... or upload PDF/image",
      "https://... atau unggah PDF/gambar"
    )}
    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs focus:border-emerald-700 focus:outline-none"
  />
            </div>
            {documentUrl && documentUrl.startsWith("data:image/") ? <img
    src={documentUrl}
    alt={bi("Consultant certificate preview", "Pratinjau sertifikat konsultan")}
    className="mt-2 h-32 rounded-lg border border-slate-200 object-contain"
  /> : null}
          </div>
        </section>

        {
    /* Availability & Weekly Hours */
  }
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-display text-base font-semibold text-slate-900">
              {bi("Availability Schedule", "Jadwal Ketersediaan")}
            </h3>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
    type="checkbox"
    checked={acceptingRequests}
    onChange={(e) => setAcceptingRequests(e.target.checked)}
    className="h-4 w-4 rounded border-slate-300 text-emerald-700"
  />
              <span>{bi("Accepting Requests", "Menerima Permintaan")}</span>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {bi("Indonesian Timezone", "Zona Waktu Indonesia")}
              </label>
              <select
    value={timezone}
    onChange={(e) => setTimezone(e.target.value)}
    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-emerald-700 focus:outline-none"
  >
                {INDONESIAN_TIMEZONES.map((tz) => <option key={tz.iana} value={tz.iana}>
                    {bi(tz.labelEn, tz.labelId)}
                  </option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {bi("Schedule Note", "Catatan Jadwal")}
              </label>
              <input
    type="text"
    value={scheduleNote}
    onChange={(e) => setScheduleNote(e.target.value)}
    placeholder={bi("e.g. Field visits Tue mornings", "cth. Kunjungan lapangan Selasa pagi")}
    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-emerald-700 focus:outline-none"
  />
            </div>
          </div>

          <div className="space-y-2 pt-1">
            {weeklySlots.map((slot, idx) => <div
    key={slot.day}
    className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs"
  >
                <label className="flex w-28 items-center gap-2 font-medium text-slate-800">
                  <input
    type="checkbox"
    checked={slot.enabled}
    onChange={(e) => toggleSlot(idx, { enabled: e.target.checked })}
    className="h-3.5 w-3.5 rounded border-slate-300 text-emerald-700"
  />
                  <span>{bi(slot.day, DAY_LABELS_ID[slot.day] || slot.day)}</span>
                </label>
                <div className="flex items-center gap-1.5">
                  <input
    type="time"
    disabled={!slot.enabled}
    value={slot.startTime}
    onChange={(e) => toggleSlot(idx, { startTime: e.target.value })}
    className="rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs disabled:opacity-40"
  />
                  <span className="text-slate-400">–</span>
                  <input
    type="time"
    disabled={!slot.enabled}
    value={slot.endTime}
    onChange={(e) => toggleSlot(idx, { endTime: e.target.value })}
    className="rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs disabled:opacity-40"
  />
                </div>
              </div>)}
          </div>

          <div className="flex justify-end pt-2">
            <button
    type="submit"
    disabled={saving}
    className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
              <Save className="h-4 w-4" />
              <span>
                {saving ? bi("Saving...", "Menyimpan...") : bi("Save Consultant Profile", "Simpan Profil Konsultan")}
              </span>
            </button>
          </div>
        </section>
      </form>
    </div>;
}
export {
  ConsultantProfilePage
};

import { useEffect, useState } from "react";
import { CalendarClock, ChevronLeft, ChevronRight, Clock, Edit3 } from "lucide-react";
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
  formatTimeID,
  getIndonesianTimezone
} from "../../utils/formatters";
function toInputDateTime(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}
function ConsultantSchedulePage() {
  const { user } = useAuth();
  const { bi, language, tEnum } = useLanguage();
  const navigate = useNavigate();
  const [schedules, setSchedules] = useState([]);
  const [viewMode, setViewMode] = useState("week");
  const [anchorDate, setAnchorDate] = useState(() => /* @__PURE__ */ new Date());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editTarget, setEditTarget] = useState(null);
  const [startTime, setStartTime] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("45");
  const [rescheduleNote, setRescheduleNote] = useState("");
  const [saving, setSaving] = useState(false);
  const localTz = getIndonesianTimezone(user?.regionLocation?.provinceCode, user?.region);
  const loadSchedules = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest(
        "/consultants/schedules"
      );
      setSchedules(res.schedules);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load schedule.", "Gagal memuat jadwal.")
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void loadSchedules();
  }, []);
  const shiftAnchor = (delta) => {
    setAnchorDate((prev) => {
      const next = new Date(prev);
      if (viewMode === "day") next.setDate(next.getDate() + delta);
      else if (viewMode === "week") next.setDate(next.getDate() + delta * 7);
      else next.setMonth(next.getMonth() + delta);
      return next;
    });
  };
  const getRangeBounds = () => {
    const start2 = new Date(anchorDate);
    start2.setHours(0, 0, 0, 0);
    const end2 = new Date(start2);
    if (viewMode === "day") {
      end2.setDate(end2.getDate() + 1);
    } else if (viewMode === "week") {
      const day = start2.getDay();
      start2.setDate(start2.getDate() - day);
      end2.setTime(start2.getTime());
      end2.setDate(end2.getDate() + 7);
    } else {
      start2.setDate(1);
      end2.setFullYear(start2.getFullYear(), start2.getMonth() + 1, 1);
    }
    return { start: start2, end: end2 };
  };
  const { start, end } = getRangeBounds();
  const filteredSchedules = schedules.filter((s) => {
    const t = new Date(s.startTime).getTime();
    return t >= start.getTime() && t < end.getTime();
  });
  const openReschedule = (item) => {
    setError("");
    setNotice("");
    setEditTarget(item);
    setStartTime(toInputDateTime(item.rescheduleRequestedAt || item.startTime));
    const diff = Math.max(
      15,
      Math.round((new Date(item.endTime).getTime() - new Date(item.startTime).getTime()) / 6e4)
    );
    setDurationMinutes(String(diff || 45));
    setRescheduleNote(item.rescheduleNote || "");
  };
  const handleSaveSchedule = async (e) => {
    e.preventDefault();
    if (!editTarget) return;
    setSaving(true);
    setError("");
    try {
      await apiRequest(`/consultants/schedules/${editTarget._id}`, {
        method: "PATCH",
        body: {
          startTime: new Date(startTime).toISOString(),
          durationMinutes: Number(durationMinutes),
          rescheduleNote,
          timezone: localTz.iana
        }
      });
      setEditTarget(null);
      setNotice(
        bi(
          "Consultation schedule updated without overlap.",
          "Jadwal konsultasi berhasil diperbarui tanpa bentrok."
        )
      );
      await loadSchedules();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to reschedule consultation.", "Gagal menjadwalkan ulang konsultasi.")
      );
    } finally {
      setSaving(false);
    }
  };
  const rangeLabel = viewMode === "day" ? formatDateID(start, localTz.iana) : viewMode === "week" ? `${formatDateID(start, localTz.iana)} – ${formatDateID(
    new Date(end.getTime() - 864e5),
    localTz.iana
  )}` : start.toLocaleDateString(language === "id" ? "id-ID" : "en-GB", {
    month: "long",
    year: "numeric",
    timeZone: localTz.iana
  });
  const viewModeLabels = {
    day: bi("Day", "Hari"),
    week: bi("Week", "Minggu"),
    month: bi("Month", "Bulan")
  };
  return <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            {bi("My Schedule", "Jadwal Saya")}
          </h2>
          <p className="text-sm text-slate-600">
            {bi(
    "Manage upcoming consultation sessions, review reschedule requests, and prevent time conflicts.",
    "Kelola sesi konsultasi mendatang, tinjau permintaan jadwal ulang, dan cegah bentrok waktu."
  )}{" "}
            {bi("Indonesian timezone:", "Zona waktu Indonesia:")}{" "}
            <span className="font-mono text-xs">
              {localTz.code} ({localTz.iana})
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
            {["day", "week", "month"].map((mode) => <button
    key={mode}
    type="button"
    onClick={() => setViewMode(mode)}
    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${viewMode === mode ? "bg-emerald-800 text-white" : "text-slate-600 hover:bg-slate-100"}`}
  >
                {viewModeLabels[mode]}
              </button>)}
          </div>
        </div>
      </div>

      {
    /* Period Navigator */
  }
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-4 w-4 text-emerald-700" />
          <span className="font-display text-sm font-bold text-slate-900">{rangeLabel}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
    type="button"
    onClick={() => shiftAnchor(-1)}
    aria-label={bi("Previous period", "Periode sebelumnya")}
    className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50"
  >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
    type="button"
    onClick={() => setAnchorDate(/* @__PURE__ */ new Date())}
    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
  >
            {bi("Today", "Hari Ini")}
          </button>
          <button
    type="button"
    onClick={() => shiftAnchor(1)}
    aria-label={bi("Next period", "Periode berikutnya")}
    className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50"
  >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {notice ? <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {notice}
        </div> : null}

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div> : null}

      {loading ? <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" /> : filteredSchedules.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <CalendarClock className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 text-base font-semibold text-slate-900">
            {bi(
    `No sessions scheduled in this ${viewMode}`,
    `Tidak ada sesi terjadwal pada ${viewModeLabels[viewMode].toLowerCase()} ini`
  )}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {bi(
    `Total scheduled sessions across all dates: ${formatNumberID(schedules.length, 0)}. Switch period or accept new requests.`,
    `Total sesi terjadwal di semua tanggal: ${formatNumberID(schedules.length, 0)}. Ubah periode atau terima permintaan baru.`
  )}
          </p>
        </div> : <div className="space-y-3">
          {filteredSchedules.map((slot) => <div
    key={slot._id}
    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5"
  >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-display text-base font-bold text-slate-900">
                    {getLocalizedDemoText(slot.title, language)}
                  </span>
                  <StatusText status={slot.status} />
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                  <span>
                    {bi("With", "Dengan")} {slot.requesterName}
                  </span>
                  <span>·</span>
                  <span>{tEnum("consultationCategory", slot.category)}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums text-emerald-800">
                    <Clock className="h-3.5 w-3.5" />
                    {formatDateTimeID(slot.startTime, localTz.iana)} –{" "}
                    {formatTimeID(slot.endTime, localTz.iana)}
                  </span>
                </div>
                {slot.status === "reschedule_requested" && slot.rescheduleRequestedAt ? <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                    {bi("Requester proposed new time:", "Pemohon mengusulkan waktu baru:")}{" "}
                    <span className="font-mono font-semibold">
                      {formatDateTimeID(slot.rescheduleRequestedAt, localTz.iana)}
                    </span>
                    {slot.rescheduleNote ? ` — "${slot.rescheduleNote}"` : ""}
                  </div> : null}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {slot.status !== "completed" && slot.status !== "cancelled" ? <>
                    <button
    type="button"
    onClick={() => openReschedule(slot)}
    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
  >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>{bi("Reschedule", "Jadwal Ulang")}</span>
                    </button>
                    <button
    type="button"
    onClick={() => navigate(`/consultant/active/${slot.consultationId}`)}
    className="rounded-lg bg-emerald-800 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900"
  >
                      {bi("Open Session", "Buka Sesi")}
                    </button>
                  </> : null}
              </div>
            </div>)}
        </div>}

      <Modal
    open={Boolean(editTarget)}
    onClose={() => setEditTarget(null)}
    title={bi("Reschedule Consultation Slot", "Jadwalkan Ulang Sesi Konsultasi")}
    subtitle={editTarget ? `${getLocalizedDemoText(editTarget.title, language)} — ${editTarget.requesterName}` : void 0}
  >
        <form onSubmit={handleSaveSchedule} className="space-y-4">
          {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              {error}
            </div> : null}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {bi("New Start Date & Time", "Tanggal & Jam Mulai Baru")} ({localTz.code})
            </label>
            <input
    type="datetime-local"
    required
    value={startTime}
    onChange={(e) => setStartTime(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 font-mono text-sm focus:border-emerald-700 focus:outline-none"
  />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {bi("Duration", "Durasi")}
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

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {bi("Note (Optional)", "Catatan (Opsional)")}
            </label>
            <input
    type="text"
    value={rescheduleNote}
    onChange={(e) => setRescheduleNote(e.target.value)}
    placeholder={bi(
      "e.g. Confirmed updated slot with farmer",
      "cth. Jadwal baru telah dikonfirmasi bersama petani"
    )}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
    type="button"
    onClick={() => setEditTarget(null)}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
  >
              {bi("Cancel", "Batal")}
            </button>
            <button
    type="submit"
    disabled={saving}
    className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
              {saving ? bi("Updating...", "Memperbarui...") : bi("Save Schedule", "Simpan Jadwal")}
            </button>
          </div>
        </form>
      </Modal>
    </div>;
}
export {
  ConsultantSchedulePage
};

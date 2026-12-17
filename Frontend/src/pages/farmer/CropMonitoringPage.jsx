import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { Plus, Trash2 } from "lucide-react";
import { Modal } from "../../components/Modal";
import { StatusText } from "../../components/StatusText";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import { getLocalizedDemoText } from "../../utils/demoContentLocalization";
import { formatDateID, formatNumberID } from "../../utils/formatters";
const CHART_MARGIN = { top: 5, right: 16, left: -16, bottom: 0 };
const AXIS_TICK = { fontSize: 12, fill: "#475569" };
function CropMonitoringPage() {
  const { user } = useAuth();
  const { bi, language, tStatus } = useLanguage();
  const [logs, setLogs] = useState([]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [cropId, setCropId] = useState("");
  const [growthStatus, setGrowthStatus] = useState("Vegetative");
  const [healthCondition, setHealthCondition] = useState("Healthy");
  const [leafColorIndex, setLeafColorIndex] = useState("82");
  const [pestPressure, setPestPressure] = useState("None");
  const [monitoringDate, setMonitoringDate] = useState((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
  const [observations, setObservations] = useState("");
  const [notes, setNotes] = useState("");
  const [recommendations, setRecommendations] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const userTz = user?.regionLocation?.provinceCode || user?.region;
  const translatePest = (pressure) => {
    const map = {
      None: { en: "None", id: "Tidak Ada" },
      Low: { en: "Low", id: "Rendah" },
      Moderate: { en: "Moderate", id: "Sedang" },
      High: { en: "High", id: "Tinggi" }
    };
    const match = map[pressure];
    return match ? bi(match.en, match.id) : pressure;
  };
  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [logsRes, cropsRes] = await Promise.all([
        apiRequest("/monitoring/crops"),
        apiRequest("/crops")
      ]);
      setLogs(logsRes.logs);
      setCrops(cropsRes.crops);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load crop monitoring records.", "Gagal memuat data monitoring tanaman.")
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void loadData();
  }, []);
  const openModal = () => {
    setCropId(crops[0]?._id || "");
    setGrowthStatus("Vegetative");
    setHealthCondition("Healthy");
    setLeafColorIndex("84");
    setPestPressure("None");
    setMonitoringDate((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
    setObservations("");
    setNotes("");
    setRecommendations("");
    setFormError("");
    setModalOpen(true);
  };
  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      await apiRequest("/monitoring/crops", {
        method: "POST",
        body: {
          cropId,
          growthStatus,
          healthCondition,
          leafColorIndex: Number(leafColorIndex),
          pestPressure,
          monitoringDate,
          observations,
          notes,
          recommendations
        }
      });
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : bi("Failed to save monitoring log.", "Gagal menyimpan catatan inspeksi.")
      );
    } finally {
      setSaving(false);
    }
  };
  const handleDelete = async (id) => {
    setDeletingId(id);
    setError("");
    try {
      await apiRequest(`/monitoring/crops/${id}`, { method: "DELETE" });
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Failed to delete monitoring record.", "Gagal menghapus catatan inspeksi.")
      );
    } finally {
      setDeletingId(null);
    }
  };
  const healthCounts = useMemo(
    () => [
      {
        name: tStatus("Healthy"),
        count: logs.filter((l) => l.healthCondition === "Healthy").length,
        color: "#15803d"
      },
      {
        name: tStatus("Attention"),
        count: logs.filter((l) => l.healthCondition === "Attention").length,
        color: "#d97706"
      },
      {
        name: tStatus("Critical"),
        count: logs.filter((l) => l.healthCondition === "Critical").length,
        color: "#dc2626"
      }
    ],
    [logs, tStatus]
  );
  const avgLeafIndex = logs.length > 0 ? Math.round(logs.reduce((s, l) => s + (l.leafColorIndex || 80), 0) / logs.length) : 0;
  return <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            {bi("Crop Health Monitoring", "Monitoring Kesehatan Tanaman")}
          </h2>
          <p className="text-sm text-slate-600">
            {bi(
    "Record field inspections, plant vitality conditions, pest pressure, and canopy notes.",
    "Catat inspeksi lapangan, kondisi vitalitas tanaman, tekanan hama, dan catatan kanopi."
  )}
          </p>
        </div>
        <button
    type="button"
    onClick={openModal}
    disabled={crops.length === 0}
    className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-50"
  >
          <Plus className="h-4 w-4" />
          <span>{bi("Log Inspection", "Catat Inspeksi")}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="grid grid-cols-2 gap-4 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-xs font-medium text-slate-500">
              {bi("Total Inspections", "Total Inspeksi")}
            </div>
            <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900">
              {formatNumberID(logs.length, 0)}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-xs font-medium text-slate-500">
              {bi("Avg. Leaf Vitality", "Rata-rata Vitalitas Daun")}
            </div>
            <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-emerald-800">
              {formatNumberID(avgLeafIndex, 0)}
              <span className="text-sm font-medium text-slate-400"> / 100</span>
            </div>
          </div>
          <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-xs font-medium text-slate-500">
              {bi("Condition Breakdown", "Rincian Kondisi")}
            </div>
            <div className="mt-2 flex items-center gap-6 font-mono text-sm font-semibold tabular-nums">
              <span className="text-emerald-700">
                {formatNumberID(healthCounts[0].count, 0)} {tStatus("Healthy")}
              </span>
              <span className="text-amber-700">
                {formatNumberID(healthCounts[1].count, 0)} {tStatus("Attention")}
              </span>
              <span className="text-red-700">
                {formatNumberID(healthCounts[2].count, 0)} {tStatus("Critical")}
              </span>
            </div>
          </div>
        </div>

        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7">
          <h3 className="mb-3 font-display text-sm font-semibold text-slate-900">
            {bi("Inspection Health Distribution", "Distribusi Kesehatan Inspeksi")}
          </h3>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height={176} minWidth={0}>
              <BarChart data={healthCounts} margin={CHART_MARGIN}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="name" tick={AXIS_TICK} />
                <YAxis allowDecimals={false} tick={AXIS_TICK} />
                <Tooltip />
                <Bar dataKey="count" name={bi("Inspections", "Inspeksi")} radius={[6, 6, 0, 0]}>
                  {healthCounts.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div> : null}

      {loading ? <div className="h-56 animate-pulse rounded-xl border border-slate-200 bg-white" /> : logs.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-900">
            {bi("No monitoring logs recorded", "Belum ada catatan monitoring")}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {bi(
    "Log your first field inspection to build crop health history and rule-based advice.",
    "Catat inspeksi lapangan pertama Anda untuk membangun riwayat kesehatan dan saran agronomi."
  )}
          </p>
        </div> : <div className="space-y-3">
          {logs.map((log) => {
    const cropObj = typeof log.cropId === "object" ? log.cropId : null;
    const farmObj = typeof log.farmId === "object" ? log.farmId : null;
    return <article key={log._id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {cropObj ? `${cropObj.name} (${cropObj.variety})` : bi("Crop Inspection", "Inspeksi Tanaman")}
                    </h3>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {farmObj?.name || bi("Plot", "Lahan")} · {tStatus(log.growthStatus)} ·{" "}
                      {bi("Pest Pressure", "Tekanan Hama")}: {translatePest(log.pestPressure)} ·{" "}
                      <span className="font-mono tabular-nums">
                        {bi("Leaf Index", "Indeks Daun")} {formatNumberID(log.leafColorIndex, 0)}
                        /100 · {formatDateID(log.monitoringDate, userTz)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusText status={log.healthCondition} />
                    <button
      type="button"
      disabled={deletingId === log._id}
      onClick={() => setDeleteTarget(log)}
      aria-label={bi("Delete inspection log", "Hapus catatan inspeksi")}
      className="rounded-md p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50"
    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-sm text-slate-700">
                  {getLocalizedDemoText(log.observations, language)}
                </p>
                {log.notes || log.recommendations ? <div className="mt-3 grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 text-xs text-slate-600 sm:grid-cols-2">
                    {log.notes ? <div>
                        <span className="font-semibold text-slate-800">
                          {bi("Field Notes:", "Catatan Lapangan:")}{" "}
                        </span>
                        {getLocalizedDemoText(log.notes, language)}
                      </div> : null}
                    {log.recommendations ? <div>
                        <span className="font-semibold text-emerald-800">
                          {bi("Action Note:", "Tindakan:")}{" "}
                        </span>
                        {getLocalizedDemoText(log.recommendations, language)}
                      </div> : null}
                  </div> : null}
              </article>;
  })}
        </div>}

      <Modal
    open={modalOpen}
    onClose={() => setModalOpen(false)}
    title={bi("Log Crop Health Inspection", "Catat Inspeksi Kesehatan Tanaman")}
    subtitle={bi(
      "Recording an observation updates the crop's current health status and refreshes recommendations.",
      "Mencatat pengamatan akan memperbarui status kesehatan tanaman dan rekomendasi agronomi."
    )}
  >
        <form onSubmit={handleCreate} className="space-y-4">
          {formError ? <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {formError}
            </div> : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Crop", "Tanaman")}
              </label>
              <select
    required
    value={cropId}
    onChange={(e) => setCropId(e.target.value)}
    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  >
                {crops.map((c) => <option key={c._id} value={c._id}>
                    {c.name} ({c.variety})
                  </option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Monitoring Date", "Tanggal Inspeksi")}
              </label>
              <input
    type="date"
    required
    value={monitoringDate}
    onChange={(e) => setMonitoringDate(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Growth Status", "Fase Tumbuh")}
              </label>
              <select
    value={growthStatus}
    onChange={(e) => setGrowthStatus(e.target.value)}
    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  >
                <option value="Seedling">{tStatus("Seedling")}</option>
                <option value="Vegetative">{tStatus("Vegetative")}</option>
                <option value="Flowering">{tStatus("Flowering")}</option>
                <option value="Maturing">{tStatus("Maturing")}</option>
                <option value="Harvested">{tStatus("Harvested")}</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Condition", "Kondisi")}
              </label>
              <select
    value={healthCondition}
    onChange={(e) => setHealthCondition(e.target.value)}
    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  >
                <option value="Healthy">{tStatus("Healthy")}</option>
                <option value="Attention">{tStatus("Attention")}</option>
                <option value="Critical">{tStatus("Critical")}</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Pest Pressure", "Tekanan Hama")}
              </label>
              <select
    value={pestPressure}
    onChange={(e) => setPestPressure(e.target.value)}
    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  >
                <option value="None">{translatePest("None")}</option>
                <option value="Low">{translatePest("Low")}</option>
                <option value="Moderate">{translatePest("Moderate")}</option>
                <option value="High">{translatePest("High")}</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Leaf Index (1-100)", "Indeks Daun (1-100)")}
              </label>
              <input
    type="number"
    min="1"
    max="100"
    value={leafColorIndex}
    onChange={(e) => setLeafColorIndex(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-emerald-700 focus:outline-none"
  />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {bi("Growth Observations", "Hasil Pengamatan")}
            </label>
            <textarea
    rows={2}
    required
    value={observations}
    onChange={(e) => setObservations(e.target.value)}
    placeholder={bi(
      "Canopy density, leaf vigor, flower count, or stress indicators...",
      "Kepadatan kanopi, kesegaran daun, jumlah bunga, atau tanda stres..."
    )}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Field Notes", "Catatan Lapangan")}
              </label>
              <input
    type="text"
    value={notes}
    onChange={(e) => setNotes(e.target.value)}
    placeholder={bi("Additional context", "Konteks tambahan")}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Immediate Action Note", "Catatan Tindakan Segera")}
              </label>
              <input
    type="text"
    value={recommendations}
    onChange={(e) => setRecommendations(e.target.value)}
    placeholder={bi("Planned follow-up", "Rencana tindak lanjut")}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
    type="button"
    onClick={() => setModalOpen(false)}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
  >
              {bi("Cancel", "Batal")}
            </button>
            <button
    type="submit"
    disabled={saving}
    className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
              {saving ? bi("Saving...", "Menyimpan...") : bi("Save Inspection", "Simpan Inspeksi")}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
    open={Boolean(deleteTarget)}
    onClose={() => setDeleteTarget(null)}
    title={bi("Delete Inspection Log", "Hapus Catatan Inspeksi")}
  >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            {bi(
    "Are you sure you want to remove this crop inspection record?",
    "Apakah Anda yakin ingin menghapus catatan inspeksi tanaman ini?"
  )}
          </p>
          <div className="flex justify-end gap-3">
            <button
    type="button"
    onClick={() => setDeleteTarget(null)}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
  >
              {bi("Cancel", "Batal")}
            </button>
            <button
    type="button"
    disabled={Boolean(deletingId)}
    onClick={() => deleteTarget && void handleDelete(deleteTarget._id)}
    className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60"
  >
              {deletingId ? bi("Deleting...", "Menghapus...") : bi("Delete Log", "Hapus Catatan")}
            </button>
          </div>
        </div>
      </Modal>
    </div>;
}
export {
  CropMonitoringPage
};

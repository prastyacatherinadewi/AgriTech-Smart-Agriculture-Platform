import { useEffect, useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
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
import {
  formatDateID,
  formatNumberID,
  formatPercent,
  formatShortDateID,
  formatTempC
} from "../../utils/formatters";
const CHART_MARGIN = { top: 8, right: 20, left: -12, bottom: 0 };
const AXIS_TICK = { fontSize: 12, fill: "#475569" };
function SoilMonitoringPage() {
  const { user } = useAuth();
  const { bi, language, tStatus } = useLanguage();
  const [logs, setLogs] = useState([]);
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [farmId, setFarmId] = useState("");
  const [soilPh, setSoilPh] = useState("6.5");
  const [soilMoisture, setSoilMoisture] = useState("44");
  const [soilTemperature, setSoilTemperature] = useState("24.5");
  const [fertilityCondition, setFertilityCondition] = useState("Optimal");
  const [nitrogenPpm, setNitrogenPpm] = useState("48");
  const [phosphorusPpm, setPhosphorusPpm] = useState("34");
  const [potassiumPpm, setPotassiumPpm] = useState("175");
  const [monitoringDate, setMonitoringDate] = useState((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
  const [notes, setNotes] = useState("");
  const userTz = user?.regionLocation?.provinceCode || user?.region;
  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [logsRes, farmsRes] = await Promise.all([
        apiRequest("/monitoring/soil"),
        apiRequest("/farms")
      ]);
      setLogs(logsRes.logs);
      setFarms(farmsRes.farms);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load soil monitoring data.", "Gagal memuat data monitoring tanah.")
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void loadData();
  }, []);
  const openModal = () => {
    setFarmId(farms[0]?._id || "");
    setSoilPh("6.5");
    setSoilMoisture("44");
    setSoilTemperature("24.5");
    setFertilityCondition("Optimal");
    setNitrogenPpm("48");
    setPhosphorusPpm("34");
    setPotassiumPpm("175");
    setMonitoringDate((/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
    setNotes("");
    setFormError("");
    setModalOpen(true);
  };
  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      await apiRequest("/monitoring/soil", {
        method: "POST",
        body: {
          farmId,
          soilPh: Number(soilPh),
          soilMoisture: Number(soilMoisture),
          soilTemperature: Number(soilTemperature),
          fertilityCondition,
          nitrogenPpm: Number(nitrogenPpm),
          phosphorusPpm: Number(phosphorusPpm),
          potassiumPpm: Number(potassiumPpm),
          monitoringDate,
          notes
        }
      });
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : bi("Failed to save soil record.", "Gagal menyimpan catatan tanah.")
      );
    } finally {
      setSaving(false);
    }
  };
  const handleDeleteConfirmed = async () => {
    if (!deleteTarget) return;
    setDeletingId(deleteTarget._id);
    setDeleteError("");
    try {
      await apiRequest(`/monitoring/soil/${deleteTarget._id}`, { method: "DELETE" });
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : bi("Failed to delete soil log.", "Gagal menghapus catatan tanah.")
      );
    } finally {
      setDeletingId(null);
    }
  };
  const chartData = useMemo(
    () => [...logs].reverse().map((l) => ({
      date: formatShortDateID(l.monitoringDate, userTz),
      soilPh: l.soilPh,
      moisture: l.soilMoisture,
      temp: l.soilTemperature
    })),
    [logs, userTz]
  );
  const latest = logs[0];
  return <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            {bi("Soil Health Monitoring", "Monitoring Kesehatan Tanah")}
          </h2>
          <p className="text-sm text-slate-600">
            {bi(
    "Track soil pH, volumetric moisture, root-zone temperature, and NPK fertility readings.",
    "Pantau pH tanah, kelembapan volumetrik, suhu zona akar, dan kesuburan NPK."
  )}
          </p>
        </div>
        <button
    type="button"
    onClick={openModal}
    disabled={farms.length === 0}
    className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-50"
  >
          <Plus className="h-4 w-4" />
          <span>{bi("Record Soil Test", "Catat Uji Tanah")}</span>
        </button>
      </div>

      {latest ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-xs font-medium text-slate-500">
              {bi("Latest Soil pH", "pH Tanah Terbaru")}
            </div>
            <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900">
              {formatNumberID(latest.soilPh, 2)}
            </div>
            <div className="mt-1.5 text-xs text-slate-500">
              {latest.soilPh >= 6 && latest.soilPh <= 7.2 ? bi("Balanced neutral range (6,0–7,2)", "Rentang netral seimbang (6,0–7,2)") : latest.soilPh < 6 ? bi(
    "Slightly acidic — review lime guidance",
    "Agak asam — tinjau panduan pengapuran"
  ) : bi(
    "Alkaline leaning — monitor micronutrients",
    "Cenderung basa — pantau mikronutrien"
  )}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-xs font-medium text-slate-500">
              {bi("Latest Soil Moisture", "Kelembapan Tanah Terbaru")}
            </div>
            <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900">
              {formatPercent(latest.soilMoisture)}
            </div>
            <div className="mt-1.5 text-xs text-slate-500">
              {latest.soilMoisture < 32 ? bi("Low moisture — irrigation advised", "Kelembapan rendah — disarankan irigasi") : latest.soilMoisture > 75 ? bi(
    "High saturation — check drainage",
    "Kejenuhan tinggi — periksa drainase"
  ) : bi("Adequate root-zone hydration", "Hidrasi zona akar memadai")}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-xs font-medium text-slate-500">
              {bi("Latest Soil Temperature", "Suhu Tanah Terbaru")}
            </div>
            <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900">
              {formatTempC(latest.soilTemperature)}
            </div>
            <div className="mt-1.5 text-xs text-slate-500">
              {typeof latest.farmId === "object" ? latest.farmId.name : bi("Selected Plot", "Lahan Terpilih")}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-xs font-medium text-slate-500">
              {bi("Fertility Status", "Status Kesuburan")}
            </div>
            <div className="mt-3">
              <StatusText status={latest.fertilityCondition} />
            </div>
            <div className="mt-2 font-mono text-xs tabular-nums text-slate-600">
              N {formatNumberID(latest.nitrogenPpm, 0)} · P {formatNumberID(latest.phosphorusPpm, 0)}{" "}
              · K {formatNumberID(latest.potassiumPpm, 0)} ppm
            </div>
          </div>
        </div> : null}

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h3 className="mb-4 font-display text-base font-semibold text-slate-900">
          {bi("Soil Moisture, Temperature & pH History", "Riwayat Kelembapan, Suhu & pH Tanah")}
        </h3>
        <div className="h-64 w-full">
          {chartData.length === 0 ? <div className="flex h-full items-center justify-center text-sm text-slate-500">
              {bi(
    "Record soil tests to plot multi-date soil telemetry.",
    "Catat uji tanah untuk menampilkan grafik telemetri tanah."
  )}
            </div> : <ResponsiveContainer width="100%" height={256} minWidth={0}>
              <LineChart data={chartData} margin={CHART_MARGIN}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="date" tick={AXIS_TICK} />
                <YAxis tick={AXIS_TICK} />
                <Tooltip />
                <Legend />
                <Line
    type="monotone"
    dataKey="moisture"
    name={bi("Moisture (%)", "Kelembapan (%)")}
    stroke="#15803d"
    strokeWidth={2}
  />
                <Line
    type="monotone"
    dataKey="temp"
    name={bi("Temperature (°C)", "Suhu (°C)")}
    stroke="#0284c7"
    strokeWidth={2}
  />
                <Line
    type="monotone"
    dataKey="soilPh"
    name={bi("Soil pH", "pH Tanah")}
    stroke="#d97706"
    strokeWidth={2}
  />
              </LineChart>
            </ResponsiveContainer>}
        </div>
      </section>

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div> : null}

      {loading ? <div className="h-52 animate-pulse rounded-xl border border-slate-200 bg-white" /> : <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">{bi("Date", "Tanggal")}</th>
                  <th className="px-4 py-3">{bi("Farm Plot", "Lahan")}</th>
                  <th className="px-4 py-3 text-right">pH</th>
                  <th className="px-4 py-3 text-right">{bi("Moisture", "Kelembapan")}</th>
                  <th className="px-4 py-3 text-right">{bi("Temp", "Suhu")}</th>
                  <th className="px-4 py-3">{bi("Fertility", "Kesuburan")}</th>
                  <th className="px-4 py-3">{bi("Notes", "Catatan")}</th>
                  <th className="px-4 py-3 text-right">{bi("Action", "Aksi")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => <tr key={log._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-600">
                      {formatDateID(log.monitoringDate, userTz)}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {typeof log.farmId === "object" ? log.farmId.name : bi("Farm", "Lahan")}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-800">
                      {formatNumberID(log.soilPh, 2)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-800">
                      {formatPercent(log.soilMoisture)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-800">
                      {formatTempC(log.soilTemperature)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusText status={log.fertilityCondition} />
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 text-slate-600">
                      {log.notes ? getLocalizedDemoText(log.notes, language) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
    type="button"
    disabled={deletingId === log._id}
    onClick={() => {
      setDeleteError("");
      setDeleteTarget(log);
    }}
    aria-label={bi("Delete soil record", "Hapus catatan tanah")}
    className="rounded-md p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50"
  >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div>
        </div>}

      <Modal
    open={modalOpen}
    onClose={() => setModalOpen(false)}
    title={bi("Record Soil Health Measurement", "Catat Pengukuran Kesehatan Tanah")}
    subtitle={bi(
      "Soil readings automatically trigger rule-based watering or amendment advice when thresholds are crossed.",
      "Pembacaan tanah secara otomatis menghasilkan saran penyiraman atau pemupukan saat melewati ambang batas."
    )}
  >
        <form onSubmit={handleSave} className="space-y-4">
          {formError ? <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {formError}
            </div> : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Farm Plot", "Lahan Pertanian")}
              </label>
              <select
    required
    value={farmId}
    onChange={(e) => setFarmId(e.target.value)}
    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  >
                {farms.map((f) => <option key={f._id} value={f._id}>
                    {f.name}
                  </option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Monitoring Date", "Tanggal Pengukuran")}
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

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Soil pH", "pH Tanah")}
              </label>
              <input
    type="number"
    step="0.1"
    min="0"
    max="14"
    required
    value={soilPh}
    onChange={(e) => setSoilPh(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-emerald-700 focus:outline-none"
  />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Moisture (%)", "Kelembapan (%)")}
              </label>
              <input
    type="number"
    step="0.5"
    min="0"
    max="100"
    required
    value={soilMoisture}
    onChange={(e) => setSoilMoisture(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-emerald-700 focus:outline-none"
  />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Temp (°C)", "Suhu (°C)")}
              </label>
              <input
    type="number"
    step="0.1"
    min="-20"
    max="65"
    required
    value={soilTemperature}
    onChange={(e) => setSoilTemperature(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-emerald-700 focus:outline-none"
  />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Fertility", "Kesuburan")}
              </label>
              <select
    value={fertilityCondition}
    onChange={(e) => setFertilityCondition(
      e.target.value
    )}
    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  >
                <option value="Optimal">{tStatus("Optimal")}</option>
                <option value="Moderate">{tStatus("Moderate")}</option>
                <option value="Low">{tStatus("Low")}</option>
                <option value="Depleted">{tStatus("Depleted")}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                {bi("Nitrogen (ppm)", "Nitrogen (ppm)")}
              </label>
              <input
    type="number"
    min="0"
    value={nitrogenPpm}
    onChange={(e) => setNitrogenPpm(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-emerald-700 focus:outline-none"
  />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                {bi("Phosphorus (ppm)", "Fosfor (ppm)")}
              </label>
              <input
    type="number"
    min="0"
    value={phosphorusPpm}
    onChange={(e) => setPhosphorusPpm(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-emerald-700 focus:outline-none"
  />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600">
                {bi("Potassium (ppm)", "Kalium (ppm)")}
              </label>
              <input
    type="number"
    min="0"
    value={potassiumPpm}
    onChange={(e) => setPotassiumPpm(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-emerald-700 focus:outline-none"
  />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {bi("Notes", "Catatan")}
            </label>
            <textarea
    rows={2}
    value={notes}
    onChange={(e) => setNotes(e.target.value)}
    placeholder={bi(
      "Probe depth, irrigation timing, or soil sample observations...",
      "Kedalaman sensor, waktu irigasi, atau pengamatan sampel tanah..."
    )}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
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
              {saving ? bi("Saving...", "Menyimpan...") : bi("Save Soil Record", "Simpan Catatan Tanah")}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
    open={Boolean(deleteTarget)}
    onClose={() => {
      setDeleteError("");
      setDeleteTarget(null);
    }}
    title={bi("Delete Soil Record", "Hapus Catatan Tanah")}
    subtitle={deleteTarget ? `${typeof deleteTarget.farmId === "object" ? deleteTarget.farmId.name : bi("Farm", "Lahan")} · ${formatDateID(deleteTarget.monitoringDate, userTz)}` : ""}
  >
        <div className="space-y-4">
          {deleteError ? <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {deleteError}
            </div> : null}
          <p className="text-sm text-slate-600">
            {bi(
    "Are you sure you want to delete this soil measurement log? This action cannot be undone.",
    "Apakah Anda yakin ingin menghapus catatan pengukuran tanah ini? Tindakan ini tidak dapat dibatalkan."
  )}
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <button
    type="button"
    disabled={Boolean(deletingId)}
    onClick={() => {
      setDeleteError("");
      setDeleteTarget(null);
    }}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
  >
              {bi("Cancel", "Batal")}
            </button>
            <button
    type="button"
    disabled={Boolean(deletingId)}
    onClick={() => void handleDeleteConfirmed()}
    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
  >
              {deletingId ? bi("Deleting...", "Menghapus...") : bi("Delete", "Hapus")}
            </button>
          </div>
        </div>
      </Modal>
    </div>;
}
export {
  SoilMonitoringPage
};

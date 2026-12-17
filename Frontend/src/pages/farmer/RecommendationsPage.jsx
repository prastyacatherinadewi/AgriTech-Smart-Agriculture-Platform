import { useEffect, useState } from "react";
import {
  Check,
  Droplets,
  FlaskConical,
  Info,
  RefreshCw,
  RotateCcw,
  Stethoscope,
  Trash2
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Modal } from "../../components/Modal";
import { StatusText } from "../../components/StatusText";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import {
  getLocalizedRecommendationGuidance,
  getLocalizedRecommendationRule,
  getLocalizedRecommendationTitle
} from "../../utils/demoContentLocalization";
import {
  formatAreaHa,
  formatDateID,
  formatNumberID,
  formatPercent
} from "../../utils/formatters";
const CATEGORIES = [
  "All",
  "Watering",
  "Fertilizer",
  "Soil Improvement",
  "Crop Maintenance"
];
function RecommendationsPage() {
  const { user } = useAuth();
  const { bi, language, tEnum, tStatus } = useLanguage();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("rules");
  const [items, setItems] = useState([]);
  const [farms, setFarms] = useState([]);
  const [crops, setCrops] = useState([]);
  const [soilLogs, setSoilLogs] = useState([]);
  const [disclaimer, setDisclaimer] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [error, setError] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const userTz = user?.regionLocation?.provinceCode || user?.region;
  const loadRecommendations = async () => {
    setLoading(true);
    setError("");
    try {
      const [recRes, farmsRes, cropsRes, soilRes] = await Promise.all([
        apiRequest("/recommendations"),
        apiRequest("/farms"),
        apiRequest("/crops"),
        apiRequest("/monitoring/soil")
      ]);
      setItems(recRes.recommendations);
      setDisclaimer(recRes.disclaimer);
      setFarms(farmsRes.farms);
      setCrops(cropsRes.crops);
      setSoilLogs(soilRes.logs);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load recommendations.", "Gagal memuat rekomendasi.")
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void loadRecommendations();
  }, []);
  const handleRefreshRules = async () => {
    setRefreshing(true);
    setError("");
    try {
      const res = await apiRequest(
        "/recommendations/refresh",
        { method: "POST" }
      );
      setItems(res.recommendations);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to evaluate recommendation rules.", "Gagal mengevaluasi aturan rekomendasi.")
      );
    } finally {
      setRefreshing(false);
    }
  };
  const handleToggleAck = async (item) => {
    setUpdatingId(item._id);
    setError("");
    try {
      await apiRequest(`/recommendations/${item._id}`, {
        method: "PATCH",
        body: { isAcknowledged: !item.isAcknowledged }
      });
      await loadRecommendations();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Failed to update status.", "Gagal memperbarui status.")
      );
    } finally {
      setUpdatingId(null);
    }
  };
  const handleDismissConfirmed = async () => {
    if (!deleteTarget) return;
    setDeletingId(deleteTarget._id);
    setDeleteError("");
    try {
      await apiRequest(`/recommendations/${deleteTarget._id}`, { method: "DELETE" });
      setDeleteTarget(null);
      await loadRecommendations();
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : bi("Failed to dismiss recommendation.", "Gagal menghapus rekomendasi.")
      );
    } finally {
      setDeletingId(null);
    }
  };
  const filtered = items.filter(
    (item) => categoryFilter === "All" || item.category === categoryFilter
  );
  const latestSoilByFarm = /* @__PURE__ */ new Map();
  for (const log of soilLogs) {
    const fId = typeof log.farmId === "object" ? log.farmId._id : log.farmId;
    if (!latestSoilByFarm.has(fId)) {
      latestSoilByFarm.set(fId, log);
    }
  }
  return <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            {bi(
    "Crop Recommendations, Fertilizer & Irrigation Planning",
    "Rekomendasi Tanaman, Pemupukan & Perencanaan Irigasi"
  )}
          </h2>
          <p className="text-sm text-slate-600">
            {bi(
    "Rule-based agronomic alerts, NPK nutrient plans, and plot irrigation schedules derived from your field logs.",
    "Peringatan agronomi berbasis aturan, rencana nutrisi NPK, dan jadwal irigasi lahan dari catatan lapangan Anda."
  )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
    type="button"
    onClick={() => navigate("/farmer/consultations")}
    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-emerald-700 hover:text-emerald-800"
  >
            <Stethoscope className="h-4 w-4 text-emerald-700" />
            <span>{bi("Ask Verified Consultant", "Tanya Konsultan Terverifikasi")}</span>
          </button>
          <button
    type="button"
    onClick={() => void handleRefreshRules()}
    disabled={refreshing}
    className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
            <span>
              {refreshing ? bi("Evaluating Rules...", "Mengevaluasi Aturan...") : bi("Evaluate Latest Data", "Evaluasi Data Terbaru")}
            </span>
          </button>
        </div>
      </div>

      {
    /* Explicit non-scientific disclaimer */
  }
      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
        <p>
          {language === "en" && disclaimer ? disclaimer : bi(
    "Recommendations are generated via simple rule-based thresholds from your logged farm, crop, and soil measurements and are not scientifically validated agronomic prescriptions.",
    "Rekomendasi dihasilkan melalui ambang batas berbasis aturan dari catatan lahan, tanaman, dan pengukuran tanah Anda serta bukan resep agronomi yang tervalidasi secara ilmiah."
  )}
        </p>
      </div>

      {
    /* Mode Tabs */
  }
      <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-2">
        <button
    type="button"
    onClick={() => setActiveTab("rules")}
    className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${activeTab === "rules" ? "bg-emerald-800 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
  >
          {bi("Expert Advice & Alerts", "Saran & Peringatan Agronomi")} (
          {formatNumberID(items.length, 0)})
        </button>
        <button
    type="button"
    onClick={() => setActiveTab("fertilizer")}
    className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${activeTab === "fertilizer" ? "bg-emerald-800 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
  >
          <FlaskConical className="h-3.5 w-3.5" />
          <span>{bi("Fertilizer Recommendations", "Rekomendasi Pupuk")}</span>
        </button>
        <button
    type="button"
    onClick={() => setActiveTab("irrigation")}
    className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${activeTab === "irrigation" ? "bg-emerald-800 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
  >
          <Droplets className="h-3.5 w-3.5" />
          <span>{bi("Irrigation Planning", "Perencanaan Irigasi")}</span>
        </button>
      </div>

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div> : null}

      {activeTab === "rules" ? <>
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
              {CATEGORIES.map((cat) => <button
    key={cat}
    type="button"
    onClick={() => setCategoryFilter(cat)}
    className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${categoryFilter === cat ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
  >
                  {cat === "All" ? bi("All", "Semua") : tEnum("recommendationCategory", cat)}
                </button>)}
            </div>
            <span className="px-2 text-xs font-medium tabular-nums text-slate-500">
              {formatNumberID(filtered.filter((i) => !i.isAcknowledged).length, 0)}{" "}
              {bi("open", "aktif")} · {formatNumberID(filtered.length, 0)} {bi("total", "total")}
            </span>
          </div>

          {loading ? <div className="space-y-3">
              {[1, 2, 3].map((n) => <div key={n} className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white" />)}
            </div> : filtered.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <p className="text-base font-semibold text-slate-900">
                {bi("No recommendations in this category", "Tidak ada rekomendasi pada kategori ini")}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {bi(
    "Log crop or soil monitoring data and click Evaluate Latest Data to generate rule-based suggestions.",
    "Catat data monitoring tanaman atau tanah lalu klik Evaluasi Data Terbaru untuk menghasilkan saran."
  )}
              </p>
            </div> : <div className="space-y-4">
              {filtered.map((rec) => <article
    key={rec._id}
    className={`rounded-xl border p-5 transition-colors ${rec.isAcknowledged ? "border-slate-200 bg-slate-50/70 opacity-80" : "border-slate-200 bg-white"}`}
  >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-medium text-slate-500">
                        {tEnum("recommendationCategory", rec.category)}
                        {rec.farmId ? ` · ${rec.farmId.name}` : ""}
                        {rec.cropId ? ` · ${rec.cropId.name}` : ""} ·{" "}
                        <span className="font-mono tabular-nums">
                          {formatDateID(rec.generatedAt, userTz)}
                        </span>
                      </div>
                      <h3 className="mt-1 font-display text-base font-bold text-slate-900">
                        {getLocalizedRecommendationTitle(rec, language)}
                      </h3>
                    </div>
                    <StatusText status={rec.priority} />
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                    {getLocalizedRecommendationGuidance(rec, language)}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                    <span className="font-mono text-xs text-slate-500">
                      {getLocalizedRecommendationRule(rec, language)}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
    type="button"
    disabled={updatingId === rec._id || deletingId === rec._id}
    onClick={() => void handleToggleAck(rec)}
    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-700 hover:text-emerald-800 disabled:opacity-60"
  >
                        {rec.isAcknowledged ? <>
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>
                              {updatingId === rec._id ? bi("Updating...", "Memperbarui...") : bi("Reopen", "Buka Kembali")}
                            </span>
                          </> : <>
                            <Check className="h-3.5 w-3.5 text-emerald-700" />
                            <span>
                              {updatingId === rec._id ? bi("Updating...", "Memperbarui...") : bi("Mark Done", "Tandai Selesai")}
                            </span>
                          </>}
                      </button>
                      <button
    type="button"
    disabled={updatingId === rec._id || deletingId === rec._id}
    onClick={() => {
      setDeleteError("");
      setDeleteTarget(rec);
    }}
    aria-label={bi("Dismiss recommendation", "Hapus rekomendasi")}
    className="rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50"
  >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>)}
            </div>}
        </> : activeTab === "fertilizer" ? <div className="space-y-4">
          {farms.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              {bi(
    "Add farm plots and record soil tests to view tailored nutrient recommendations.",
    "Tambahkan lahan dan catat uji tanah untuk melihat rekomendasi nutrisi yang sesuai."
  )}
            </div> : <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {farms.map((farm) => {
    const soil = latestSoilByFarm.get(farm._id);
    const farmCrops = crops.filter(
      (c) => (typeof c.farmId === "object" ? c.farmId._id : c.farmId) === farm._id && c.growthStatus !== "Harvested"
    );
    const lowN = soil ? soil.nitrogenPpm < 40 : false;
    const lowP = soil ? soil.phosphorusPpm < 30 : false;
    const lowK = soil ? soil.potassiumPpm < 150 : false;
    const acidic = soil ? soil.soilPh < 5.8 : false;
    const suggestion = !soil ? bi(
      "No soil chemistry recorded yet. Log an NPK test in Soil Monitoring to generate nutrient targets.",
      "Belum ada data kimia tanah. Catat uji NPK di Monitoring Tanah untuk membuat target nutrisi."
    ) : [
      lowN ? bi(
        `Nitrogen is low (${formatNumberID(soil.nitrogenPpm, 0)} ppm): apply composted manure or split urea top-dress.`,
        `Nitrogen rendah (${formatNumberID(soil.nitrogenPpm, 0)} ppm): aplikasikan pupuk kandang terkompos atau pemupukan susulan urea bertahap.`
      ) : bi("Nitrogen level is adequate.", "Kadar nitrogen memadai."),
      lowP ? bi(
        `Phosphorus is low (${formatNumberID(soil.phosphorusPpm, 0)} ppm): incorporate rock phosphate or SP-36 before flowering.`,
        `Fosfor rendah (${formatNumberID(soil.phosphorusPpm, 0)} ppm): berikan fosfat alam atau pupuk fosfor sebelum fase pembungaan.`
      ) : null,
      lowK ? bi(
        `Potassium is low (${formatNumberID(soil.potassiumPpm, 0)} ppm): supplement KCl or sulfate of potash for grain & fruit fill.`,
        `Kalium rendah (${formatNumberID(soil.potassiumPpm, 0)} ppm): tambahkan KCl atau kalium sulfat untuk pengisian bulir dan buah.`
      ) : null,
      acidic ? bi(
        `Soil pH is ${formatNumberID(soil.soilPh, 2)}: apply agricultural dolomite lime to raise pH toward 6,2–6,8 before fertilizer uptake.`,
        `pH tanah ${formatNumberID(soil.soilPh, 2)}: aplikasikan kapur dolomit pertanian untuk menaikkan pH ke kisaran 6,2–6,8.`
      ) : null
    ].filter(Boolean).join(" ");
    return <article key={farm._id} className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-900">
                          {farm.name}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {tEnum("soil", farm.soilType)} · {formatAreaHa(farm.areaHectares)} ·{" "}
                          {formatNumberID(farmCrops.length, 0)} {bi("active crops", "tanaman aktif")}
                        </p>
                      </div>
                      <StatusText status={soil ? soil.fertilityCondition : "Attention"} />
                    </div>

                    {soil ? <div className="mt-4 grid grid-cols-4 gap-2 rounded-lg bg-slate-50 p-3 font-mono text-xs tabular-nums">
                        <div>
                          <div className="text-slate-500">pH</div>
                          <div className="font-bold text-slate-900">
                            {formatNumberID(soil.soilPh, 2)}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-500">N (ppm)</div>
                          <div className="font-bold text-slate-900">
                            {formatNumberID(soil.nitrogenPpm, 0)}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-500">P (ppm)</div>
                          <div className="font-bold text-slate-900">
                            {formatNumberID(soil.phosphorusPpm, 0)}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-500">K (ppm)</div>
                          <div className="font-bold text-slate-900">
                            {formatNumberID(soil.potassiumPpm, 0)}
                          </div>
                        </div>
                      </div> : null}

                    <p className="mt-4 text-sm leading-relaxed text-slate-700">{suggestion}</p>
                  </article>;
  })}
            </div>}
        </div> : <div className="space-y-4">
          {farms.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              {bi(
    "Add farm plots to generate plot-by-plot irrigation scheduling guidance.",
    "Tambahkan lahan untuk menghasilkan panduan jadwal irigasi per petak."
  )}
            </div> : <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <tr>
                      <th className="px-4 py-3">{bi("Farm Plot", "Lahan Pertanian")}</th>
                      <th className="px-4 py-3">{bi("Method & Soil", "Metode & Tanah")}</th>
                      <th className="px-4 py-3 text-right">
                        {bi("Last Moisture", "Kelembapan Terakhir")}
                      </th>
                      <th className="px-4 py-3">
                        {bi("Recommended Schedule", "Jadwal Disarankan")}
                      </th>
                      <th className="px-4 py-3">{bi("Priority", "Prioritas")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {farms.map((farm) => {
    const soil = latestSoilByFarm.get(farm._id);
    const moisture = soil?.soilMoisture;
    const irrLabel = tEnum("irrigation", farm.irrigationMethod);
    const soilLabel = tEnum("soil", farm.soilType);
    let schedule = bi(
      "Run baseline inspection and record soil moisture.",
      "Lakukan inspeksi awal dan catat kelembapan tanah."
    );
    let priority = "Medium";
    if (typeof moisture === "number") {
      if (moisture < 32) {
        schedule = bi(
          `Immediate ${irrLabel} irrigation (early morning 05.30–08.00, ~18–25 mm equivalent).`,
          `Segera lakukan irigasi ${irrLabel} (pagi hari 05.30–08.00, setara ~18–25 mm).`
        );
        priority = "High";
      } else if (moisture > 72) {
        schedule = bi(
          `Hold irrigation for 48–72 hours to allow ${soilLabel} root zone aeration.`,
          `Tunda irigasi selama 48–72 jam agar aerasi akar pada tanah ${soilLabel} optimal.`
        );
        priority = "Low";
      } else {
        schedule = bi(
          `Maintain standard ${irrLabel} cadence every 3–4 days based on evapotranspiration.`,
          `Pertahankan jadwal irigasi ${irrLabel} setiap 3–4 hari sesuai evapotranspirasi.`
        );
        priority = "Low";
      }
    }
    return <tr key={farm._id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3">
                            <div className="font-semibold text-slate-900">{farm.name}</div>
                            <div className="text-xs text-slate-500">{farm.location.region}</div>
                          </td>
                          <td className="px-4 py-3 text-slate-700">
                            {irrLabel} · {soilLabel} ({formatAreaHa(farm.areaHectares)})
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-slate-900">
                            {typeof moisture === "number" ? formatPercent(moisture) : bi("No reading", "Belum ada data")}
                          </td>
                          <td className="max-w-md px-4 py-3 text-slate-700">{schedule}</td>
                          <td className="px-4 py-3">
                            <StatusText status={priority} />
                          </td>
                        </tr>;
  })}
                  </tbody>
                </table>
              </div>
            </div>}
        </div>}

      <Modal
    open={Boolean(deleteTarget)}
    onClose={() => {
      setDeleteError("");
      setDeleteTarget(null);
    }}
    title={bi("Dismiss Recommendation", "Hapus Rekomendasi")}
    subtitle={deleteTarget ? getLocalizedRecommendationTitle(deleteTarget, language) : ""}
  >
        <div className="space-y-4">
          {deleteError ? <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {deleteError}
            </div> : null}
          <p className="text-sm text-slate-600">
            {bi(
    "Are you sure you want to dismiss and remove this agronomic recommendation?",
    "Apakah Anda yakin ingin menghapus rekomendasi agronomi ini?"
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
    onClick={() => void handleDismissConfirmed()}
    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
  >
              {deletingId ? bi("Removing...", "Menghapus...") : bi("Delete", "Hapus")}
            </button>
          </div>
        </div>
      </Modal>
    </div>;
}
export {
  RecommendationsPage
};

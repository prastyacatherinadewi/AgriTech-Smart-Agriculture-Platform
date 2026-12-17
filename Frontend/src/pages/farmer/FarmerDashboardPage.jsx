import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { ArrowRight, CloudSun, Lightbulb, MapPinned, Plus, RefreshCw, Sprout, Stethoscope } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { StatusText } from "../../components/StatusText";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import {
  formatAreaHa,
  formatDateID,
  formatIDR,
  formatNumberID,
  formatPercent,
  formatTempC,
  formatWeightKg,
  formatWindKmh
} from "../../utils/formatters";
import {
  getLocalizedDemoText,
  getLocalizedRecommendationGuidance,
  getLocalizedRecommendationTitle
} from "../../utils/demoContentLocalization";
import { translateWeatherCondition } from "../../utils/i18nHelpers";
const CHART_MARGIN = { top: 10, right: 16, left: -12, bottom: 0 };
const AXIS_TICK = { fontSize: 12, fill: "#475569" };
const TOOLTIP_CONTENT_STYLE = {
  borderRadius: "8px",
  border: "1px solid #e2e8f0",
  fontSize: "12px"
};
function FarmerDashboardPage() {
  const { user } = useAuth();
  const { bi, language, tStatus } = useLanguage();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const userTz = user?.regionLocation?.provinceCode || user?.region;
  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/dashboard");
      setData(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load dashboard metrics.", "Gagal memuat metrik dashboard.")
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void loadDashboard();
  }, []);
  const translatedGrowthSeries = useMemo(
    () => (data?.charts.cropGrowthDistribution || []).map((item) => ({
      ...item,
      stageLabel: tStatus(item.stage)
    })),
    [data?.charts.cropGrowthDistribution, tStatus]
  );
  if (loading) {
    return <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((n) => <div key={n} className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white" />)}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white" />
          <div className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white" />
        </div>
      </div>;
  }
  if (error || !data) {
    return <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        <p className="font-semibold">
          {bi("Unable to load Farmer Dashboard", "Gagal memuat Dashboard Petani")}
        </p>
        <p className="mt-1">{error}</p>
        <button
      type="button"
      onClick={() => void loadDashboard()}
      className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2 text-xs font-semibold text-white hover:bg-red-800"
    >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>{bi("Retry", "Coba Lagi")}</span>
        </button>
      </div>;
  }
  const { summary, charts, recentActivity, farmerExtras } = data;
  const weather = farmerExtras?.weatherSnapshot || null;
  const topRecommendations = farmerExtras?.topRecommendations || [];
  const incomingOrders = farmerExtras?.incomingOrders || [];
  const stageColors = ["#166534", "#15803d", "#16a34a", "#22c55e", "#4ade80", "#94a3b8"];
  return <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            {bi(`Welcome back, ${user?.name}`, `Selamat datang kembali, ${user?.name}`)}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {user?.organization} · {user?.region} ·{" "}
            {bi("Live farm & marketplace overview", "Ringkasan lahan & marketplace langsung")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
    type="button"
    onClick={() => navigate("/farmer/consultations")}
    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-emerald-700 hover:text-emerald-800"
  >
            <Stethoscope className="h-4 w-4 text-emerald-700" />
            <span>{bi("Ask Consultant", "Tanya Konsultan")}</span>
          </button>
          <button
    type="button"
    onClick={() => navigate(
      user?.isConsultant && !user?.consultantSuspended ? "/consultant/dashboard" : "/farmer/applications?tab=consultant"
    )}
    className="inline-flex items-center gap-2 rounded-lg border border-emerald-700 bg-emerald-50 px-3.5 py-2 text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-100"
  >
            <span>
              {user?.isConsultant && !user?.consultantSuspended ? bi("Consultant Center", "Pusat Konsultan") : bi("Become a Consultant", "Jadi Konsultan")}
            </span>
          </button>
          <button
    type="button"
    onClick={() => void loadDashboard()}
    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-emerald-700 hover:text-emerald-800"
  >
            <RefreshCw className="h-4 w-4" />
            <span>{bi("Refresh Data", "Segarkan Data")}</span>
          </button>
        </div>
      </div>

      {
    /* Primary KPI Strip */
  }
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">{bi("Total Farms", "Total Lahan")}</div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900">
            {formatNumberID(summary.totalFarms, 0)}
          </div>
          {summary.totalFarms === 0 ? <div className="mt-2 flex items-center justify-between text-xs">
              <span className="text-slate-500">
                {bi("No farm plots registered yet", "Belum ada lahan terdaftar")}
              </span>
              <button
    type="button"
    onClick={() => navigate("/farmer/farms")}
    className="font-semibold text-emerald-800 hover:underline"
  >
                {bi("Add Farm", "Tambah Lahan")}
              </button>
            </div> : <div className="mt-2 text-xs text-slate-600 tabular-nums">
              {formatAreaHa(summary.totalAreaHectares)} {bi("registered", "terdaftar")}
            </div>}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">
            {bi("Active Crops & Monitoring", "Tanaman Aktif & Monitoring")}
          </div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900">
            {formatNumberID(summary.activeCrops, 0)}{" "}
            <span className="text-base font-medium text-slate-400">
              / {formatNumberID(summary.totalCrops, 0)}
            </span>
          </div>
          {summary.totalCrops === 0 ? <div className="mt-2 flex items-center justify-between text-xs">
              <span className="text-slate-500">
                {bi("No crops planted yet", "Belum ada tanaman ditanam")}
              </span>
              <button
    type="button"
    onClick={() => navigate("/farmer/crops")}
    className="font-semibold text-emerald-800 hover:underline"
  >
                {bi("Add Crop", "Tambah Tanaman")}
              </button>
            </div> : <div className="mt-2 text-xs text-slate-600 tabular-nums">
              {formatNumberID(
    summary.activeMonitoringCount ?? recentActivity.cropMonitoring.length,
    0
  )}{" "}
              {bi("monitoring logs", "catatan monitoring")} ·{" "}
              {formatWeightKg(summary.totalExpectedYieldKg)} {bi("projected", "proyeksi")}
            </div>}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">
            {bi("Crop Health Summary", "Ringkasan Kesehatan Tanaman")}
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 font-mono tabular-nums">
            <div className="min-w-0 text-emerald-700">
              <div className="text-xl font-bold leading-tight">
                {formatNumberID(summary.healthCounts.Healthy, 0)}
              </div>
              <div className="text-xs font-semibold leading-tight break-words">
                {tStatus("Healthy")}
              </div>
            </div>
            <div className="min-w-0 text-amber-700">
              <div className="text-xl font-bold leading-tight">
                {formatNumberID(summary.healthCounts.Attention, 0)}
              </div>
              <div className="text-xs font-semibold leading-tight break-words">
                {tStatus("Attention")}
              </div>
            </div>
            <div className="min-w-0 text-red-700">
              <div className="text-xl font-bold leading-tight">
                {formatNumberID(summary.healthCounts.Critical, 0)}
              </div>
              <div className="text-xs font-semibold leading-tight break-words">
                {tStatus("Critical")}
              </div>
            </div>
          </div>
          <div className="mt-2.5 text-xs text-slate-600 tabular-nums">
            {formatNumberID(summary.pendingRecommendationsCount, 0)}{" "}
            {bi("active recommendations", "rekomendasi aktif")}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">
            {bi("Products Sold & Orders", "Penjualan Produk & Pesanan")}
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {formatIDR(summary.incomingOrderRevenue ?? summary.totalOrderVolume)}
          </div>
          <div className="mt-2 text-xs text-slate-600 tabular-nums">
            {formatNumberID(summary.incomingOrdersCount ?? summary.totalOrders, 0)}{" "}
            {bi("incoming", "masuk")} · {formatNumberID(summary.pendingOrdersCount ?? 0, 0)}{" "}
            {bi("pending", "menunggu")} · {formatNumberID(summary.completedOrdersCount ?? 0, 0)}{" "}
            {bi("completed", "selesai")}
          </div>
        </div>
      </div>

      {
    /* Weather + Recommendations Strip */
  }
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CloudSun className="h-4 w-4 text-emerald-700" />
              <h3 className="font-display text-base font-semibold text-slate-900">
                {bi("Weather Snapshot", "Ringkasan Cuaca")} ({weather?.region || user?.region})
              </h3>
            </div>
            <button
    type="button"
    onClick={() => navigate("/farmer/weather")}
    className="text-xs font-semibold text-emerald-800 hover:underline"
  >
              {bi("5-Day Forecast", "Prakiraan 5 Hari")}
            </button>
          </div>
          {weather ? <div className="space-y-3">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="font-mono text-3xl font-bold tabular-nums text-slate-900">
                    {formatTempC(weather.temperatureC)}
                  </span>
                  <span className="ml-2 text-sm text-slate-600">
                    {translateWeatherCondition(weather.condition, language)}
                  </span>
                </div>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {formatPercent(weather.humidityPct)} {bi("humidity", "kelembapan")} ·{" "}
                  {formatWindKmh(weather.windSpeedKmh, language)}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2 border-t border-slate-100 pt-3 text-center text-xs">
                {weather.forecast.slice(0, 5).map((day) => {
    const localizedDay = (/* @__PURE__ */ new Date(`${day.dateISO}T12:00:00Z`)).toLocaleDateString(
      language === "id" ? "id-ID" : "en-GB",
      { weekday: "short" }
    );
    return <div key={day.dateISO} className="rounded-lg bg-slate-50 p-2">
                      <div className="font-semibold text-slate-700">
                        {localizedDay || day.dayLabel}
                      </div>
                      <div className="mt-1 font-mono font-bold tabular-nums text-slate-900">
                        {formatNumberID(day.tempHighC, 0)}°C
                      </div>
                      <div className="truncate text-[11px] text-slate-500">
                        {translateWeatherCondition(day.condition, language)}
                      </div>
                    </div>;
  })}
              </div>
            </div> : <div className="rounded-lg border border-dashed border-slate-200 p-4 text-sm text-slate-600">
              <p>
                {bi(
    "Live weather data is not available yet for this Indonesian region. Open Weather Updates to choose a region or farm plot.",
    "Data cuaca langsung belum tersedia untuk wilayah Indonesia ini. Buka Pembaruan Cuaca untuk memilih wilayah atau lahan."
  )}
              </p>
              <button
    type="button"
    onClick={() => navigate("/farmer/weather")}
    className="mt-2 text-xs font-semibold text-emerald-800 hover:underline"
  >
                {bi("Open Weather Updates", "Buka Pembaruan Cuaca")}
              </button>
            </div>}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-emerald-700" />
              <h3 className="font-display text-base font-semibold text-slate-900">
                {bi("Agricultural Recommendations", "Rekomendasi Pertanian")}
              </h3>
            </div>
            <button
    type="button"
    onClick={() => navigate("/farmer/recommendations")}
    className="text-xs font-semibold text-emerald-800 hover:underline"
  >
              {bi("Open All", "Lihat Semua")} ({formatNumberID(summary.pendingRecommendationsCount, 0)})
            </button>
          </div>
          {topRecommendations.length === 0 ? <div className="rounded-lg border border-dashed border-slate-200 p-5 text-center text-sm text-slate-500">
              {bi(
    "No pending rule-based recommendations. Log soil or crop observations to generate tailored agronomic guidance.",
    "Belum ada rekomendasi aktif. Catat pengamatan tanah atau tanaman untuk mendapatkan panduan agronomi."
  )}
            </div> : <div className="divide-y divide-slate-100">
              {topRecommendations.map((rec) => <div key={rec._id} className="flex items-start justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900">
                      {getLocalizedRecommendationTitle(rec, language)}
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-600">
                      {getLocalizedRecommendationGuidance(rec, language)}
                    </p>
                  </div>
                  <StatusText status={rec.priority} />
                </div>)}
            </div>}
        </section>
      </div>

      {
    /* Charts Row */
  }
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                {bi("Crop Growth Stage Distribution", "Distribusi Tahap Pertumbuhan Tanaman")}
              </h3>
              <p className="text-xs text-slate-500">
                {bi(
    "Active and harvested plantings grouped by growth phase",
    "Tanaman aktif dan panen berdasarkan fase pertumbuhan"
  )}
              </p>
            </div>
            <button
    type="button"
    onClick={() => navigate("/farmer/crops")}
    className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-emerald-800 hover:underline"
  >
              <span>{bi("Manage Crops", "Kelola Tanaman")}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="h-64 w-full">
            {translatedGrowthSeries.length === 0 ? <div className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 p-6 text-center">
                <Sprout className="h-7 w-7 text-slate-400" />
                <p className="mt-2 text-sm font-semibold text-slate-800">
                  {bi("No crop data yet", "Belum ada data tanaman")}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {bi(
    "Add crops to your registered farm plots to track growth stages.",
    "Tambahkan tanaman ke lahan terdaftar Anda untuk memantau fase pertumbuhan."
  )}
                </p>
                <button
    type="button"
    onClick={() => navigate("/farmer/crops")}
    className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
  >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{bi("Add Crop", "Tambah Tanaman")}</span>
                </button>
              </div> : <ResponsiveContainer width="100%" height={256} minWidth={0}>
                <BarChart data={translatedGrowthSeries} margin={CHART_MARGIN}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="stageLabel" tick={AXIS_TICK} />
                  <YAxis allowDecimals={false} tick={AXIS_TICK} />
                  <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} />
                  <Bar dataKey="crops" name={bi("Crops", "Tanaman")} radius={[6, 6, 0, 0]}>
                    {translatedGrowthSeries.map((_, idx) => <Cell key={idx} fill={stageColors[idx % stageColors.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                {bi("Soil Moisture & Temperature Trend", "Tren Kelembapan & Suhu Tanah")}
              </h3>
              <p className="text-xs text-slate-500">
                {bi(
    "Recent plot moisture (%) and root-zone temperature (°C)",
    "Kelembapan lahan (%) dan suhu zona akar (°C) terbaru"
  )}
              </p>
            </div>
            <button
    type="button"
    onClick={() => navigate("/farmer/soil-monitoring")}
    className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-emerald-800 hover:underline"
  >
              <span>{bi("Soil Telemetry", "Telemetri Tanah")}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="h-64 w-full">
            {charts.soilTelemetrySeries.length === 0 ? <div className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 p-6 text-center">
                <MapPinned className="h-7 w-7 text-slate-400" />
                <p className="mt-2 text-sm font-semibold text-slate-800">
                  {bi("No soil monitoring activity yet", "Belum ada aktivitas monitoring tanah")}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {bi(
    "Record soil pH, moisture, and temperature readings to visualize field trends.",
    "Catat pH, kelembapan, dan suhu tanah untuk memvisualisasikan tren lahan."
  )}
                </p>
                <button
    type="button"
    onClick={() => navigate(
      summary.totalFarms === 0 ? "/farmer/farms" : "/farmer/soil-monitoring"
    )}
    className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
  >
                  <Plus className="h-3.5 w-3.5" />
                  <span>
                    {summary.totalFarms === 0 ? bi("Add Farm", "Tambah Lahan") : bi("Record Soil Data", "Catat Data Tanah")}
                  </span>
                </button>
              </div> : <ResponsiveContainer width="100%" height={256} minWidth={0}>
                <AreaChart data={charts.soilTelemetrySeries} margin={CHART_MARGIN}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="dateLabel" tick={AXIS_TICK} />
                  <YAxis tick={AXIS_TICK} />
                  <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} />
                  <Area
    type="monotone"
    dataKey="soilMoisture"
    name={bi("Moisture (%)", "Kelembapan (%)")}
    stroke="#15803d"
    fill="#dcfce7"
    strokeWidth={2}
  />
                  <Area
    type="monotone"
    dataKey="soilTemperature"
    name={bi("Soil Temp (°C)", "Suhu Tanah (°C)")}
    stroke="#0284c7"
    fill="#e0f2fe"
    strokeWidth={2}
  />
                </AreaChart>
              </ResponsiveContainer>}
          </div>
        </section>
      </div>

      {
    /* Recent Monitoring & Marketplace Summary */
  }
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-900">
              {bi("Recent Monitoring Activities", "Aktivitas Monitoring Terbaru")}
            </h3>
            <button
    type="button"
    onClick={() => navigate("/farmer/crop-monitoring")}
    className="text-xs font-semibold text-emerald-800 hover:underline"
  >
              {bi("View All Logs", "Lihat Semua Catatan")}
            </button>
          </div>
          {recentActivity.cropMonitoring.length === 0 ? <div className="rounded-lg border border-dashed border-slate-200 p-6 text-center">
              <p className="text-sm font-semibold text-slate-800">
                {bi("No monitoring activity yet", "Belum ada aktivitas monitoring")}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {bi(
    "Log crop growth inspections to monitor plant health over time.",
    "Catat inspeksi pertumbuhan tanaman untuk memantau kesehatannya dari waktu ke waktu."
  )}
              </p>
              <button
    type="button"
    onClick={() => navigate("/farmer/crop-monitoring")}
    className="mt-3 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
  >
                {bi("Open Crop Monitoring", "Buka Monitoring Tanaman")}
              </button>
            </div> : <div className="divide-y divide-slate-100">
              {recentActivity.cropMonitoring.map((log) => {
    const cropObj = typeof log.cropId === "object" ? log.cropId : null;
    const farmObj = typeof log.farmId === "object" ? log.farmId : null;
    return <div key={log._id} className="flex flex-wrap items-start justify-between gap-3 py-3.5">
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-slate-900">
                        {cropObj ? `${cropObj.name} (${cropObj.variety})` : bi("Crop Inspection", "Inspeksi Tanaman")}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {farmObj?.name || bi("Plot", "Lahan")} · {tStatus(log.growthStatus)} ·{" "}
                        <span className="font-mono tabular-nums">
                          {formatDateID(log.monitoringDate, userTz)}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-600">
                        {getLocalizedDemoText(log.observations, language)}
                      </p>
                    </div>
                    <StatusText status={log.healthCondition} />
                  </div>;
  })}
            </div>}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-900">
              {bi("My Products & Incoming Orders", "Produk Saya & Pesanan Masuk")}
            </h3>
            <button
    type="button"
    onClick={() => navigate("/farmer/my-products")}
    className="text-xs font-semibold text-emerald-800 hover:underline"
  >
              {bi("Manage My Products", "Kelola Produk Saya")}
            </button>
          </div>

          {summary.myProductsCount === 0 ? <div className="mb-4 rounded-lg border border-dashed border-slate-200 p-4 text-center">
              <p className="text-sm font-semibold text-slate-800">
                {bi("No products listed yet", "Belum ada produk yang dijual")}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {bi(
    "List fresh produce, grains, or farm inputs to start receiving buyer orders.",
    "Pasarkan hasil panen, biji-bijian, atau sarana tani untuk mulai menerima pesanan."
  )}
              </p>
              <button
    type="button"
    onClick={() => navigate("/farmer/my-products")}
    className="mt-3 rounded-lg bg-emerald-800 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900"
  >
                {bi("Publish First Product", "Terbitkan Produk Pertama")}
              </button>
            </div> : <div className="divide-y divide-slate-100 text-sm">
              <div className="flex items-center justify-between py-2.5">
                <span className="text-slate-600">
                  {bi("My Active Seller Listings", "Daftar Produk Aktif Saya")}
                </span>
                <span className="font-mono font-semibold tabular-nums text-slate-900">
                  {formatNumberID(summary.myProductsCount, 0)}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-slate-600">
                  {bi("Inventory Valuation", "Valuasi Inventaris")}
                </span>
                <span className="font-mono font-semibold tabular-nums text-slate-900">
                  {formatIDR(summary.myInventoryValue)}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-slate-600">
                  {bi("Low Stock Items (≤ 10 units)", "Stok Menipis (≤ 10 unit)")}
                </span>
                <span className="font-mono font-semibold tabular-nums text-amber-700">
                  {formatNumberID(summary.lowStockCount, 0)}
                </span>
              </div>
            </div>}

          <div className="mt-3 border-t border-slate-100 pt-3">
            <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>{bi("Incoming Buyer Orders", "Pesanan Pembeli Masuk")}</span>
              <span className="font-mono tabular-nums">
                {formatNumberID(summary.incomingOrdersCount ?? 0, 0)}
              </span>
            </div>
            {incomingOrders.length === 0 ? <p className="text-xs text-slate-500">
                {bi("No incoming orders for your products yet.", "Belum ada pesanan masuk untuk produk Anda.")}
              </p> : <div className="space-y-2">
                {incomingOrders.slice(0, 3).map((order) => <div
    key={order._id}
    className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
  >
                    <div>
                      <div className="font-mono font-semibold text-slate-800">
                        {order.orderNumber}
                      </div>
                      <div className="text-slate-500">{order.buyerName}</div>
                    </div>
                    <StatusText status={order.status} />
                  </div>)}
              </div>}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <button
    type="button"
    onClick={() => navigate("/farmer/my-products")}
    className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-700 hover:text-emerald-800"
  >
              {bi("My Products", "Produk Saya")} ({formatNumberID(summary.myProductsCount, 0)})
            </button>
            <button
    type="button"
    onClick={() => navigate("/farmer/orders")}
    className="rounded-lg bg-emerald-800 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
  >
              {bi("Manage Orders", "Kelola Pesanan")} ({formatNumberID(summary.totalOrders, 0)})
            </button>
          </div>
        </section>
      </div>
    </div>;
}
export {
  FarmerDashboardPage
};

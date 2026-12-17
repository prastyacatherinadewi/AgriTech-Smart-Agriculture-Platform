import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { RefreshCw } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import { getLocalizedDemoText } from "../../utils/demoContentLocalization";
import {
  formatAreaHa,
  formatDateID,
  formatIDR,
  formatNumberID,
  formatWeightKg
} from "../../utils/formatters";
const AXIS_TICK = { fontSize: 12, fill: "#475569" };
const CATEGORY_AXIS_TICK = { fontSize: 11, fill: "#475569" };
function AdminAnalyticsPage({ reportMode = "analytics" }) {
  const { user } = useAuth();
  const { bi, language, tEnum, tStatus } = useLanguage();
  const userTz = user?.regionLocation?.provinceCode || user?.region;
  const [data, setData] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const loadAnalytics = async () => {
    setLoading(true);
    setError("");
    try {
      const [analyticsRes, reportsRes] = await Promise.all([
        apiRequest("/admin/analytics"),
        reportMode === "consultations" ? apiRequest("/consultants/reports") : Promise.resolve({ reports: [] })
      ]);
      setData(analyticsRes);
      setReports(reportsRes.reports);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load platform analytics.", "Tidak dapat memuat analitik platform.")
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void loadAnalytics();
  }, [reportMode]);
  const consultationCategoryChart = useMemo(
    () => (data?.charts.consultationCategoryBreakdown || []).map((row) => ({
      ...row,
      categoryLabel: tEnum("consultationCategory", row.category)
    })),
    [data?.charts.consultationCategoryBreakdown, tEnum]
  );
  const cropGrowthChart = useMemo(
    () => (data?.charts.cropGrowthDistribution || []).map((row) => ({
      ...row,
      stageLabel: tStatus(row.stage)
    })),
    [data?.charts.cropGrowthDistribution, tStatus]
  );
  if (loading) {
    return <div className="h-96 animate-pulse rounded-xl border border-slate-200 bg-white" />;
  }
  if (error || !data) {
    return <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        {error || bi("Analytics unavailable.", "Analitik tidak tersedia.")}
      </div>;
  }
  const { summary, charts } = data;
  const headerCopy = reportMode === "sales" ? {
    title: bi("Sales & Marketplace Reports", "Laporan Penjualan & Pasar"),
    subtitle: bi(
      "Order fulfillment volume, category inventory, and Indonesian regional marketplace activity.",
      "Volume pemenuhan pesanan, inventaris kategori, dan aktivitas pasar wilayah Indonesia."
    )
  } : reportMode === "activity" ? {
    title: bi("User & Farm Activity Reports", "Laporan Aktivitas Pengguna & Lahan"),
    subtitle: bi(
      "Soil monitoring telemetry, crop growth projections, and Indonesian regional cultivation.",
      "Telemetri pemantauan tanah, proyeksi pertumbuhan tanaman, dan budidaya wilayah Indonesia."
    )
  } : reportMode === "consultations" ? {
    title: bi("Consultation & Advisory Reports", "Laporan Konsultasi & Pendampingan"),
    subtitle: bi(
      "Consultation category breakdown, completion volume, and submitted advisory reports.",
      "Rincian kategori konsultasi, jumlah sesi selesai, dan laporan pendampingan yang dikirim."
    )
  } : {
    title: bi("Platform Reports & Data Analytics", "Laporan Platform & Analitik Data"),
    subtitle: bi(
      "Real-time MongoDB Atlas aggregation reports across yield projections, Indonesian regional land, soil trends, and marketplace revenue (IDR).",
      "Laporan agregasi MongoDB Atlas real-time untuk proyeksi hasil panen, lahan wilayah Indonesia, tren tanah, dan pendapatan pasar (IDR)."
    )
  };
  return <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">{headerCopy.title}</h2>
          <p className="text-sm text-slate-600">{headerCopy.subtitle}</p>
        </div>
        <button
    type="button"
    onClick={() => void loadAnalytics()}
    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-emerald-700"
  >
          <RefreshCw className="h-4 w-4" />
          <span>{bi("Refresh Report", "Muat Ulang Laporan")}</span>
        </button>
      </div>

      {
    /* Tailored KPI Strip */
  }
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">
            {bi("Order Volume", "Volume Pesanan")}
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {formatIDR(summary.totalOrderVolume)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {formatNumberID(summary.totalOrders, 0)} {bi("total orders", "total pesanan")}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">
            {bi("Projected Crop Yield", "Proyeksi Hasil Panen")}
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {formatWeightKg(summary.totalExpectedYieldKg)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {formatNumberID(summary.activeCrops, 0)} {bi("active crops", "tanaman aktif")}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">
            {bi("Platform Accounts", "Akun Platform")}
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {formatNumberID(summary.totalUsersCount, 0)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {formatNumberID(summary.activeFarmersCount, 0)} {bi("farmers", "petani")} ·{" "}
            {formatNumberID(summary.verifiedConsultantsCount ?? 0, 0)}{" "}
            {bi("consultants", "konsultan")}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">
            {bi("Consultations & Reports", "Konsultasi & Laporan")}
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-emerald-800">
            {formatNumberID(summary.completedConsultationsCount ?? 0, 0)} /{" "}
            {formatNumberID(summary.totalConsultationsCount ?? 0, 0)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {formatNumberID(summary.totalReportsCount ?? 0, 0)}{" "}
            {bi("advisory reports filed", "laporan pendampingan dikirim")}
          </div>
        </div>
      </div>

      {reportMode === "consultations" ? <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="mb-4 font-display text-base font-semibold text-slate-900">
              {bi("Consultations by Category", "Konsultasi per Kategori")}
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height={256} minWidth={0}>
                <BarChart data={consultationCategoryChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="categoryLabel" tick={CATEGORY_AXIS_TICK} />
                  <YAxis allowDecimals={false} tick={AXIS_TICK} />
                  <Tooltip />
                  <Bar
    dataKey="count"
    name={bi("Consultations", "Konsultasi")}
    fill="#15803d"
    radius={[6, 6, 0, 0]}
  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="mb-4 font-display text-base font-semibold text-slate-900">
              {bi("Submitted Advisory Reports", "Laporan Pendampingan Masuk")} (
              {formatNumberID(reports.length, 0)})
            </h3>
            {reports.length === 0 ? <p className="text-sm text-slate-500">
                {bi("No consultation reports filed yet.", "Belum ada laporan konsultasi yang dikirim.")}
              </p> : <div className="divide-y divide-slate-100">
                {reports.slice(0, 8).map((r) => <div key={r._id} className="py-3 text-xs">
                    <div className="flex justify-between font-semibold text-slate-900">
                      <span>{getLocalizedDemoText(r.issueTitle, language)}</span>
                      <span className="font-mono text-slate-400">
                        {formatDateID(r.createdAt, userTz)}
                      </span>
                    </div>
                    <div className="mt-0.5 text-slate-500">
                      {r.consultantName} → {r.requesterName} ·{" "}
                      {tEnum("consultationCategory", r.category)}
                    </div>
                    <div className="mt-1 line-clamp-1 text-slate-700">
                      {getLocalizedDemoText(r.recommendations, language)}
                    </div>
                  </div>)}
              </div>}
          </section>
        </div> : null}

      {(reportMode === "analytics" || reportMode === "activity") && <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="mb-1 font-display text-base font-semibold text-slate-900">
              {bi(
    "Projected Yield by Crop Growth Stage (kg)",
    "Proyeksi Hasil Panen per Fase Pertumbuhan (kg)"
  )}
            </h3>
            <p className="mb-4 text-xs text-slate-500">
              {bi("Total expected harvest output:", "Total perkiraan hasil panen:")}{" "}
              {formatWeightKg(summary.totalExpectedYieldKg)}
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height={256} minWidth={0}>
                <BarChart data={cropGrowthChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="stageLabel" tick={AXIS_TICK} />
                  <YAxis tick={AXIS_TICK} />
                  <Tooltip />
                  <Bar
    dataKey="expectedYieldKg"
    name={bi("Projected Yield (kg)", "Proyeksi Hasil (kg)")}
    fill="#166534"
    radius={[6, 6, 0, 0]}
  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="mb-1 font-display text-base font-semibold text-slate-900">
              {bi(
    "Platform Soil Moisture & Temperature Telemetry",
    "Telemetri Kelembapan & Suhu Tanah Platform"
  )}
            </h3>
            <p className="mb-4 text-xs text-slate-500">
              {bi("Chronological farm probe readings", "Pembacaan sensor lahan secara kronologis")}
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height={256} minWidth={0}>
                <LineChart data={charts.soilTelemetrySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="dateLabel" tick={AXIS_TICK} />
                  <YAxis tick={AXIS_TICK} />
                  <Tooltip />
                  <Line
    type="monotone"
    dataKey="soilMoisture"
    name={bi("Moisture (%)", "Kelembapan (%)")}
    stroke="#15803d"
    strokeWidth={2}
  />
                  <Line
    type="monotone"
    dataKey="soilTemperature"
    name={bi("Temp (°C)", "Suhu (°C)")}
    stroke="#0284c7"
    strokeWidth={2}
  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="mb-4 font-display text-base font-semibold text-slate-900">
            {bi("Order Fulfillment Breakdown", "Rincian Status Pemenuhan Pesanan")}
          </h3>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs text-slate-500">
              <tr>
                <th className="pb-2">{bi("Order Status", "Status Pesanan")}</th>
                <th className="pb-2 text-right">{bi("Orders", "Pesanan")}</th>
                <th className="pb-2 text-right">{bi("Volume (IDR)", "Volume (IDR)")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {charts.orderStatusBreakdown.map((row) => <tr key={row.status}>
                  <td className="py-2.5 font-medium text-slate-800">{tStatus(row.status)}</td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-slate-600">
                    {formatNumberID(row.count, 0)}
                  </td>
                  <td className="py-2.5 text-right font-mono font-semibold tabular-nums text-slate-900">
                    {formatIDR(row.totalValue)}
                  </td>
                </tr>)}
            </tbody>
          </table>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="mb-4 font-display text-base font-semibold text-slate-900">
            {reportMode === "sales" ? bi("Product Listings by Category", "Daftar Produk per Kategori") : bi("Indonesian Regional Farmland Summary", "Ringkasan Lahan Pertanian Wilayah Indonesia")}
          </h3>
          {reportMode === "sales" ? <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs text-slate-500">
                <tr>
                  <th className="pb-2">{bi("Category", "Kategori")}</th>
                  <th className="pb-2 text-right">{bi("Listings", "Jumlah Produk")}</th>
                  <th className="pb-2 text-right">{bi("Stock Units", "Unit Stok")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {charts.productCategoryBreakdown.map((row) => <tr key={row.category}>
                    <td className="py-2.5 font-medium text-slate-800">
                      {tEnum("productCategory", row.category)}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-slate-600">
                      {formatNumberID(row.listings, 0)}
                    </td>
                    <td className="py-2.5 text-right font-mono font-semibold tabular-nums text-slate-900">
                      {formatNumberID(row.stockUnits, 0)}
                    </td>
                  </tr>)}
              </tbody>
            </table> : <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs text-slate-500">
                <tr>
                  <th className="pb-2">{bi("Region", "Wilayah")}</th>
                  <th className="pb-2 text-right">{bi("Farms", "Lahan")}</th>
                  <th className="pb-2 text-right">{bi("Total Area (ha)", "Total Luas (ha)")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {charts.regionBreakdown.map((row) => <tr key={row.region}>
                    <td className="py-2.5 font-medium text-slate-800">{row.region}</td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-slate-600">
                      {formatNumberID(row.farms, 0)}
                    </td>
                    <td className="py-2.5 text-right font-mono font-semibold tabular-nums text-slate-900">
                      {formatAreaHa(row.hectares)}
                    </td>
                  </tr>)}
              </tbody>
            </table>}
        </section>
      </div>
    </div>;
}
export {
  AdminAnalyticsPage
};

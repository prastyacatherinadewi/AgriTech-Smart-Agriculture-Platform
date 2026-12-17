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
import { ArrowRight, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { StatusText } from "../../components/StatusText";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import { getLocalizedDemoText } from "../../utils/demoContentLocalization";
import { formatDateID, formatIDR, formatNumberID } from "../../utils/formatters";
const CHART_MARGIN = { top: 10, right: 16, left: -12, bottom: 0 };
const AXIS_TICK = { fontSize: 12, fill: "#475569" };
const CATEGORY_AXIS_TICK = { fontSize: 11, fill: "#475569" };
function AdminDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { bi, language, tEnum, tStatus } = useLanguage();
  const userTz = user?.regionLocation?.provinceCode || user?.region;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/admin/analytics");
      setData(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load admin dashboard.", "Tidak dapat memuat dasbor admin.")
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void loadDashboard();
  }, []);
  const categoryChartData = useMemo(
    () => (data?.charts.productCategoryBreakdown || []).map((item) => ({
      ...item,
      categoryLabel: tEnum("productCategory", item.category)
    })),
    [data?.charts.productCategoryBreakdown, tEnum]
  );
  if (loading) {
    return <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((n) => <div key={n} className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white" />)}
        </div>
        <div className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white" />
      </div>;
  }
  if (error || !data) {
    return <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        <p className="font-semibold">
          {bi("Unable to load Admin Dashboard", "Tidak dapat memuat Dasbor Admin")}
        </p>
        <p className="mt-1">{error}</p>
        <button
      type="button"
      onClick={() => void loadDashboard()}
      className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2 text-xs font-semibold text-white"
    >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>{bi("Retry", "Coba Lagi")}</span>
        </button>
      </div>;
  }
  const { summary, charts, recentActivity, adminExtras } = data;
  const barColors = ["#166534", "#15803d", "#16a34a", "#22c55e", "#4ade80"];
  return <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            {bi("Platform Administration Overview", "Ringkasan Administrasi Platform")}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {bi(
    "Global metrics across Indonesian users, farmers, verified consultants, marketplace products, orders, and agricultural telemetry.",
    "Metrik keseluruhan untuk pengguna Indonesia, petani, konsultan terverifikasi, produk pasar, pesanan, dan telemetri pertanian."
  )}
          </p>
        </div>
        <button
    type="button"
    onClick={() => void loadDashboard()}
    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-emerald-700 hover:text-emerald-800"
  >
          <RefreshCw className="h-4 w-4" />
          <span>{bi("Refresh Metrics", "Muat Ulang Metrik")}</span>
        </button>
      </div>

      {
    /* Primary KPI Strip */
  }
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">
            {bi("Total Platform Accounts", "Total Akun Platform")}
          </div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900">
            {formatNumberID(summary.totalUsersCount, 0)}
          </div>
          <div className="mt-2 text-xs text-slate-600 tabular-nums">
            {formatNumberID(summary.activeFarmersCount, 0)} {bi("farmers", "petani")} ·{" "}
            {formatNumberID(summary.regularUsersCount ?? 0, 0)} {bi("users", "pengguna")}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">
            {bi("Verification Queues", "Antrean Verifikasi")}
          </div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900">
            {formatNumberID(
    (summary.pendingFarmerApplicationsCount ?? 0) + (summary.pendingConsultantApplicationsCount ?? 0),
    0
  )}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-600 tabular-nums">
            <span>
              {formatNumberID(summary.pendingFarmerApplicationsCount ?? 0, 0)}{" "}
              {bi("farmer", "petani")} ·{" "}
              {formatNumberID(summary.pendingConsultantApplicationsCount ?? 0, 0)}{" "}
              {bi("consultant", "konsultan")}
            </span>
            <button
    type="button"
    onClick={() => navigate(
      (summary.pendingFarmerApplicationsCount ?? 0) > 0 ? "/admin/farmer-verification" : "/admin/consultants"
    )}
    className="font-semibold text-emerald-800 hover:underline"
  >
              {bi("Verify queue", "Periksa antrean")}
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">
            {bi("Consultants & Advisory Sessions", "Konsultan & Sesi Konsultasi")}
          </div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900">
            {formatNumberID(summary.verifiedConsultantsCount ?? 0, 0)}
          </div>
          <div className="mt-2 text-xs text-slate-600 tabular-nums">
            {formatNumberID(summary.totalConsultationsCount ?? 0, 0)}{" "}
            {bi("total sessions", "total sesi")} ·{" "}
            {formatNumberID(summary.completedConsultationsCount ?? 0, 0)}{" "}
            {bi("completed", "selesai")}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">
            {bi("Total Orders & Volume", "Total Pesanan & Volume")}
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {formatIDR(summary.totalOrderVolume)}
          </div>
          <div className="mt-2 text-xs text-slate-600 tabular-nums">
            {formatNumberID(summary.totalOrders, 0)} {bi("orders", "pesanan")} ·{" "}
            {formatNumberID(summary.marketplaceActiveCount, 0)}{" "}
            {bi("active products", "produk aktif")}
          </div>
        </div>
      </div>

      {
    /* Charts */
  }
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                {bi("Cultivated Area by Region (ha)", "Luas Lahan Budidaya per Wilayah (ha)")}
              </h3>
              <p className="text-xs text-slate-500">
                {bi(
    "MongoDB aggregation across all Indonesian farm plots",
    "Agregasi MongoDB di seluruh lahan pertanian Indonesia"
  )}
              </p>
            </div>
            <button
    type="button"
    onClick={() => navigate("/admin/farms")}
    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline"
  >
              <span>{bi("Inspect Farms", "Lihat Lahan")}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="h-64 w-full">
            {charts.regionBreakdown.length === 0 ? <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-slate-200 text-sm text-slate-500">
                {bi(
    "No farm land registered across regions yet.",
    "Belum ada lahan pertanian terdaftar di wilayah mana pun."
  )}
              </div> : <ResponsiveContainer width="100%" height={256} minWidth={0}>
                <BarChart data={charts.regionBreakdown} margin={CHART_MARGIN}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="region" tick={AXIS_TICK} />
                  <YAxis tick={AXIS_TICK} />
                  <Tooltip />
                  <Bar dataKey="hectares" name={bi("Area (ha)", "Luas (ha)")} radius={[6, 6, 0, 0]}>
                    {charts.regionBreakdown.map((_, idx) => <Cell key={idx} fill={barColors[idx % barColors.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                {bi("Marketplace Listings by Category", "Daftar Produk Pasar per Kategori")}
              </h3>
              <p className="text-xs text-slate-500">
                {bi(
    "Product counts across marketplace categories",
    "Jumlah produk pada setiap kategori pasar"
  )}
              </p>
            </div>
            <button
    type="button"
    onClick={() => navigate("/admin/marketplace")}
    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline"
  >
              <span>{bi("Manage Catalog", "Kelola Katalog")}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="h-64 w-full">
            {categoryChartData.length === 0 ? <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-slate-200 text-sm text-slate-500">
                {bi(
    "No marketplace products published yet.",
    "Belum ada produk pasar yang dipublikasikan."
  )}
              </div> : <ResponsiveContainer width="100%" height={256} minWidth={0}>
                <BarChart data={categoryChartData} margin={CHART_MARGIN}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="categoryLabel" tick={CATEGORY_AXIS_TICK} />
                  <YAxis allowDecimals={false} tick={AXIS_TICK} />
                  <Tooltip />
                  <Bar
    dataKey="listings"
    name={bi("Products", "Produk")}
    fill="#15803d"
    radius={[6, 6, 0, 0]}
  />
                </BarChart>
              </ResponsiveContainer>}
          </div>
        </section>
      </div>

      {
    /* Recent Platform Activity & Shortcuts */
  }
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-900">
              {bi("Recent Farmer Applications", "Pengajuan Petani Terbaru")}
            </h3>
            <button
    type="button"
    onClick={() => navigate("/admin/farmer-verification")}
    className="text-xs font-semibold text-emerald-800 hover:underline"
  >
              {bi("Verify Farmers", "Verifikasi Petani")}
            </button>
          </div>
          {!adminExtras?.recentFarmerApplications?.length ? <p className="text-sm text-slate-500">
              {bi("No farmer applications submitted yet.", "Belum ada pengajuan petani.")}
            </p> : <div className="divide-y divide-slate-100">
              {adminExtras.recentFarmerApplications.map((app) => <div key={app._id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-slate-900">{app.farmName}</div>
                    <div className="truncate text-xs text-slate-500">
                      {app.fullName} · {app.farmLocation}
                    </div>
                  </div>
                  <StatusText status={app.status} />
                </div>)}
            </div>}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-900">
              {bi("Recent Consultant Applications", "Pengajuan Konsultan Terbaru")}
            </h3>
            <button
    type="button"
    onClick={() => navigate("/admin/consultants")}
    className="text-xs font-semibold text-emerald-800 hover:underline"
  >
              {bi("Review Queue", "Periksa Antrean")}
            </button>
          </div>
          {!adminExtras?.recentApplications?.length ? <p className="text-sm text-slate-500">
              {bi("No consultant applications submitted yet.", "Belum ada pengajuan konsultan.")}
            </p> : <div className="divide-y divide-slate-100">
              {adminExtras.recentApplications.map((app) => <div key={app._id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-slate-900">{app.fullName}</div>
                    <div className="truncate text-xs text-slate-500">
                      {getLocalizedDemoText(app.expertiseArea, language)}
                    </div>
                  </div>
                  <StatusText status={app.status} />
                </div>)}
            </div>}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4">
          <h3 className="mb-4 font-display text-base font-semibold text-slate-900">
            {bi("Administrative Shortcuts", "Pintasan Administrasi")}
          </h3>
          <div className="space-y-2.5">
            <button
    type="button"
    onClick={() => navigate("/admin/farmer-verification")}
    className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-800 hover:border-emerald-700 hover:text-emerald-900"
  >
              <span>{bi("Farmer Verification Queue", "Antrean Verifikasi Petani")}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
    type="button"
    onClick={() => navigate("/admin/consultant-management")}
    className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-800 hover:border-emerald-700 hover:text-emerald-900"
  >
              <span>{bi("Manage Verified Consultants", "Kelola Konsultan Terverifikasi")}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
    type="button"
    onClick={() => navigate("/admin/consultations")}
    className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-800 hover:border-emerald-700 hover:text-emerald-900"
  >
              <span>{bi("Monitor Consultations", "Pantau Konsultasi")}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
    type="button"
    onClick={() => navigate("/admin/analytics")}
    className="flex w-full items-center justify-between rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900"
  >
              <span>{bi("Open Detailed Analytics", "Buka Analitik Terperinci")}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      </div>

      {
    /* Recent Field Observations */
  }
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-slate-900">
            {bi("Recent Platform Field Observations", "Observasi Lapangan Platform Terbaru")}
          </h3>
          <button
    type="button"
    onClick={() => navigate("/admin/crops")}
    className="text-xs font-semibold text-emerald-800 hover:underline"
  >
            {bi("Inspect Crops", "Lihat Tanaman")}
          </button>
        </div>
        {recentActivity.cropMonitoring.length === 0 ? <p className="text-sm text-slate-500">
            {bi("No field observations logged yet.", "Belum ada catatan observasi lapangan.")}
          </p> : <div className="divide-y divide-slate-100">
            {recentActivity.cropMonitoring.map((log) => {
    const cropObj = typeof log.cropId === "object" ? log.cropId : null;
    const farmObj = typeof log.farmId === "object" ? log.farmId : null;
    return <div key={log._id} className="flex items-start justify-between gap-4 py-3">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {cropObj ? `${cropObj.name} (${cropObj.variety})` : bi("Crop Inspection", "Inspeksi Tanaman")}
                    </div>
                    <div className="text-xs text-slate-500">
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
    </div>;
}
export {
  AdminDashboardPage
};

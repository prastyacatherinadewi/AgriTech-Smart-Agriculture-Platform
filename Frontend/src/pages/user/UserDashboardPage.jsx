import { useEffect, useState } from "react";
import {
  ArrowRight,
  Award,
  CloudSun,
  MessageSquare,
  Package,
  RefreshCw,
  ShoppingBag,
  ShoppingCart,
  Sprout,
  Star,
  Stethoscope,
  Tractor
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { StatusText } from "../../components/StatusText";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import {
  formatDateID,
  formatIDR,
  formatNumberID,
  formatPercent,
  formatTempC
} from "../../utils/formatters";
import {
  getLocalizedDemoText,
  getLocalizedForumPostTitle
} from "../../utils/demoContentLocalization";
import { translateWeatherCondition } from "../../utils/i18nHelpers";
import { getLocalizedProductName, getLocalizedProductUnit } from "../../utils/productLocalization";
function UserDashboardPage() {
  const { user, addToCart } = useAuth();
  const { bi, language, tEnum } = useLanguage();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addedId, setAddedId] = useState(null);
  const userTz = user?.regionLocation?.provinceCode || user?.region;
  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/dashboard");
      setData(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load dashboard.", "Gagal memuat dashboard.")
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void loadDashboard();
  }, []);
  if (loading) {
    return <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((n) => <div key={n} className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white" />)}
        </div>
        <div className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white" />
      </div>;
  }
  if (error || !data || !data.userDashboard) {
    return <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        <p className="font-semibold">
          {bi("Unable to load User Dashboard", "Gagal memuat Dashboard Pengguna")}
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
  const {
    latestProducts,
    recommendedConsultants = [],
    orderSummary,
    consultationSummary,
    weatherSnapshot,
    forumHighlights
  } = data.userDashboard;
  return <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            {bi(`Welcome back, ${user?.name}`, `Selamat datang kembali, ${user?.name}`)}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {user?.organization} · {user?.region} ·{" "}
            {bi(
    "Shop farm-direct produce, track orders, and consult verified agricultural experts",
    "Belanja hasil panen langsung dari petani, lacak pesanan, dan konsultasi dengan pakar pertanian terverifikasi"
  )}
          </p>
        </div>
        <button
    type="button"
    onClick={() => void loadDashboard()}
    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-emerald-700 hover:text-emerald-800"
  >
          <RefreshCw className="h-4 w-4" />
          <span>{bi("Refresh", "Segarkan")}</span>
        </button>
      </div>

      {
    /* KPI Summary Strip */
  }
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">
            {bi("Total Orders", "Total Pesanan")}
          </div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900">
            {formatNumberID(orderSummary.totalOrders, 0)}
          </div>
          <div className="mt-2 text-xs tabular-nums text-slate-600">
            {formatIDR(orderSummary.totalSpent)} {bi("total spent", "total belanja")}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">
            {bi("Pending Orders", "Pesanan Tertunda")}
          </div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-amber-700">
            {formatNumberID(orderSummary.pendingCount, 0)}
          </div>
          <div className="mt-2 text-xs tabular-nums text-slate-600">
            {formatNumberID(orderSummary.dispatchedCount, 0)}{" "}
            {bi("currently in transit", "sedang dalam pengiriman")}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">
            {bi("Completed Orders", "Pesanan Selesai")}
          </div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-emerald-800">
            {formatNumberID(orderSummary.deliveredCount, 0)}
          </div>
          <div className="mt-2">
            <button
    type="button"
    onClick={() => navigate("/user/order-history")}
    className="text-xs font-semibold text-emerald-800 hover:underline"
  >
              {bi("View Order History", "Lihat Riwayat Pesanan")}
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">
            {bi("Active Consultations", "Konsultasi Aktif")}
          </div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900">
            {formatNumberID(consultationSummary.activeCount ?? consultationSummary.openCount, 0)}
          </div>
          <div className="mt-2 text-xs tabular-nums text-slate-600">
            {formatNumberID(consultationSummary.totalConsultations, 0)} {bi("total", "total")} ·{" "}
            {formatNumberID(consultationSummary.approvedConsultantsCount, 0)}{" "}
            {bi("verified experts", "konsultan terverifikasi")}
          </div>
        </div>
      </div>

      {
    /* Role Upgrade & Consultant Privilege Cards */
  }
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-start gap-3">
            <Tractor className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
            <div>
              <div className="text-sm font-bold text-slate-900">
                {bi("Farmer Account Upgrade", "Peningkatan Akun Petani")}
              </div>
              <div className="mt-1 flex items-center gap-2 text-xs text-slate-600">
                <span>{bi("Status:", "Status:")}</span>
                <StatusText status={consultationSummary.farmerStatus || "not_applied"} />
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {bi(
    "Apply to register farms, monitor crops, and sell harvests in the Marketplace.",
    "Ajukan pendaftaran untuk mengelola lahan, memantau tanaman, dan menjual panen di Marketplace."
  )}
              </p>
            </div>
          </div>
          <button
    type="button"
    onClick={() => navigate("/user/applications?tab=farmer")}
    className="rounded-lg border border-emerald-700 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
  >
            {consultationSummary.farmerStatus === "pending" ? bi("View Application", "Lihat Pengajuan") : bi("Become a Farmer", "Daftar Jadi Petani")}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-start gap-3">
            <Award className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
            <div>
              <div className="text-sm font-bold text-slate-900">
                {bi("Consultant Privilege", "Hak Akses Konsultan")}
              </div>
              <div className="mt-1 flex items-center gap-2 text-xs text-slate-600">
                <span>{bi("Status:", "Status:")}</span>
                <StatusText status={consultationSummary.consultantStatus} />
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {consultationSummary.isConsultant ? bi(
    "Verified Consultant active. Open Consultant Center to manage requests.",
    "Konsultan Terverifikasi aktif. Buka Pusat Konsultan untuk mengelola permintaan."
  ) : bi(
    "Apply with agronomic credentials to advise farmers and buyers.",
    "Ajukan dengan kredensial agronomi untuk membimbing petani dan pembeli."
  )}
              </p>
            </div>
          </div>
          <button
    type="button"
    onClick={() => navigate(
      consultationSummary.isConsultant ? "/consultant/dashboard" : "/user/applications?tab=consultant"
    )}
    className="rounded-lg bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
  >
            {consultationSummary.isConsultant ? bi("Open Consultant Center", "Buka Pusat Konsultan") : consultationSummary.consultantStatus === "pending" ? bi("Track Application", "Pantau Pengajuan") : bi("Become a Consultant", "Jadi Konsultan")}
          </button>
        </div>
      </div>

      {
    /* Recommended Verified Consultants */
  }
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Stethoscope className="h-4 w-4 text-emerald-700" />
            <h3 className="font-display text-base font-semibold text-slate-900">
              {bi("Recommended Verified Consultants", "Rekomendasi Konsultan Terverifikasi")}
            </h3>
          </div>
          <button
    type="button"
    onClick={() => navigate("/user/consultations")}
    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline"
  >
            <span>{bi("Find All Experts", "Cari Semua Pakar")}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {recommendedConsultants.length === 0 ? <div className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
            {bi(
    "No verified consultants are currently available.",
    "Belum ada konsultan terverifikasi yang tersedia saat ini."
  )}
          </div> : <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {recommendedConsultants.map((c) => <div
    key={c.id}
    className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/50 p-4"
  >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-bold text-slate-900">{c.name}</div>
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-amber-700">
                      <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                      {c.averageRating > 0 ? formatNumberID(c.averageRating, 1) : bi("New", "Baru")}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-emerald-800">
                    {getLocalizedDemoText(c.expertiseArea, language)}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">
                    {c.region} · {formatNumberID(c.completedConsultationsCount, 0)}{" "}
                    {bi("completed", "selesai")}
                  </div>
                </div>
                <button
    type="button"
    onClick={() => navigate("/user/consultations")}
    className="mt-3 rounded-lg border border-emerald-700 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
  >
                  {bi("Request Consultation", "Ajukan Konsultasi")}
                </button>
              </div>)}
          </div>}
      </section>

      {
    /* Latest Marketplace Products */
  }
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-emerald-700" />
            <h3 className="font-display text-base font-semibold text-slate-900">
              {bi("Latest Marketplace Products", "Produk Marketplace Terbaru")}
            </h3>
          </div>
          <button
    type="button"
    onClick={() => navigate("/user/marketplace")}
    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline"
  >
            <span>{bi("Browse Full Catalog", "Lihat Katalog Lengkap")}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {latestProducts.length === 0 ? <div className="rounded-lg border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
            {bi(
    "No active marketplace products available right now.",
    "Belum ada produk marketplace aktif saat ini."
  )}
          </div> : <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {latestProducts.map((product) => {
    const localizedName = getLocalizedProductName(product, language);
    const localizedUnit = getLocalizedProductUnit(product.unit, language);
    return <div
      key={product._id}
      className="flex flex-col justify-between overflow-hidden rounded-lg border border-slate-200 bg-slate-50/40"
    >
                  {product.imageUrl ? <img
      src={product.imageUrl}
      alt={localizedName}
      referrerPolicy="no-referrer"
      className="h-36 w-full object-cover"
    /> : <div className="flex h-36 items-center justify-center bg-emerald-50 text-emerald-700">
                      <Sprout className="h-7 w-7" />
                    </div>}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="text-[11px] font-medium text-slate-500">
                        {tEnum("productCategory", product.category)}
                      </div>
                      <h4 className="mt-0.5 line-clamp-1 font-display text-sm font-bold text-slate-900">
                        {localizedName}
                      </h4>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="font-mono text-sm font-bold tabular-nums text-slate-900">
                        {formatIDR(product.price)}
                        <span className="text-[11px] font-normal text-slate-500">
                          /{localizedUnit}
                        </span>
                      </div>
                      <button
      type="button"
      onClick={() => {
        addToCart(product, 1);
        setAddedId(product._id);
        window.setTimeout(() => setAddedId(null), 1200);
      }}
      className="inline-flex items-center gap-1 rounded-md bg-emerald-800 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900"
    >
                        <ShoppingCart className="h-3 w-3" />
                        <span>
                          {addedId === product._id ? bi("Added", "Ditambah") : bi("Add", "Tambah")}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>;
  })}
          </div>}
      </section>

      {
    /* Orders & Consultations Summary */
  }
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-emerald-700" />
              <h3 className="font-display text-base font-semibold text-slate-900">
                {bi("Recent Orders", "Pesanan Terbaru")}
              </h3>
            </div>
            <button
    type="button"
    onClick={() => navigate("/user/orders")}
    className="text-xs font-semibold text-emerald-800 hover:underline"
  >
              {bi("My Orders", "Pesanan Saya")}
            </button>
          </div>
          {orderSummary.recentOrders.length === 0 ? <div className="rounded-lg border border-dashed border-slate-200 p-6 text-center">
              <p className="text-sm font-semibold text-slate-800">
                {bi("No orders placed yet", "Belum ada pesanan dibuat")}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {bi(
    "Explore farm-direct produce and tools in the Marketplace to place your first order.",
    "Jelajahi hasil panen langsung dari petani dan alat tani di Marketplace."
  )}
              </p>
              <button
    type="button"
    onClick={() => navigate("/user/marketplace")}
    className="mt-3 rounded-lg bg-emerald-800 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900"
  >
                {bi("Explore Marketplace", "Jelajahi Marketplace")}
              </button>
            </div> : <div className="divide-y divide-slate-100">
              {orderSummary.recentOrders.map((order) => <div key={order._id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <div className="font-mono text-xs font-semibold text-slate-900">
                      {order.orderNumber}
                    </div>
                    <div className="text-xs text-slate-500">
                      {formatNumberID(order.items.length, 0)} {bi("item(s)", "produk")} ·{" "}
                      <span className="font-mono tabular-nums">
                        {formatDateID(order.createdAt, userTz)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold tabular-nums text-slate-900">
                      {formatIDR(order.totalAmount)}
                    </span>
                    <StatusText status={order.status} />
                  </div>
                </div>)}
            </div>}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-emerald-700" />
              <h3 className="font-display text-base font-semibold text-slate-900">
                {bi("My Recent Consultations", "Konsultasi Terbaru Saya")}
              </h3>
            </div>
            <button
    type="button"
    onClick={() => navigate("/user/my-consultations")}
    className="text-xs font-semibold text-emerald-800 hover:underline"
  >
              {bi("View All", "Lihat Semua")}
            </button>
          </div>
          {consultationSummary.recentConsultations.length === 0 ? <div className="rounded-lg border border-dashed border-slate-200 p-6 text-center">
              <p className="text-sm font-semibold text-slate-800">
                {bi("No consultations yet", "Belum ada konsultasi")}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {bi(
    "Ask verified agricultural consultants about soil, cultivation, or crop protection.",
    "Tanyakan ke konsultan pertanian terverifikasi tentang tanah, budidaya, atau perlindungan tanaman."
  )}
              </p>
              <button
    type="button"
    onClick={() => navigate("/user/consultations")}
    className="mt-3 rounded-lg bg-emerald-800 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900"
  >
                {bi("Start Consultation", "Mulai Konsultasi")}
              </button>
            </div> : <div className="divide-y divide-slate-100">
              {consultationSummary.recentConsultations.map((c) => <div key={c._id} className="flex items-start justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-slate-900">
                      {getLocalizedDemoText(c.topic, language)}
                    </div>
                    <div className="text-xs text-slate-500">
                      {tEnum("consultationCategory", c.category)} · {c.consultantName}
                    </div>
                  </div>
                  <StatusText status={c.status} />
                </div>)}
            </div>}
        </section>
      </div>

      {
    /* Weather Info & Community Highlights */
  }
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="mb-3 flex items-center gap-2">
            <CloudSun className="h-4 w-4 text-emerald-700" />
            <h3 className="font-display text-base font-semibold text-slate-900">
              {bi("Regional Agricultural Weather", "Cuaca Pertanian Wilayah")} (
              {weatherSnapshot?.region || user?.region})
            </h3>
          </div>
          {weatherSnapshot ? <div className="space-y-3">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="font-mono text-3xl font-bold tabular-nums text-slate-900">
                    {formatTempC(weatherSnapshot.temperatureC)}
                  </span>
                  <span className="ml-2 text-sm text-slate-600">
                    {translateWeatherCondition(weatherSnapshot.condition, language)}
                  </span>
                </div>
                <span className="font-mono text-xs text-slate-500">
                  {formatPercent(weatherSnapshot.humidityPct)} {bi("humidity", "kelembapan")}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2 border-t border-slate-100 pt-3 text-center text-xs">
                {weatherSnapshot.forecast.slice(0, 5).map((day) => {
    const localizedDay = (/* @__PURE__ */ new Date(`${day.dateISO}T12:00:00Z`)).toLocaleDateString(
      language === "id" ? "id-ID" : "en-GB",
      { weekday: "short" }
    );
    return <div key={day.dateISO} className="rounded-lg bg-slate-50 p-2">
                      <div className="font-semibold text-slate-700">
                        {localizedDay || day.dayLabel}
                      </div>
                      <div className="mt-1 font-mono font-bold text-slate-900">
                        {formatNumberID(day.tempHighC, 0)}°C
                      </div>
                      <div className="truncate text-[11px] text-slate-500">
                        {translateWeatherCondition(day.condition, language)}
                      </div>
                    </div>;
  })}
              </div>
            </div> : <p className="text-sm text-slate-500">
              {bi(
    "Regional weather summary is not available yet.",
    "Ringkasan cuaca wilayah belum tersedia saat ini."
  )}
            </p>}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-emerald-700" />
              <h3 className="font-display text-base font-semibold text-slate-900">
                {bi("Community Forum Highlights", "Sorotan Forum Komunitas")}
              </h3>
            </div>
            <button
    type="button"
    onClick={() => navigate("/user/community")}
    className="text-xs font-semibold text-emerald-800 hover:underline"
  >
              {bi("Open Forum", "Buka Forum")}
            </button>
          </div>
          {forumHighlights.length === 0 ? <p className="text-sm text-slate-500">
              {bi("No community discussions posted yet.", "Belum ada diskusi komunitas.")}
            </p> : <div className="divide-y divide-slate-100">
              {forumHighlights.map((post) => <div key={post._id} className="py-3">
                  <div className="text-xs text-slate-500">
                    {tEnum("forumCategory", post.category)} · {post.authorName} ·{" "}
                    {formatNumberID(post.comments.length, 0)} {bi("replies", "balasan")}
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-slate-900">
                    {getLocalizedForumPostTitle(post, language)}
                  </div>
                </div>)}
            </div>}
        </section>
      </div>
    </div>;
}
export {
  UserDashboardPage
};

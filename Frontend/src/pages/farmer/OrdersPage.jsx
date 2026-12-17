import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Modal } from "../../components/Modal";
import { StatusText } from "../../components/StatusText";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import { getLocalizedDemoText } from "../../utils/demoContentLocalization";
import { formatDateID, formatIDR, formatNumberID } from "../../utils/formatters";
import {
  getLocalizedOrderItemName,
  getLocalizedProductUnit
} from "../../utils/productLocalization";
const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Dispatched",
  "Delivered",
  "Cancelled"
];
function OrdersPage({ defaultScope = "all", historyOnly = false }) {
  const { user, refreshUnreadCount } = useAuth();
  const { bi, tEnum, language } = useLanguage();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [scope, setScope] = useState(defaultScope);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  useEffect(() => {
    setScope(defaultScope);
  }, [defaultScope]);
  const loadOrders = async () => {
    setLoading(true);
    setError("");
    try {
      const query = user?.role === "farmer" && scope !== "all" ? `?scope=${scope}` : "";
      const res = await apiRequest(`/marketplace/orders${query}`);
      const list = historyOnly ? res.orders.filter((o) => o.status === "Delivered" || o.status === "Cancelled") : res.orders;
      setOrders(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : bi("Unable to load orders.", "Gagal memuat pesanan."));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void loadOrders();
  }, [scope, historyOnly]);
  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingOrderId(orderId);
    setError("");
    try {
      await apiRequest(`/marketplace/orders/${orderId}/status`, {
        method: "PATCH",
        body: { status: nextStatus }
      });
      setCancelTarget(null);
      await Promise.all([loadOrders(), refreshUnreadCount()]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to update order status.", "Gagal memperbarui status pesanan.")
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };
  const title = historyOnly ? user?.role === "farmer" ? bi("Sales History", "Riwayat Penjualan") : bi("Order History", "Riwayat Pesanan") : user?.role === "admin" ? bi("Order Management", "Manajemen Pesanan") : user?.role === "user" ? bi("My Orders", "Pesanan Saya") : bi("Marketplace Orders", "Pesanan Marketplace");
  const subtitle = historyOnly ? user?.role === "farmer" ? bi(
    "Archive of completed and cancelled buyer sales in Indonesian Rupiah (Rp).",
    "Arsip penjualan selesai dan dibatalkan dalam Rupiah (Rp)."
  ) : bi(
    "Archive of your delivered and cancelled marketplace purchases.",
    "Arsip pembelian marketplace yang telah selesai atau dibatalkan."
  ) : user?.role === "admin" ? bi(
    "Monitor all Indonesian buyer orders and farmer fulfillment statuses.",
    "Pantau seluruh pesanan pembeli di Indonesia dan status pemenuhan petani."
  ) : user?.role === "user" ? bi(
    "Track purchase orders you placed from AgriTech Indonesian farmers.",
    "Lacak pesanan pembelian Anda dari petani AgriTech Indonesia."
  ) : bi(
    "Manage incoming buyer orders for your farm products and track your own purchases.",
    "Kelola pesanan masuk untuk produk pertanian Anda serta lacak pembelian Anda."
  );
  const formatShippingLine = (addr) => {
    const adminParts = [
      addr.villageName ? `Ds./Kel. ${addr.villageName}` : "",
      addr.districtName ? `Kec. ${addr.districtName}` : "",
      addr.regencyName || addr.city || "",
      addr.provinceName || addr.region || "",
      addr.postalCode || "",
      addr.country || "Indonesia"
    ].filter(Boolean);
    return `${addr.recipientName} · ${addr.street}, ${adminParts.join(", ")} · ${addr.phone}`;
  };
  return <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-600">{subtitle}</p>
        </div>

        {user?.role === "farmer" ? <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
            {[
    { id: "all", label: bi("All Orders", "Semua Pesanan") },
    { id: "incoming", label: bi("Incoming Sales", "Penjualan Masuk") },
    { id: "purchases", label: bi("My Purchases", "Pembelian Saya") }
  ].map((tab) => <button
    key={tab.id}
    type="button"
    onClick={() => setScope(tab.id)}
    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${scope === tab.id ? "bg-emerald-800 text-white" : "text-slate-600 hover:text-slate-900"}`}
  >
                {tab.label}
              </button>)}
          </div> : null}
      </div>

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div> : null}

      {loading ? <div className="space-y-4">
          {[1, 2].map((i) => <div key={i} className="h-44 animate-pulse rounded-xl border border-slate-200 bg-white" />)}
        </div> : orders.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-900">
            {bi("No orders yet", "Belum ada pesanan")}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {bi(
    "Browse the Marketplace to add agricultural goods to your cart and place an order.",
    "Jelajahi Marketplace untuk menambahkan produk pertanian ke keranjang Anda."
  )}
          </p>
          {user?.role !== "admin" ? <button
    type="button"
    onClick={() => navigate(user?.role === "user" ? "/user/marketplace" : "/farmer/marketplace")}
    className="mt-4 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
  >
              {bi("Browse Marketplace", "Jelajahi Marketplace")}
            </button> : null}
        </div> : <div className="space-y-4">
          {orders.map((order) => {
    const isSeller = order.items.some((item) => item.sellerId === user?.id);
    const canFulfill = user?.role === "admin" || isSeller;
    const canBuyerCancel = order.buyerId === user?.id && order.status === "Pending" && !canFulfill;
    return <article key={order._id} className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <div className="font-mono text-sm font-bold text-slate-900">
                      {order.orderNumber}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {bi("Buyer", "Pembeli")}: {order.buyerName} · {bi("Placed", "Dibuat")}{" "}
                      <span className="font-mono tabular-nums">
                        {formatDateID(order.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <StatusText status={order.status} />
                    <div className="font-mono text-lg font-bold tabular-nums text-slate-900">
                      {formatIDR(order.totalAmount)}
                    </div>
                  </div>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="text-xs text-slate-500">
                      <tr>
                        <th className="pb-2 font-medium">{bi("Product", "Produk")}</th>
                        <th className="pb-2 text-right font-medium">{bi("Qty", "Jumlah")}</th>
                        <th className="pb-2 text-right font-medium">{bi("Unit Price", "Harga Satuan")}</th>
                        <th className="pb-2 text-right font-medium">{bi("Subtotal", "Subtotal")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {order.items.map((item, idx) => <tr key={idx}>
                          <td className="py-2 font-medium text-slate-800">
                            {getLocalizedOrderItemName(item.productName, language)}
                          </td>
                          <td className="py-2 text-right font-mono text-xs tabular-nums text-slate-600">
                            {formatNumberID(item.quantity)} ×{" "}
                            {getLocalizedProductUnit(item.unit, language)}
                          </td>
                          <td className="py-2 text-right font-mono text-xs tabular-nums text-slate-600">
                            {formatIDR(item.unitPrice)}
                          </td>
                          <td className="py-2 text-right font-mono text-xs font-semibold tabular-nums text-slate-900">
                            {formatIDR(item.subtotal)}
                          </td>
                        </tr>)}
                    </tbody>
                  </table>
                  <div className="mt-3 flex flex-wrap items-center justify-end gap-4 border-t border-slate-100 pt-3 text-xs text-slate-600">
                    <span>
                      {bi("Items Subtotal", "Subtotal Produk")}:{" "}
                      <strong className="font-mono tabular-nums text-slate-900">
                        {formatIDR(order.subtotalAmount ?? order.totalAmount)}
                      </strong>
                    </span>
                    {typeof order.shippingFee === "number" && order.shippingFee > 0 ? <span>
                        {bi("Shipping", "Ongkos Kirim")}:{" "}
                        <strong className="font-mono tabular-nums text-slate-900">
                          {formatIDR(order.shippingFee)}
                        </strong>
                      </span> : null}
                    <span>
                      {bi("Total", "Total")}:{" "}
                      <strong className="font-mono tabular-nums text-emerald-900">
                        {formatIDR(order.totalAmount)}
                      </strong>
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 text-xs text-slate-600">
                  <div className="space-y-1">
                    <div>
                      <span className="font-semibold text-slate-800">
                        {bi("Delivery", "Pengiriman")}:{" "}
                      </span>
                      {formatShippingLine(order.shippingAddress)}
                    </div>
                    {order.shippingServiceLabel || order.paymentMethodLabel ? <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-500">
                        {order.shippingServiceLabel ? <span>
                            <strong className="text-slate-700">
                              {bi("Courier", "Kurir")}:
                            </strong>{" "}
                            {order.shippingServiceLabel}
                            {order.shippingEta ? ` (${order.shippingEta})` : ""}
                          </span> : null}
                        {order.paymentMethodLabel ? <span>
                            <strong className="text-slate-700">
                              {bi("Payment", "Pembayaran")}:
                            </strong>{" "}
                            {order.paymentMethodLabel}
                            {order.paymentStatus ? ` · ${order.paymentStatus === "Confirmed (Simulated)" ? bi("Confirmed (Simulated)", "Terkonfirmasi (Simulasi)") : order.paymentStatus === "Cash on Delivery" ? bi("Cash on Delivery", "Bayar di Tempat (COD)") : order.paymentStatus === "Awaiting Confirmation" ? bi("Awaiting Confirmation", "Menunggu Konfirmasi") : order.paymentStatus}` : ""}
                          </span> : null}
                      </div> : null}
                    {order.paymentReferenceNote ? <div className="text-slate-500">
                        {bi("Payment Ref", "Ref Pembayaran")}: {order.paymentReferenceNote}
                      </div> : null}
                    {order.notes ? <div className="text-slate-500">
                        {bi("Note", "Catatan")}: {getLocalizedDemoText(order.notes, language)}
                      </div> : null}
                  </div>

                  {canFulfill && order.status !== "Cancelled" ? <div className="flex items-center gap-2">
                      <label className="font-medium text-slate-700">
                        {bi("Update Status", "Perbarui Status")}:
                      </label>
                      <select
      value={order.status}
      disabled={updatingOrderId === order._id}
      onChange={(e) => void handleStatusChange(order._id, e.target.value)}
      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-emerald-700 focus:outline-none disabled:opacity-50"
    >
                        {ORDER_STATUSES.map((st) => <option key={st} value={st}>
                            {tEnum("orderStatus", st)}
                          </option>)}
                      </select>
                    </div> : canBuyerCancel ? <button
      type="button"
      disabled={updatingOrderId === order._id}
      onClick={() => setCancelTarget(order)}
      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
    >
                      {updatingOrderId === order._id ? bi("Cancelling...", "Membatalkan...") : bi("Cancel Order", "Batalkan Pesanan")}
                    </button> : null}
                </div>
              </article>;
  })}
        </div>}

      <Modal
    open={Boolean(cancelTarget)}
    onClose={() => setCancelTarget(null)}
    title={bi("Cancel Order", "Batalkan Pesanan")}
    subtitle={cancelTarget?.orderNumber}
  >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            {bi(
    "Are you sure you want to cancel this pending order? Reserved product stock will be restored.",
    "Apakah Anda yakin ingin membatalkan pesanan tertunda ini? Stok produk yang dipesan akan dikembalikan."
  )}
          </p>
          <div className="flex justify-end gap-3">
            <button
    type="button"
    onClick={() => setCancelTarget(null)}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
  >
              {bi("Keep Order", "Pertahankan Pesanan")}
            </button>
            <button
    type="button"
    disabled={Boolean(updatingOrderId)}
    onClick={() => cancelTarget && void handleStatusChange(cancelTarget._id, "Cancelled")}
    className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60"
  >
              {updatingOrderId ? bi("Cancelling...", "Membatalkan...") : bi("Confirm Cancel", "Konfirmasi Pembatalan")}
            </button>
          </div>
        </div>
      </Modal>
    </div>;
}
export {
  OrdersPage
};

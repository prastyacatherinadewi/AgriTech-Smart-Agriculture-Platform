import { useEffect, useMemo, useRef, useState } from "react";
import { MapPin, Minus, Plus, Trash2 } from "lucide-react";
import {
  createEmptyIndonesiaRegion,
  IndonesiaRegionPicker
} from "./IndonesiaRegionPicker";
import { Modal } from "./Modal";
import { useAuth } from "../hooks/useAuth";
import { useLanguage } from "../hooks/useLanguage";
import { apiRequest } from "../services/api";
import {
  getPaymentOption,
  getShippingOption,
  INDONESIAN_PAYMENT_OPTIONS,
  INDONESIAN_SHIPPING_OPTIONS
} from "../utils/checkoutOptions";
import { formatIDR, formatIndonesiaRegionText, formatNumberID } from "../utils/formatters";
import { getLocalizedProductName, getLocalizedProductUnit } from "../utils/productLocalization";
function CartDrawer({ open, onClose, onOrderPlaced }) {
  const {
    user,
    cart,
    updateCartQuantity,
    removeFromCart,
    removeItemsFromCart,
    refreshUnreadCount
  } = useAuth();
  const { t, bi, language } = useLanguage();
  const [selectedIds, setSelectedIds] = useState(
    () => cart.map((item) => item.product._id)
  );
  const knownCartIdsRef = useRef(cart.map((item) => item.product._id));
  useEffect(() => {
    const currentIds = cart.map((c) => c.product._id);
    const prevKnown = knownCartIdsRef.current;
    const newlyAdded = currentIds.filter((id) => !prevKnown.includes(id));
    knownCartIdsRef.current = currentIds;
    setSelectedIds((prev) => {
      const kept = prev.filter((id) => currentIds.includes(id));
      const next = Array.from(/* @__PURE__ */ new Set([...kept, ...newlyAdded]));
      if (next.length === prev.length && next.every((id, idx) => id === prev[idx])) {
        return prev;
      }
      return next;
    });
  }, [cart]);
  const selectedItems = useMemo(
    () => cart.filter((item) => selectedIds.includes(item.product._id)),
    [cart, selectedIds]
  );
  const allSelected = cart.length > 0 && selectedItems.length === cart.length;
  const savedList = useMemo(() => user?.savedAddresses || [], [user?.savedAddresses]);
  const [selectedSavedId, setSelectedSavedId] = useState("");
  const [recipientName, setRecipientName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [regionLocation, setRegionLocation] = useState(
    () => createEmptyIndonesiaRegion(user?.regionLocation || null)
  );
  const [shippingMethod, setShippingMethod] = useState(INDONESIAN_SHIPPING_OPTIONS[0].code);
  const [paymentMethod, setPaymentMethod] = useState(INDONESIAN_PAYMENT_OPTIONS[0].code);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const didInitSavedRef = useRef(false);
  useEffect(() => {
    if (!open) {
      didInitSavedRef.current = false;
      return;
    }
    if (didInitSavedRef.current || savedList.length === 0) return;
    const def = savedList.find((a) => a.isDefault) || savedList[0];
    if (def) {
      didInitSavedRef.current = true;
      setSelectedSavedId(def.id || "");
      setRecipientName(def.recipientName || "");
      setPhone(def.phone || "");
      setRegionLocation(createEmptyIndonesiaRegion(def));
    }
  }, [open, savedList]);
  const handleSavedChange = (id) => {
    setSelectedSavedId(id);
    if (!id) {
      setRecipientName(user?.name || "");
      setPhone(user?.phone || "");
      setRegionLocation(createEmptyIndonesiaRegion(user?.regionLocation || null));
      return;
    }
    const found = savedList.find((a) => a.id === id);
    if (found) {
      setRecipientName(found.recipientName);
      setPhone(found.phone);
      setRegionLocation(createEmptyIndonesiaRegion(found));
    }
  };
  const selectedShipping = getShippingOption(shippingMethod);
  const selectedPayment = getPaymentOption(paymentMethod);
  const subtotal = selectedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const shippingFee = selectedItems.length > 0 ? selectedShipping.fee : 0;
  const grandTotal = subtotal + shippingFee;
  const handleCheckout = async (e) => {
    e.preventDefault();
    if (selectedItems.length === 0) {
      setError(
        bi("Select at least one cart item to checkout.", "Pilih minimal satu item untuk checkout.")
      );
      return;
    }
    setError("");
    if (!regionLocation.provinceCode || !regionLocation.regencyCode || !regionLocation.districtCode) {
      setError(
        bi(
          "Please select Province, Regency/City, and District for Indonesian shipping.",
          "Silakan pilih Provinsi, Kabupaten/Kota, dan Kecamatan untuk pengiriman Indonesia."
        )
      );
      return;
    }
    if (!regionLocation.detailAddress?.trim()) {
      setError(bi("Detailed street address is required.", "Alamat jalan lengkap wajib diisi."));
      return;
    }
    setSubmitting(true);
    try {
      const checkedOutIds = selectedItems.map((i) => i.product._id);
      await apiRequest("/marketplace/orders", {
        method: "POST",
        body: {
          items: selectedItems.map((item) => ({
            productId: item.product._id,
            quantity: item.quantity
          })),
          shippingMethod,
          paymentMethod,
          shippingAddress: {
            recipientName: recipientName || user?.name,
            phone,
            country: "Indonesia",
            provinceCode: regionLocation.provinceCode,
            provinceName: regionLocation.provinceName,
            regencyCode: regionLocation.regencyCode,
            regencyName: regionLocation.regencyName,
            districtCode: regionLocation.districtCode,
            districtName: regionLocation.districtName,
            villageCode: regionLocation.villageCode || "",
            villageName: regionLocation.villageName || "",
            postalCode: regionLocation.postalCode || "",
            street: regionLocation.detailAddress.trim(),
            city: regionLocation.regencyName,
            region: formatIndonesiaRegionText(regionLocation)
          },
          notes
        }
      });
      removeItemsFromCart(checkedOutIds);
      setNotes("");
      await refreshUnreadCount();
      onClose();
      onOrderPlaced();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to place order.", "Gagal membuat pesanan.")
      );
    } finally {
      setSubmitting(false);
    }
  };
  return <Modal
    open={open}
    onClose={onClose}
    title={bi("Marketplace Cart & Checkout", "Keranjang & Checkout Marketplace")}
    subtitle={bi(
      "Select items, pick Indonesian shipping & payment, and confirm delivery details.",
      "Pilih item, tentukan pengiriman & pembayaran Indonesia, lalu konfirmasi pengiriman."
    )}
    maxWidthClass="max-w-2xl"
  >
      {cart.length === 0 ? <div className="py-8 text-center text-sm text-slate-500">{t("cart.empty")}</div> : <div className="space-y-5">
          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800">
            <label className="flex cursor-pointer items-center gap-2">
              <input
    type="checkbox"
    checked={allSelected}
    onChange={() => setSelectedIds(allSelected ? [] : cart.map((item) => item.product._id))}
    className="h-4 w-4 rounded border-slate-300 text-emerald-700"
  />
              <span>
                {bi("Select All", "Pilih Semua")} ({selectedItems.length}/{cart.length})
              </span>
            </label>
          </div>

          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
            {cart.map(({ product, quantity }) => {
    const checked = selectedIds.includes(product._id);
    return <div
      key={product._id}
      className="flex flex-wrap items-center justify-between gap-3 p-4"
    >
                  <div className="flex min-w-0 flex-1 items-start gap-2.5">
                    <input
      type="checkbox"
      checked={checked}
      onChange={() => setSelectedIds(
        (prev) => prev.includes(product._id) ? prev.filter((id) => id !== product._id) : [...prev, product._id]
      )}
      className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-700"
    />
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-slate-900">
                        {getLocalizedProductName(product, language)}
                      </div>
                      <div className="font-mono text-xs tabular-nums text-slate-500">
                        {formatIDR(product.price)} / {getLocalizedProductUnit(product.unit, language)} ·{" "}
                        {formatNumberID(product.stockQuantity)} {t("cart.inStock")}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
      type="button"
      onClick={() => updateCartQuantity(product._id, quantity - 1)}
      className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
      aria-label={bi("Decrease quantity", "Kurangi jumlah")}
    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center font-mono text-sm font-semibold tabular-nums">
                      {quantity}
                    </span>
                    <button
      type="button"
      onClick={() => updateCartQuantity(product._id, quantity + 1)}
      className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
      aria-label={bi("Increase quantity", "Tambah jumlah")}
    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <button
      type="button"
      onClick={() => removeFromCart(product._id)}
      className="ml-2 rounded-md p-1.5 text-red-600 hover:bg-red-50"
      aria-label={bi("Remove item", "Hapus item")}
    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>;
  })}
          </div>

          <form onSubmit={handleCheckout} className="space-y-4">
            {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
                {error}
              </div> : null}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {bi("Shipping Courier (Est.)", "Jasa Pengiriman (Estimasi)")}
                </label>
                <select
    value={shippingMethod}
    onChange={(e) => setShippingMethod(e.target.value)}
    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-emerald-700 focus:outline-none"
  >
                  {INDONESIAN_SHIPPING_OPTIONS.map((opt) => <option key={opt.code} value={opt.code}>
                      {bi(opt.nameEn, opt.nameId)} ({formatIDR(opt.fee)})
                    </option>)}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {bi("Payment Method", "Metode Pembayaran")}
                </label>
                <select
    value={paymentMethod}
    onChange={(e) => setPaymentMethod(e.target.value)}
    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-emerald-700 focus:outline-none"
  >
                  {INDONESIAN_PAYMENT_OPTIONS.map((opt) => <option key={opt.code} value={opt.code}>
                      {bi(opt.nameEn, opt.nameId)}
                    </option>)}
                </select>
              </div>
            </div>

            <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-950">
              {bi(selectedPayment.instructionEn, selectedPayment.instructionId)}
            </div>

            {savedList.length > 0 ? <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                  <span>{t("cart.useSavedAddress")}</span>
                </label>
                <select
    value={selectedSavedId}
    onChange={(e) => handleSavedChange(e.target.value)}
    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-emerald-700 focus:outline-none"
  >
                  <option value="">{t("cart.enterNewAddress")}</option>
                  {savedList.map((addr) => <option key={addr.id} value={addr.id}>
                      {addr.label} — {addr.recipientName} ({formatIndonesiaRegionText(addr)})
                    </option>)}
                </select>
              </div> : null}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {t("profile.recipientName")}
                </label>
                <input
    type="text"
    required
    value={recipientName}
    onChange={(e) => setRecipientName(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {t("profile.phone")}
                </label>
                <input
    type="text"
    required
    value={phone}
    onChange={(e) => setPhone(e.target.value)}
    placeholder="+62 812-3456-7890"
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
              </div>
            </div>

            <IndonesiaRegionPicker
    idPrefix="drawer-checkout"
    value={regionLocation}
    onChange={setRegionLocation}
    includeVillage
    showAddressDetails
    requireDistrict
    requireAddressDetails
    compact
  />

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {t("cart.orderNotes")}
              </label>
              <input
    type="text"
    value={notes}
    onChange={(e) => setNotes(e.target.value)}
    placeholder={bi(
      "Delivery schedule or receiving instructions",
      "Jadwal pengiriman atau catatan penerima"
    )}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
            </div>

            <div className="space-y-1 rounded-lg bg-slate-50 px-4 py-3 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>{t("cart.subtotal")}</span>
                <span className="font-mono font-semibold">{formatIDR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>{bi("Estimated Shipping", "Estimasi Ongkos Kirim")}</span>
                <span className="font-mono font-semibold">{formatIDR(shippingFee)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-1 text-sm font-bold text-emerald-950">
                <span>{t("cart.total")}</span>
                <span className="font-mono">{formatIDR(grandTotal)}</span>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
    type="button"
    onClick={onClose}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
  >
                {bi("Keep Browsing", "Lanjut Belanja")}
              </button>
              <button
    type="submit"
    disabled={submitting || selectedItems.length === 0}
    className="rounded-lg bg-emerald-800 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
                {submitting ? t("cart.placingOrder") : t("cart.placeOrder")}
              </button>
            </div>
          </form>
        </div>}
    </Modal>;
}
export {
  CartDrawer
};

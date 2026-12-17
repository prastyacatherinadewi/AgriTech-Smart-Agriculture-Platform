import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  MapPin,
  Minus,
  Plus,
  ReceiptText,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  Truck
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  createEmptyIndonesiaRegion,
  IndonesiaRegionPicker
} from "../../components/IndonesiaRegionPicker";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import {
  getPaymentOption,
  getShippingOption,
  INDONESIAN_PAYMENT_OPTIONS,
  INDONESIAN_SHIPPING_OPTIONS
} from "../../utils/checkoutOptions";
import { formatIDR, formatIndonesiaRegionText, formatNumberID } from "../../utils/formatters";
import { getLocalizedProductName, getLocalizedProductUnit } from "../../utils/productLocalization";
function MyCartPage() {
  const {
    user,
    cart,
    updateCartQuantity,
    removeFromCart,
    removeItemsFromCart,
    refreshUnreadCount
  } = useAuth();
  const { t, bi, tEnum, language } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const workspacePrefix = location.pathname.startsWith("/consultant") ? "/consultant" : location.pathname.startsWith("/farmer") || user?.role === "farmer" ? "/farmer" : "/user";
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
      const stillPresent = prev.filter((id) => currentIds.includes(id));
      const next = Array.from(/* @__PURE__ */ new Set([...stillPresent, ...newlyAdded]));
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
  const toggleSelectItem = (productId) => {
    setSelectedIds(
      (prev) => prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };
  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(cart.map((item) => item.product._id));
    }
  };
  const handleRemoveSelected = () => {
    if (selectedIds.length === 0) return;
    removeItemsFromCart(selectedIds);
    setSelectedIds([]);
  };
  const [step, setStep] = useState(1);
  const savedList = useMemo(() => user?.savedAddresses || [], [user?.savedAddresses]);
  const [selectedSavedId, setSelectedSavedId] = useState("");
  const [recipientName, setRecipientName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [regionLocation, setRegionLocation] = useState(
    () => createEmptyIndonesiaRegion(user?.regionLocation || null)
  );
  const [shippingMethod, setShippingMethod] = useState(
    INDONESIAN_SHIPPING_OPTIONS[0].code
  );
  const [paymentMethod, setPaymentMethod] = useState(
    INDONESIAN_PAYMENT_OPTIONS[0].code
  );
  const [paymentReferenceNote, setPaymentReferenceNote] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const didInitSavedRef = useRef(false);
  useEffect(() => {
    if (didInitSavedRef.current || savedList.length === 0) return;
    const def = savedList.find((a) => a.isDefault) || savedList[0];
    if (def) {
      didInitSavedRef.current = true;
      setSelectedSavedId(def.id || "");
      setRecipientName(def.recipientName || "");
      setPhone(def.phone || "");
      setRegionLocation(createEmptyIndonesiaRegion(def));
    }
  }, [savedList]);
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
  const itemsSubtotal = selectedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const shippingFee = selectedItems.length > 0 ? selectedShipping.fee : 0;
  const grandTotal = itemsSubtotal + shippingFee;
  const validateAddressStep = () => {
    if (!recipientName.trim() || !phone.trim()) {
      setError(
        bi(
          "Recipient name and phone / WhatsApp number are required.",
          "Nama penerima dan nomor telepon / WhatsApp wajib diisi."
        )
      );
      return false;
    }
    if (!regionLocation.provinceCode || !regionLocation.regencyCode || !regionLocation.districtCode) {
      setError(
        bi(
          "Please select Province, Regency/City, and District for Indonesian delivery.",
          "Silakan pilih Provinsi, Kabupaten/Kota, dan Kecamatan untuk pengiriman Indonesia."
        )
      );
      return false;
    }
    if (!regionLocation.detailAddress?.trim()) {
      setError(bi("Detailed street address is required.", "Alamat jalan lengkap wajib diisi."));
      return false;
    }
    return true;
  };
  const handleGoToStep = (targetStep) => {
    setError("");
    if (targetStep > 1 && !validateAddressStep()) {
      setStep(1);
      return;
    }
    setStep(targetStep);
  };
  const handleCheckout = async (e) => {
    e.preventDefault();
    if (selectedItems.length === 0) {
      setError(
        bi(
          "Select at least one cart item before placing an order.",
          "Pilih minimal satu produk di keranjang sebelum checkout."
        )
      );
      return;
    }
    setError("");
    if (!validateAddressStep()) {
      setStep(1);
      return;
    }
    setSubmitting(true);
    try {
      const checkedOutIds = selectedItems.map((item) => item.product._id);
      await apiRequest("/marketplace/orders", {
        method: "POST",
        body: {
          items: selectedItems.map((item) => ({
            productId: item.product._id,
            quantity: item.quantity
          })),
          shippingMethod,
          paymentMethod,
          paymentReferenceNote,
          shippingAddress: {
            recipientName: recipientName.trim() || user?.name,
            phone: phone.trim(),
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
      setSelectedIds([]);
      await refreshUnreadCount();
      navigate(`${workspacePrefix}/orders`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to place order.", "Gagal membuat pesanan.")
      );
    } finally {
      setSubmitting(false);
    }
  };
  const stepsMeta = [
    {
      num: 1,
      label: bi("1. Address", "1. Alamat"),
      icon: MapPin
    },
    {
      num: 2,
      label: bi("2. Shipping", "2. Pengiriman"),
      icon: Truck
    },
    {
      num: 3,
      label: bi("3. Payment", "3. Pembayaran"),
      icon: CreditCard
    },
    {
      num: 4,
      label: bi("4. Summary", "4. Ringkasan"),
      icon: ReceiptText
    }
  ];
  return <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">{t("cart.title")}</h2>
          <p className="text-sm text-slate-600">
            {bi(
    "Select the items you want to check out, choose Indonesian shipping & payment options, and review your summary in Rupiah (Rp).",
    "Pilih produk yang ingin dibeli, tentukan pengiriman & metode pembayaran Indonesia, lalu tinjau ringkasan dalam Rupiah (Rp)."
  )}
          </p>
        </div>
        <button
    type="button"
    onClick={() => navigate(`${workspacePrefix}/marketplace`)}
    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-emerald-700"
  >
          <ShoppingBag className="h-4 w-4" />
          <span>{bi("Continue Shopping", "Lanjut Belanja")}</span>
        </button>
      </div>

      {cart.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <ShoppingCart className="mx-auto h-9 w-9 text-slate-400" />
          <p className="mt-3 text-base font-semibold text-slate-900">{t("cart.empty")}</p>
          <p className="mt-1 text-sm text-slate-500">
            {bi(
    "Browse the Agricultural Marketplace to add Indonesian farm produce or tools.",
    "Jelajahi Marketplace Pertanian untuk menambahkan hasil panen atau peralatan pertanian."
  )}
          </p>
          <button
    type="button"
    onClick={() => navigate(`${workspacePrefix}/marketplace`)}
    className="mt-4 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
  >
            {t("cart.browseMarketplace")}
          </button>
        </div> : <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {
    /* Left Column: Selectable Cart Items */
  }
          <div className="space-y-4 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-slate-900">
                <input
    type="checkbox"
    checked={allSelected}
    onChange={toggleSelectAll}
    className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700"
  />
                <span>
                  {bi("Select All", "Pilih Semua")} ({selectedItems.length}/{cart.length})
                </span>
              </label>

              {selectedItems.length > 0 ? <button
    type="button"
    onClick={handleRemoveSelected}
    className="text-xs font-semibold text-red-700 hover:underline"
  >
                  {bi("Remove Selected", "Hapus Terpilih")}
                </button> : null}
            </div>

            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
              {cart.map(({ product, quantity }) => {
    const isChecked = selectedIds.includes(product._id);
    const localizedName = getLocalizedProductName(product, language);
    const localizedUnit = getLocalizedProductUnit(product.unit, language);
    return <div
      key={product._id}
      className={`flex flex-wrap items-center justify-between gap-4 p-5 transition-colors ${isChecked ? "bg-white" : "bg-slate-50/70 opacity-80"}`}
    >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <input
      type="checkbox"
      checked={isChecked}
      onChange={() => toggleSelectItem(product._id)}
      aria-label={bi(`Select ${localizedName}`, `Pilih ${localizedName}`)}
      className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-emerald-700 focus:ring-emerald-700"
    />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-medium text-slate-500">
                          {tEnum("productCategory", product.category)} · {product.sellerInfo.sellerName}
                        </div>
                        <div className="mt-0.5 font-semibold text-slate-900">{localizedName}</div>
                        <div className="mt-1 font-mono text-xs tabular-nums text-slate-600">
                          {formatIDR(product.price)} / {localizedUnit} ·{" "}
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
                      <div className="ml-2 min-w-24 text-right font-mono text-sm font-bold tabular-nums text-slate-900">
                        {formatIDR(product.price * quantity)}
                      </div>
                      <button
      type="button"
      onClick={() => removeFromCart(product._id)}
      className="ml-1 rounded-md p-1.5 text-red-600 hover:bg-red-50"
      aria-label={bi("Remove item", "Hapus item")}
    >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>;
  })}
            </div>
          </div>

          {
    /* Right Column: Structured 4-Step Indonesian Checkout */
  }
          <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6">
            {
    /* Step Progress Navigation */
  }
            <div className="grid grid-cols-2 gap-2 border-b border-slate-100 pb-4 sm:grid-cols-4">
              {stepsMeta.map((s) => {
    const Icon = s.icon;
    const active = step === s.num;
    const completed = step > s.num;
    return <button
      key={s.num}
      type="button"
      onClick={() => handleGoToStep(s.num)}
      className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${active ? "border-emerald-800 bg-emerald-800 text-white" : completed ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"}`}
    >
                    {completed ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> : <Icon className="h-3.5 w-3.5 shrink-0" />}
                    <span className="truncate">{s.label}</span>
                  </button>;
  })}
            </div>

            {
    /* Live Selected Totals Strip */
  }
            <div className="mt-4 space-y-1.5 rounded-lg bg-slate-50 px-4 py-3 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>
                  {bi("Selected Items", "Produk Dipilih")} ({selectedItems.length})
                </span>
                <span className="font-mono font-semibold tabular-nums text-slate-900">
                  {formatIDR(itemsSubtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>
                  {bi("Estimated Shipping", "Estimasi Ongkos Kirim")} (
                  {bi(selectedShipping.nameEn, selectedShipping.nameId)})
                </span>
                <span className="font-mono font-semibold tabular-nums text-slate-900">
                  {formatIDR(shippingFee)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200 pt-1.5 text-sm font-bold text-emerald-950">
                <span>{bi("Total Checkout", "Total Pembayaran")}</span>
                <span className="font-mono text-base tabular-nums">{formatIDR(grandTotal)}</span>
              </div>
            </div>

            <form onSubmit={handleCheckout} className="mt-5 space-y-4">
              {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
                  {error}
                </div> : null}

              {selectedItems.length === 0 ? <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900">
                  {bi(
    "No cart items are checked. Select at least one product on the left to continue checkout.",
    "Belum ada produk yang dicentang. Pilih minimal satu produk di sebelah kiri untuk melanjutkan checkout."
  )}
                </div> : null}

              {
    /* STEP 1: INDONESIAN SHIPPING ADDRESS */
  }
              {step === 1 ? <div className="space-y-4">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {t("cart.shippingAddress")}
                  </h3>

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

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
    idPrefix="cart-checkout"
    value={regionLocation}
    onChange={setRegionLocation}
    includeVillage
    showAddressDetails
    requireDistrict
    requireAddressDetails
    compact
  />

                  <div className="flex justify-end pt-2">
                    <button
    type="button"
    disabled={selectedItems.length === 0}
    onClick={() => handleGoToStep(2)}
    className="rounded-lg bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-50"
  >
                      {bi("Continue to Shipping", "Lanjut ke Pengiriman")}
                    </button>
                  </div>
                </div> : null}

              {
    /* STEP 2: INDONESIAN SHIPPING COURIER SELECTION */
  }
              {step === 2 ? <div className="space-y-4">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {bi("Select Indonesian Shipping Service", "Pilih Jasa Pengiriman Indonesia")}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {bi(
    "Rates below are estimated regional flat shipping tariffs (not live courier API quotes).",
    "Tarif di bawah adalah estimasi ongkos kirim regional (bukan tarif live API ekspedisi)."
  )}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {INDONESIAN_SHIPPING_OPTIONS.map((opt) => {
    const active = shippingMethod === opt.code;
    return <label
      key={opt.code}
      className={`flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-3.5 transition-colors ${active ? "border-emerald-700 bg-emerald-50/60" : "border-slate-200 hover:border-slate-300"}`}
    >
                          <div className="flex items-start gap-2.5">
                            <input
      type="radio"
      name="shippingMethod"
      value={opt.code}
      checked={active}
      onChange={() => setShippingMethod(opt.code)}
      className="mt-1 h-4 w-4 text-emerald-700"
    />
                            <div>
                              <div className="text-sm font-semibold text-slate-900">
                                {bi(opt.nameEn, opt.nameId)}
                              </div>
                              <div className="text-xs text-slate-600">
                                {bi(opt.etaEn, opt.etaId)} · {bi(opt.noteEn, opt.noteId)}
                              </div>
                            </div>
                          </div>
                          <div className="shrink-0 font-mono text-sm font-bold tabular-nums text-emerald-900">
                            {formatIDR(opt.fee)}
                          </div>
                        </label>;
  })}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
    type="button"
    onClick={() => handleGoToStep(1)}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
  >
                      {t("common.back")}
                    </button>
                    <button
    type="button"
    disabled={selectedItems.length === 0}
    onClick={() => handleGoToStep(3)}
    className="rounded-lg bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-50"
  >
                      {bi("Continue to Payment", "Lanjut ke Pembayaran")}
                    </button>
                  </div>
                </div> : null}

              {
    /* STEP 3: INDONESIAN PAYMENT METHOD SELECTION */
  }
              {step === 3 ? <div className="space-y-4">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {bi("Select Payment Method", "Pilih Metode Pembayaran")}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {bi(
    "Orders use simulated / manual payment confirmation with Indonesian payment channels.",
    "Pesanan menggunakan konfirmasi pembayaran manual / simulasi pada kanal pembayaran Indonesia."
  )}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {INDONESIAN_PAYMENT_OPTIONS.map((opt) => {
    const active = paymentMethod === opt.code;
    return <label
      key={opt.code}
      className={`block cursor-pointer rounded-xl border p-3.5 transition-colors ${active ? "border-emerald-700 bg-emerald-50/60" : "border-slate-200 hover:border-slate-300"}`}
    >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2.5">
                              <input
      type="radio"
      name="paymentMethod"
      value={opt.code}
      checked={active}
      onChange={() => setPaymentMethod(opt.code)}
      className="mt-1 h-4 w-4 text-emerald-700"
    />
                              <div>
                                <div className="text-sm font-semibold text-slate-900">
                                  {bi(opt.nameEn, opt.nameId)}
                                </div>
                                <div className="text-xs text-slate-600">
                                  {bi(opt.summaryEn, opt.summaryId)}
                                </div>
                              </div>
                            </div>
                            <span className="shrink-0 font-mono text-[11px] font-semibold text-emerald-800">
                              {bi(opt.badgeEn, opt.badgeId)}
                            </span>
                          </div>
                        </label>;
  })}
                  </div>

                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-950">
                    <div className="font-semibold">
                      {bi("Payment Instructions", "Petunjuk Pembayaran")}
                    </div>
                    <p className="mt-1 leading-relaxed">
                      {bi(selectedPayment.instructionEn, selectedPayment.instructionId)}
                    </p>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      {bi(
    "Transfer Reference / Sender Name (Optional)",
    "Catatan Referensi Transfer / Nama Pengirim (Opsional)"
  )}
                    </label>
                    <input
    type="text"
    value={paymentReferenceNote}
    onChange={(e) => setPaymentReferenceNote(e.target.value)}
    placeholder={bi(
      "e.g. Sender Budi Santoso / Ref #1234",
      "mis. Pengirim Budi Santoso / Ref #1234"
    )}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
    type="button"
    onClick={() => handleGoToStep(2)}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
  >
                      {t("common.back")}
                    </button>
                    <button
    type="button"
    disabled={selectedItems.length === 0}
    onClick={() => handleGoToStep(4)}
    className="rounded-lg bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-50"
  >
                      {bi("Review Order Summary", "Tinjau Ringkasan Pesanan")}
                    </button>
                  </div>
                </div> : null}

              {
    /* STEP 4: ORDER SUMMARY & FINAL PLACEMENT */
  }
              {step === 4 ? <div className="space-y-4">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {bi("Order Summary & Confirmation", "Ringkasan Pesanan & Konfirmasi")}
                  </h3>

                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-2 text-xs">
                    {selectedItems.map(({ product, quantity }) => <div key={product._id} className="flex items-center justify-between py-2">
                        <div>
                          <div className="font-semibold text-slate-900">
                            {getLocalizedProductName(product, language)}
                          </div>
                          <div className="text-slate-500">
                            {quantity} × {formatIDR(product.price)} /{" "}
                            {getLocalizedProductUnit(product.unit, language)}
                          </div>
                        </div>
                        <div className="font-mono font-semibold tabular-nums text-slate-900">
                          {formatIDR(product.price * quantity)}
                        </div>
                      </div>)}
                  </div>

                  <div className="space-y-2 rounded-xl border border-slate-200 p-4 text-xs text-slate-700">
                    <div>
                      <span className="font-semibold text-slate-900">
                        {bi("Recipient & Address:", "Penerima & Alamat:")}{" "}
                      </span>
                      {recipientName} ({phone}) — {regionLocation.detailAddress},{" "}
                      {formatIndonesiaRegionText(regionLocation)}
                      {regionLocation.postalCode ? `, ${regionLocation.postalCode}` : ""}, Indonesia
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900">
                        {bi("Shipping Service:", "Jasa Pengiriman:")}{" "}
                      </span>
                      {bi(selectedShipping.nameEn, selectedShipping.nameId)} (
                      {bi(selectedShipping.etaEn, selectedShipping.etaId)}) —{" "}
                      <span className="font-mono font-semibold">{formatIDR(shippingFee)}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900">
                        {bi("Payment Method:", "Metode Pembayaran:")}{" "}
                      </span>
                      {bi(selectedPayment.nameEn, selectedPayment.nameId)}
                      {paymentReferenceNote ? ` (${paymentReferenceNote})` : ""}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      {t("cart.orderNotes")}
                    </label>
                    <input
    type="text"
    value={notes}
    onChange={(e) => setNotes(e.target.value)}
    placeholder={bi(
      "Receiving schedule or courier note",
      "Jadwal penerimaan atau catatan kurir"
    )}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
    type="button"
    onClick={() => handleGoToStep(3)}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
  >
                      {t("common.back")}
                    </button>
                    <button
    type="submit"
    disabled={submitting || selectedItems.length === 0}
    className="rounded-lg bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
                      {submitting ? t("cart.placingOrder") : `${t("cart.placeOrder")} · ${formatIDR(grandTotal)}`}
                    </button>
                  </div>
                </div> : null}
            </form>
          </div>
        </div>}
    </div>;
}
export {
  MyCartPage
};

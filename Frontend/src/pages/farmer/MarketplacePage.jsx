import { useEffect, useState } from "react";
import {
  Eye,
  Flag,
  Pencil,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Sprout,
  Trash2,
  Upload
} from "lucide-react";
import { Modal } from "../../components/Modal";
import { StatusText } from "../../components/StatusText";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import { formatIDR, formatNumberID } from "../../utils/formatters";
import { readCompressedImageFile } from "../../utils/imageUpload";
import {
  getLocalizedProductDescription,
  getLocalizedProductName,
  getLocalizedProductUnit
} from "../../utils/productLocalization";
const CATEGORIES = [
  "Fresh Produce",
  "Grains & Seeds",
  "Fertilizers & Soil",
  "Irrigation & Tools",
  "Organic Inputs"
];
const PRESET_IMAGES = [
  {
    label: "Heirloom Tomatoes",
    url: "/src/assets/images/product_organic_tomatoes_1796353311780.jpg"
  },
  {
    label: "Organic Wheat Sack",
    url: "/src/assets/images/product_heirloom_wheat_1796353311277.jpg"
  },
  {
    label: "Hass Avocado Crate",
    url: "/src/assets/images/product_avocado_crate_1796353312166.jpg"
  },
  {
    label: "Bio-Compost & Fertilizer",
    url: "/src/assets/images/product_bio_fertilizer_1796353311990.jpg"
  },
  {
    label: "Drip Irrigation Kit",
    url: "/src/assets/images/product_drip_irrigation_1796353312665.jpg"
  }
];
function ProductThumb({ src, alt }) {
  const [broken, setBroken] = useState(false);
  if (!src || broken) {
    return <div className="flex h-48 w-full flex-col items-center justify-center bg-gradient-to-br from-emerald-50 to-slate-100 text-emerald-800">
        <Sprout className="h-9 w-9 opacity-70" />
        <span className="mt-2 px-4 text-center text-xs font-medium text-slate-600">{alt}</span>
      </div>;
  }
  return <img
    src={src}
    alt={alt}
    referrerPolicy="no-referrer"
    onError={() => setBroken(true)}
    className="h-48 w-full object-cover"
  />;
}
function MarketplacePage({ mode = "browse", autoOpenCreate = false }) {
  const { user, addToCart } = useAuth();
  const { t, bi, tEnum, language } = useLanguage();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [onlyMine, setOnlyMine] = useState(mode === "mine");
  const [modalOpen, setModalOpen] = useState(autoOpenCreate);
  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Fresh Produce");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("25000");
  const [unit, setUnit] = useState("kg");
  const [stockQuantity, setStockQuantity] = useState("25");
  const [imageUrl, setImageUrl] = useState(PRESET_IMAGES[0].url);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [detailProduct, setDetailProduct] = useState(null);
  const [addedFeedbackId, setAddedFeedbackId] = useState(null);
  const [moderateTarget, setModerateTarget] = useState(null);
  const [moderationStatus, setModerationStatus] = useState("flagged");
  const [moderationReason, setModerationReason] = useState("");
  const [moderationError, setModerationError] = useState("");
  const [moderating, setModerating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const isFarmer = user?.role === "farmer";
  const isAdmin = user?.role === "admin";
  const canSell = isFarmer || isAdmin;
  useEffect(() => {
    setOnlyMine(mode === "mine");
  }, [mode]);
  useEffect(() => {
    if (autoOpenCreate) {
      setEditingProduct(null);
      setModalOpen(true);
    }
  }, [autoOpenCreate]);
  const loadProducts = async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (categoryFilter !== "All") params.set("category", categoryFilter);
      if (search.trim()) params.set("search", search.trim());
      if (onlyMine) params.set("mine", "true");
      const query = params.toString() ? `?${params.toString()}` : "";
      const res = await apiRequest(`/marketplace/products${query}`);
      setProducts(res.products);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load marketplace products.", "Gagal memuat produk marketplace.")
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void loadProducts();
  }, [categoryFilter, onlyMine]);
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    void loadProducts();
  };
  const openCreateModal = () => {
    setEditingProduct(null);
    setName("");
    setCategory("Fresh Produce");
    setDescription("");
    setPrice("25000");
    setUnit("kg");
    setStockQuantity("25");
    setImageUrl(PRESET_IMAGES[0].url);
    setFormError("");
    setModalOpen(true);
  };
  const openEditModal = (product) => {
    setEditingProduct(product);
    setName(getLocalizedProductName(product, language));
    setCategory(product.category);
    setDescription(getLocalizedProductDescription(product, language));
    setPrice(String(product.price));
    setUnit(product.unit);
    setStockQuantity(String(product.stockQuantity));
    setImageUrl(product.imageUrl || PRESET_IMAGES[0].url);
    setFormError("");
    setModalOpen(true);
  };
  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError("");
    setUploadingPhoto(true);
    try {
      const dataUrl = await readCompressedImageFile(file);
      setImageUrl(dataUrl);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : bi("Failed to upload product image.", "Gagal mengunggah foto produk.")
      );
    } finally {
      setUploadingPhoto(false);
    }
  };
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      const trimmedName = name.trim();
      const trimmedDescription = description.trim();
      const prevLocalizedName = editingProduct ? getLocalizedProductName(editingProduct, language) : "";
      const prevLocalizedDesc = editingProduct ? getLocalizedProductDescription(editingProduct, language) : "";
      const nameChanged = !editingProduct || trimmedName !== prevLocalizedName;
      const descChanged = !editingProduct || trimmedDescription !== prevLocalizedDesc;
      const payload = {
        name: editingProduct && !nameChanged ? editingProduct.name : trimmedName,
        nameEn: editingProduct ? language === "en" ? trimmedName : nameChanged ? "" : editingProduct.nameEn || "" : language === "en" ? trimmedName : "",
        nameId: editingProduct ? language === "id" ? trimmedName : nameChanged ? "" : editingProduct.nameId || "" : language === "id" ? trimmedName : "",
        category,
        description: editingProduct && !descChanged ? editingProduct.description : trimmedDescription,
        descriptionEn: editingProduct ? language === "en" ? trimmedDescription : descChanged ? "" : editingProduct.descriptionEn || "" : language === "en" ? trimmedDescription : "",
        descriptionId: editingProduct ? language === "id" ? trimmedDescription : descChanged ? "" : editingProduct.descriptionId || "" : language === "id" ? trimmedDescription : "",
        price: Number(price),
        unit,
        stockQuantity: Number(stockQuantity),
        imageUrl
      };
      if (editingProduct) {
        await apiRequest(`/marketplace/products/${editingProduct._id}`, {
          method: "PUT",
          body: payload
        });
      } else {
        await apiRequest("/marketplace/products", {
          method: "POST",
          body: payload
        });
      }
      setModalOpen(false);
      await loadProducts();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : bi("Failed to save product.", "Gagal menyimpan produk.")
      );
    } finally {
      setSaving(false);
    }
  };
  const handleDeleteProduct = async (id) => {
    setDeletingId(id);
    setError("");
    try {
      await apiRequest(`/marketplace/products/${id}`, { method: "DELETE" });
      setDeleteTarget(null);
      await loadProducts();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Failed to delete product.", "Gagal menghapus produk.")
      );
    } finally {
      setDeletingId(null);
    }
  };
  const handleModerateSubmit = async (e) => {
    e.preventDefault();
    if (!moderateTarget) return;
    setModerating(true);
    setModerationError("");
    try {
      await apiRequest(`/marketplace/products/${moderateTarget._id}/moderate`, {
        method: "PATCH",
        body: { moderationStatus, moderationReason }
      });
      setModerateTarget(null);
      setModerationReason("");
      await loadProducts();
    } catch (err) {
      setModerationError(
        err instanceof Error ? err.message : bi("Failed to moderate listing.", "Gagal memoderasi produk.")
      );
    } finally {
      setModerating(false);
    }
  };
  const handleAddToCart = (product) => {
    addToCart(product, 1);
    setAddedFeedbackId(product._id);
    window.setTimeout(() => setAddedFeedbackId(null), 1500);
  };
  return <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            {mode === "mine" ? t("marketplace.myProductsTitle") : isAdmin ? t("nav.items.marketplaceManagement") : t("marketplace.title")}
          </h2>
          <p className="text-sm text-slate-600">
            {mode === "mine" ? bi(
    "Publish, edit, upload product photos, and manage stock in Rupiah (IDR).",
    "Publikasikan, ubah, unggah foto produk, dan kelola stok dalam mata uang Rupiah (Rp)."
  ) : isAdmin ? bi(
    "Monitor all Indonesian farmer product listings, inspect inventory, and moderate violating items.",
    "Pantau seluruh produk petani Indonesia, periksa stok, dan moderasi produk."
  ) : t("marketplace.subtitle")}
          </p>
        </div>

        {canSell ? <button
    type="button"
    onClick={openCreateModal}
    className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 whitespace-nowrap"
  >
            <Plus className="h-4 w-4" />
            <span>{t("marketplace.addProduct")}</span>
          </button> : null}
      </div>

      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <form onSubmit={handleSearchSubmit} className="flex w-full max-w-md gap-2">
            <input
    type="search"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    placeholder={bi(
      "Search products, sellers, or Indonesian locations...",
      "Cari produk, penjual, atau lokasi di Indonesia..."
    )}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
            <button
    type="submit"
    className="rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100"
  >
              {t("common.search")}
            </button>
          </form>

          {isFarmer && mode !== "mine" ? <button
    type="button"
    onClick={() => setOnlyMine((prev) => !prev)}
    className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${onlyMine ? "border-emerald-800 bg-emerald-50 text-emerald-900" : "border-slate-200 bg-white text-slate-600 hover:text-slate-900"}`}
  >
              {onlyMine ? bi("Showing My Listings", "Menampilkan Produk Saya") : bi("Filter: My Listings", "Filter: Produk Saya")}
            </button> : null}
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          {["All", ...CATEGORIES].map((cat) => <button
    key={cat}
    type="button"
    onClick={() => setCategoryFilter(cat)}
    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${categoryFilter === cat ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
  >
              {cat === "All" ? t("common.all") : tEnum("productCategory", cat)}
            </button>)}
        </div>
      </div>

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div> : null}

      {loading ? <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white" />)}
        </div> : products.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-900">
            {mode === "mine" ? bi("No products listed yet", "Belum ada produk yang dijual") : bi("No marketplace products found", "Produk marketplace tidak ditemukan")}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {mode === "mine" ? bi(
    'Click "Add Product" to publish your farm produce or equipment.',
    'Klik "Tambah Produk" untuk mempublikasikan hasil panen atau peralatan pertanian.'
  ) : bi(
    "Adjust your search or category filter.",
    "Sesuaikan kata kunci pencarian atau filter kategori."
  )}
          </p>
          {canSell && mode === "mine" ? <button
    type="button"
    onClick={openCreateModal}
    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
  >
              <Plus className="h-4 w-4" />
              <span>{t("marketplace.addProduct")}</span>
            </button> : null}
        </div> : <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => {
    const canManage = isAdmin || isFarmer && product.sellerId === user?.id;
    const outOfStock = product.stockQuantity <= 0;
    const modStatus = product.moderationStatus || "active";
    const localizedName = getLocalizedProductName(product, language);
    const localizedDescription = getLocalizedProductDescription(product, language);
    const localizedUnit = getLocalizedProductUnit(product.unit, language);
    return <article
      key={product._id}
      className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
    >
                <ProductThumb src={product.imageUrl} alt={localizedName} />

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-medium text-slate-500">
                        {tEnum("productCategory", product.category)} · {product.sellerInfo.farmLocation}
                      </div>
                      {modStatus !== "active" ? <StatusText status={modStatus} /> : null}
                    </div>
                    <h3 className="mt-1 font-display text-base font-bold text-slate-900">
                      {localizedName}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
                      {localizedDescription}
                    </p>
                    {modStatus !== "active" && product.moderationReason ? <p className="mt-2 text-xs text-red-700">
                        {bi("Moderation note", "Catatan moderasi")}: {product.moderationReason}
                      </p> : null}
                  </div>

                  <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="font-mono text-xl font-bold tabular-nums text-slate-900">
                          {formatIDR(product.price)}
                        </span>
                        <span className="ml-1 text-xs text-slate-500">/ {localizedUnit}</span>
                      </div>
                      <span
      className={`font-mono text-xs font-semibold tabular-nums ${outOfStock ? "text-red-700" : "text-emerald-700"}`}
    >
                        {outOfStock ? t("marketplace.outOfStock") : `${formatNumberID(product.stockQuantity)} ${bi("available", "tersedia")}`}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      {!isAdmin ? <button
      type="button"
      disabled={outOfStock || modStatus === "removed"}
      onClick={() => handleAddToCart(product)}
      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-800 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-900 disabled:bg-slate-200 disabled:text-slate-500"
    >
                          <ShoppingCart className="h-3.5 w-3.5" />
                          <span>
                            {addedFeedbackId === product._id ? bi("Added to Cart", "Ditambahkan ke Keranjang") : outOfStock ? t("marketplace.outOfStock") : t("marketplace.addToCart")}
                          </span>
                        </button> : <button
      type="button"
      onClick={() => {
        setModerateTarget(product);
        setModerationStatus(product.moderationStatus || "flagged");
        setModerationReason(product.moderationReason || "");
        setModerationError("");
      }}
      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:border-emerald-700"
    >
                          {modStatus === "active" ? <Flag className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                          <span>{bi("Moderate Listing", "Moderasi Produk")}</span>
                        </button>}

                      <button
      type="button"
      onClick={() => setDetailProduct(product)}
      aria-label={bi(`Details for ${localizedName}`, `Detail untuk ${localizedName}`)}
      className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
    >
                        <Eye className="h-4 w-4" />
                      </button>

                      {canManage ? <>
                          <button
      type="button"
      onClick={() => openEditModal(product)}
      aria-label={bi(`Edit ${localizedName}`, `Ubah ${localizedName}`)}
      className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
    >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
      type="button"
      disabled={deletingId === product._id}
      onClick={() => setDeleteTarget(product)}
      aria-label={bi(`Delete ${localizedName}`, `Hapus ${localizedName}`)}
      className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
    >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </> : null}
                    </div>
                  </div>
                </div>
              </article>;
  })}
        </div>}

      {
    /* Create / Edit Modal */
  }
      <Modal
    open={modalOpen}
    onClose={() => setModalOpen(false)}
    title={editingProduct ? bi("Edit Marketplace Listing", "Ubah Produk Marketplace") : bi("List Agricultural Product", "Tambah Produk Pertanian")}
  >
        <form onSubmit={handleSaveProduct} className="space-y-4">
          {formError ? <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {formError}
            </div> : null}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {bi("Product Name", "Nama Produk")}
            </label>
            <input
    type="text"
    required
    value={name}
    onChange={(e) => setName(e.target.value)}
    placeholder={bi("e.g. Organic Red Shallots", "mis. Bawang Merah Organik Brebes")}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Category", "Kategori")}
              </label>
              <select
    value={category}
    onChange={(e) => setCategory(e.target.value)}
    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  >
                {CATEGORIES.map((c) => <option key={c} value={c}>
                    {tEnum("productCategory", c)}
                  </option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {t("marketplace.unit")}
              </label>
              <input
    type="text"
    required
    value={unit}
    onChange={(e) => setUnit(e.target.value)}
    placeholder={bi("e.g. 5 kg crate", "mis. karung 5 kg")}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {t("marketplace.priceIdr")}
              </label>
              <input
    type="number"
    step="any"
    min="100"
    required
    value={price}
    onChange={(e) => setPrice(e.target.value)}
    placeholder="25000"
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 font-mono text-sm tabular-nums focus:border-emerald-700 focus:outline-none"
  />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {t("marketplace.stock")}
              </label>
              <input
    type="number"
    min="0"
    required
    value={stockQuantity}
    onChange={(e) => setStockQuantity(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 font-mono text-sm tabular-nums focus:border-emerald-700 focus:outline-none"
  />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">
              {bi("Product Photo (Upload, Preset, or URL)", "Foto Produk (Unggah, Preset, atau URL)")}
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100">
                <Upload className="h-3.5 w-3.5" />
                <span>
                  {uploadingPhoto ? bi("Compressing...", "Mengompres...") : bi("Upload Photo", "Unggah Foto")}
                </span>
                <input
    type="file"
    accept="image/png,image/jpeg,image/webp"
    onChange={(e) => void handlePhotoUpload(e)}
    className="hidden"
  />
              </label>

              <select
    value={PRESET_IMAGES.some((p) => p.url === imageUrl) ? imageUrl : "custom"}
    onChange={(e) => {
      if (e.target.value !== "custom") setImageUrl(e.target.value);
    }}
    className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-emerald-700 focus:outline-none"
  >
                {PRESET_IMAGES.map((img) => <option key={img.url} value={img.url}>
                    {bi("Preset Asset:", "Foto Preset:")} {img.label}
                  </option>)}
                <option value="custom">
                  {bi("Uploaded Photo / Custom URL", "Foto Unggahan / URL Kustom")}
                </option>
              </select>
            </div>
            <input
    type="text"
    value={imageUrl.startsWith("data:image/") ? bi("[Uploaded compressed image]", "[Gambar terkompresi terlampir]") : imageUrl}
    onChange={(e) => setImageUrl(e.target.value)}
    placeholder="/src/assets/... / https://..."
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 font-mono text-xs focus:border-emerald-700 focus:outline-none"
  />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {bi("Description", "Deskripsi")}
            </label>
            <textarea
    rows={3}
    required
    value={description}
    onChange={(e) => setDescription(e.target.value)}
    placeholder={bi(
      "Harvest details, grading standards, packaging, or technical specs...",
      "Detail panen, kualitas mutu, kemasan, atau spesifikasi teknis..."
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
              {t("common.cancel")}
            </button>
            <button
    type="submit"
    disabled={saving || uploadingPhoto}
    className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
              {saving ? t("common.saving") : editingProduct ? bi("Save Changes", "Simpan Perubahan") : bi("Publish Listing", "Terbitkan Produk")}
            </button>
          </div>
        </form>
      </Modal>

      {
    /* Product Detail Modal */
  }
      <Modal
    open={Boolean(detailProduct)}
    onClose={() => setDetailProduct(null)}
    title={detailProduct ? getLocalizedProductName(detailProduct, language) : bi("Product Details", "Detail Produk")}
    subtitle={detailProduct ? `${tEnum("productCategory", detailProduct.category)} · ${detailProduct.sellerInfo.sellerName}` : void 0}
  >
        {detailProduct ? <div className="space-y-4">
            <div className="overflow-hidden rounded-lg border border-slate-200">
              <ProductThumb
    src={detailProduct.imageUrl}
    alt={getLocalizedProductName(detailProduct, language)}
  />
            </div>
            <p className="text-sm leading-relaxed text-slate-700">
              {getLocalizedProductDescription(detailProduct, language)}
            </p>
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
              <div>
                <div className="text-xs text-slate-500">{bi("Unit Price", "Harga Satuan")}</div>
                <div className="font-mono font-bold tabular-nums text-slate-900">
                  {formatIDR(detailProduct.price)} / {getLocalizedProductUnit(detailProduct.unit, language)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{bi("Stock Available", "Stok Tersedia")}</div>
                <div className="font-mono font-bold tabular-nums text-emerald-800">
                  {formatNumberID(detailProduct.stockQuantity)} {bi("units", "unit")}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{t("marketplace.sellerLocation")}</div>
                <div className="font-medium text-slate-900">
                  {detailProduct.sellerInfo.farmLocation}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">{bi("Contact", "Kontak")}</div>
                <div className="truncate font-mono text-xs text-slate-700">
                  {detailProduct.sellerInfo.contactEmail}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button
    type="button"
    onClick={() => setDetailProduct(null)}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
  >
                {t("common.close")}
              </button>
              {!isAdmin ? <button
    type="button"
    disabled={detailProduct.stockQuantity <= 0}
    onClick={() => {
      handleAddToCart(detailProduct);
      setDetailProduct(null);
    }}
    className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:bg-slate-200"
  >
                  {t("marketplace.addToCart")}
                </button> : null}
            </div>
          </div> : null}
      </Modal>

      {
    /* Admin Moderation Modal */
  }
      <Modal
    open={Boolean(moderateTarget)}
    onClose={() => {
      setModerateTarget(null);
      setModerationError("");
    }}
    title={bi("Moderate Marketplace Listing", "Moderasi Produk Marketplace")}
    subtitle={moderateTarget ? getLocalizedProductName(moderateTarget, language) : void 0}
  >
        <form onSubmit={handleModerateSubmit} className="space-y-4">
          {moderationError ? <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-800">
              {moderationError}
            </div> : null}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {bi("Moderation Status", "Status Moderasi")}
            </label>
            <select
    value={moderationStatus}
    onChange={(e) => setModerationStatus(e.target.value)}
    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  >
              <option value="active">{bi("Active (Approved)", "Aktif (Disetujui)")}</option>
              <option value="flagged">
                {bi("Flagged (Warning shown to seller)", "Ditandai (Peringatan ke penjual)")}
              </option>
              <option value="removed">
                {bi("Removed (Hidden from Marketplace)", "Dihapus (Disembunyikan dari Marketplace)")}
              </option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {bi("Moderation Note / Reason", "Catatan / Alasan Moderasi")}
            </label>
            <textarea
    rows={3}
    value={moderationReason}
    onChange={(e) => setModerationReason(e.target.value)}
    placeholder={bi(
      "Explain policy note or compliance issue...",
      "Jelaskan catatan kebijakan atau alasan moderasi..."
    )}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
          </div>
          <div className="flex justify-end gap-3">
            <button
    type="button"
    onClick={() => {
      setModerateTarget(null);
      setModerationError("");
    }}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
  >
              {t("common.cancel")}
            </button>
            <button
    type="submit"
    disabled={moderating}
    className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
              {moderating ? t("common.saving") : bi("Apply Moderation", "Terapkan Moderasi")}
            </button>
          </div>
        </form>
      </Modal>

      {
    /* Delete Product Confirmation Modal */
  }
      <Modal
    open={Boolean(deleteTarget)}
    onClose={() => setDeleteTarget(null)}
    title={bi("Delete Marketplace Product", "Hapus Produk Marketplace")}
    subtitle={deleteTarget ? getLocalizedProductName(deleteTarget, language) : void 0}
  >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            {bi(
    "Are you sure you want to remove this listing from the marketplace? This action cannot be undone.",
    "Apakah Anda yakin ingin menghapus produk ini dari marketplace? Tindakan ini tidak dapat dibatalkan."
  )}
          </p>
          <div className="flex justify-end gap-3">
            <button
    type="button"
    onClick={() => setDeleteTarget(null)}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
  >
              {t("common.cancel")}
            </button>
            <button
    type="button"
    disabled={Boolean(deletingId)}
    onClick={() => deleteTarget && void handleDeleteProduct(deleteTarget._id)}
    className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60"
  >
              {deletingId ? bi("Deleting...", "Menghapus...") : bi("Delete Product", "Hapus Produk")}
            </button>
          </div>
        </div>
      </Modal>
    </div>;
}
export {
  MarketplacePage
};

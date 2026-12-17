import { useEffect, useState } from "react";
import { Eye, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import {
  createEmptyIndonesiaRegion,
  IndonesiaRegionPicker
} from "../../components/IndonesiaRegionPicker";
import { Modal } from "../../components/Modal";
import { StatusText } from "../../components/StatusText";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import { getLocalizedDemoText } from "../../utils/demoContentLocalization";
import {
  formatAreaHa,
  formatDateID,
  formatIndonesiaRegionText,
  formatPercent
} from "../../utils/formatters";
const SOIL_TYPES = ["Loamy", "Clay", "Sandy", "Silty", "Peaty", "Chalky"];
const IRRIGATION_METHODS = ["Drip", "Sprinkler", "Surface", "Rainfed"];
function FarmsPage() {
  const { user } = useAuth();
  const { t, bi, tEnum, language } = useLanguage();
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFarm, setEditingFarm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [name, setName] = useState("");
  const [regionLocation, setRegionLocation] = useState(
    () => createEmptyIndonesiaRegion(user?.regionLocation || null)
  );
  const [areaHectares, setAreaHectares] = useState("2.5");
  const [soilType, setSoilType] = useState("Loamy");
  const [irrigationMethod, setIrrigationMethod] = useState("Drip");
  const [notes, setNotes] = useState("");
  const [detailFarm, setDetailFarm] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const loadFarms = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("/farms");
      setFarms(res.farms);
    } catch (err) {
      setError(err instanceof Error ? err.message : bi("Unable to fetch farms.", "Gagal memuat data lahan."));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void loadFarms();
  }, []);
  const openCreateModal = () => {
    setEditingFarm(null);
    setName("");
    setRegionLocation(createEmptyIndonesiaRegion(user?.regionLocation || null));
    setAreaHectares("2.5");
    setSoilType("Loamy");
    setIrrigationMethod("Drip");
    setNotes("");
    setFormError("");
    setModalOpen(true);
  };
  const openEditModal = (farm) => {
    setEditingFarm(farm);
    setName(farm.name);
    setRegionLocation(
      createEmptyIndonesiaRegion({
        provinceCode: farm.location.provinceCode || "",
        provinceName: farm.location.provinceName || "",
        regencyCode: farm.location.regencyCode || "",
        regencyName: farm.location.regencyName || "",
        districtCode: farm.location.districtCode || "",
        districtName: farm.location.districtName || "",
        villageCode: farm.location.villageCode || "",
        villageName: farm.location.villageName || "",
        postalCode: farm.location.postalCode || "",
        detailAddress: farm.location.address || ""
      })
    );
    setAreaHectares(String(farm.areaHectares));
    setSoilType(farm.soilType);
    setIrrigationMethod(farm.irrigationMethod);
    setNotes(farm.notes || "");
    setFormError("");
    setModalOpen(true);
  };
  const openDetails = async (farmId) => {
    try {
      const res = await apiRequest(
        `/farms/${farmId}`
      );
      setDetailFarm(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : bi("Unable to load farm details.", "Gagal memuat detail lahan."));
    }
  };
  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!regionLocation.provinceCode || !regionLocation.regencyCode || !regionLocation.districtCode) {
      setFormError(
        bi(
          "Please select Province, Regency/City, and District in Indonesia.",
          "Silakan pilih Provinsi, Kabupaten/Kota, dan Kecamatan di Indonesia."
        )
      );
      return;
    }
    setSaving(true);
    try {
      const resolvedLabel = formatIndonesiaRegionText(regionLocation) || "Kota Bandung, Jawa Barat";
      const payload = {
        name,
        region: resolvedLabel,
        address: regionLocation.detailAddress || resolvedLabel,
        provinceCode: regionLocation.provinceCode,
        regencyCode: regionLocation.regencyCode,
        districtCode: regionLocation.districtCode,
        villageCode: regionLocation.villageCode || "",
        postalCode: regionLocation.postalCode || "",
        areaHectares: Number(areaHectares),
        soilType,
        irrigationMethod,
        notes
      };
      if (editingFarm) {
        await apiRequest(`/farms/${editingFarm._id}`, {
          method: "PUT",
          body: payload
        });
      } else {
        await apiRequest("/farms", {
          method: "POST",
          body: payload
        });
      }
      setModalOpen(false);
      await loadFarms();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : bi("Failed to save farm.", "Gagal menyimpan lahan."));
    } finally {
      setSaving(false);
    }
  };
  const handleDelete = async (farmId) => {
    setDeletingId(farmId);
    setError("");
    try {
      await apiRequest(`/farms/${farmId}`, { method: "DELETE" });
      setDeleteTarget(null);
      await loadFarms();
    } catch (err) {
      setError(err instanceof Error ? err.message : bi("Failed to delete farm.", "Gagal menghapus lahan."));
    } finally {
      setDeletingId(null);
    }
  };
  const filtered = farms.filter((f) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const ownerName = typeof f.ownerId === "object" ? f.ownerId.name.toLowerCase() : "";
    return f.name.toLowerCase().includes(q) || f.location.region.toLowerCase().includes(q) || (f.location.provinceName || "").toLowerCase().includes(q) || (f.location.regencyName || "").toLowerCase().includes(q) || f.soilType.toLowerCase().includes(q) || ownerName.includes(q);
  });
  return <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            {user?.role === "admin" ? bi("Platform Agricultural Land", "Lahan Pertanian Platform") : bi("Farm & Land Plots", "Lahan & Petak Pertanian")}
          </h2>
          <p className="text-sm text-slate-600">
            {bi(
    "Manage registered acreage (ha), Indonesian administrative regions, irrigation methods, and soil profiles.",
    "Kelola luas lahan (ha), wilayah administratif Indonesia, metode irigasi, dan profil tanah."
  )}
          </p>
        </div>
        <button
    type="button"
    onClick={openCreateModal}
    className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-900 whitespace-nowrap"
  >
          <Plus className="h-4 w-4" />
          <span>{bi("Add Farm", "Tambah Lahan")}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <input
    type="search"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    placeholder={bi(
      "Search farms by name, Indonesian region, or soil type...",
      "Cari lahan berdasarkan nama, wilayah Indonesia, atau jenis tanah..."
    )}
    className="w-full max-w-md rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
        <span className="text-xs font-medium text-slate-500 tabular-nums">
          {bi(
    `Showing ${filtered.length} of ${farms.length} farms`,
    `Menampilkan ${filtered.length} dari ${farms.length} lahan`
  )}
        </span>
      </div>

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div> : null}

      {loading ? <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-48 animate-pulse rounded-xl border border-slate-200 bg-white" />)}
        </div> : filtered.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-900">
            {bi("No farms found", "Belum ada lahan ditemukan")}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {bi(
    "Register your first Indonesian farm plot to start tracking crops and soil conditions.",
    "Daftarkan lahan pertama Anda di Indonesia untuk mulai memantau tanaman dan tanah."
  )}
          </p>
          <button
    type="button"
    onClick={openCreateModal}
    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900"
  >
            <Plus className="h-4 w-4" />
            <span>{bi("Register First Farm", "Daftarkan Lahan Pertama")}</span>
          </button>
        </div> : <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((farm) => {
    const ownerObj = typeof farm.ownerId === "object" ? farm.ownerId : null;
    return <article
      key={farm._id}
      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
    >
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900">{farm.name}</h3>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {farm.location.region}
                      {farm.location.address ? ` · ${farm.location.address}` : ""}
                    </span>
                  </div>
                  {user?.role === "admin" && ownerObj ? <div className="mt-1 text-xs font-medium text-emerald-800">
                      {bi("Owner", "Pemilik")}: {ownerObj.name} ({ownerObj.organization})
                    </div> : null}

                  <div className="mt-4 grid grid-cols-3 gap-3 border-y border-slate-100 py-3 text-xs">
                    <div>
                      <div className="text-slate-500">{bi("Area", "Luas")}</div>
                      <div className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900">
                        {formatAreaHa(farm.areaHectares)}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">{bi("Soil Type", "Jenis Tanah")}</div>
                      <div className="mt-0.5 font-semibold text-slate-900">
                        {tEnum("soil", farm.soilType)}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">{bi("Irrigation", "Irigasi")}</div>
                      <div className="mt-0.5 font-semibold text-slate-900">
                        {tEnum("irrigation", farm.irrigationMethod)}
                      </div>
                    </div>
                  </div>

                  {farm.notes ? <p className="mt-3 line-clamp-2 text-sm text-slate-600">
                      {getLocalizedDemoText(farm.notes, language)}
                    </p> : null}
                </div>

                <div className="mt-5 flex items-center justify-end gap-2">
                  <button
      type="button"
      onClick={() => void openDetails(farm._id)}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
    >
                    <Eye className="h-3.5 w-3.5" />
                    <span>{t("common.details")}</span>
                  </button>
                  <button
      type="button"
      onClick={() => openEditModal(farm)}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
    >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>{t("common.edit")}</span>
                  </button>
                  <button
      type="button"
      disabled={deletingId === farm._id}
      onClick={() => setDeleteTarget(farm)}
      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
    >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{t("common.delete")}</span>
                  </button>
                </div>
              </article>;
  })}
        </div>}

      {
    /* Create / Edit Farm Modal */
  }
      <Modal
    open={modalOpen}
    onClose={() => setModalOpen(false)}
    title={editingFarm ? bi("Edit Farm Information", "Ubah Informasi Lahan") : bi("Register New Farm", "Daftarkan Lahan Baru")}
    subtitle={bi(
      "Provide plot area (ha), Indonesian region hierarchy, soil classification, and irrigation.",
      "Lengkapi luas lahan (ha), wilayah administratif Indonesia, jenis tanah, dan irigasi."
    )}
    maxWidthClass="max-w-2xl"
  >
        <form onSubmit={handleSave} className="space-y-4">
          {formError ? <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {formError}
            </div> : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Farm Name", "Nama Lahan")}
              </label>
              <input
    type="text"
    required
    minLength={2}
    value={name}
    onChange={(e) => setName(e.target.value)}
    placeholder={bi(
      "e.g. Angsana Horticulture Farm",
      "mis. Kebun Hortikultura Angsana"
    )}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Area (ha)", "Luas (ha)")}
              </label>
              <input
    type="number"
    required
    step="0.1"
    min="0.1"
    value={areaHectares}
    onChange={(e) => setAreaHectares(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 font-mono text-sm tabular-nums focus:border-emerald-700 focus:outline-none"
  />
            </div>
          </div>

          <IndonesiaRegionPicker
    idPrefix="farm-region"
    value={regionLocation}
    onChange={setRegionLocation}
    includeVillage
    showAddressDetails
    requireDistrict
    requireAddressDetails
    compact
  />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Soil Type", "Jenis Tanah")}
              </label>
              <select
    value={soilType}
    onChange={(e) => setSoilType(e.target.value)}
    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  >
                {SOIL_TYPES.map((st) => <option key={st} value={st}>
                    {tEnum("soil", st)}
                  </option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Irrigation Method", "Metode Irigasi")}
              </label>
              <select
    value={irrigationMethod}
    onChange={(e) => setIrrigationMethod(e.target.value)}
    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  >
                {IRRIGATION_METHODS.map((m) => <option key={m} value={m}>
                    {tEnum("irrigation", m)}
                  </option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {bi("Field Notes", "Catatan Lahan")}
            </label>
            <textarea
    rows={3}
    value={notes}
    onChange={(e) => setNotes(e.target.value)}
    placeholder={bi(
      "Topography, drainage observations, or sensor installations...",
      "Topografi, kondisi drainase, atau catatan irigasi..."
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
    disabled={saving}
    className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
              {saving ? t("common.saving") : editingFarm ? bi("Save Changes", "Simpan Perubahan") : bi("Create Farm", "Simpan Lahan")}
            </button>
          </div>
        </form>
      </Modal>

      {
    /* Farm Details Modal */
  }
      <Modal
    open={Boolean(detailFarm)}
    onClose={() => setDetailFarm(null)}
    title={detailFarm?.farm.name || bi("Farm Details", "Detail Lahan")}
    subtitle={detailFarm ? `${detailFarm.farm.location.region} · ${formatAreaHa(detailFarm.farm.areaHectares)} · ${tEnum("soil", detailFarm.farm.soilType)}` : void 0}
  >
        {detailFarm ? <div className="space-y-5 text-sm">
            <div>
              <h4 className="font-semibold text-slate-900">
                {bi("Active & Historical Crops", "Tanaman Aktif & Riwayat")}
              </h4>
              {detailFarm.crops.length === 0 ? <p className="mt-1 text-slate-500">
                  {bi("No crops planted on this farm yet.", "Belum ada tanaman di lahan ini.")}
                </p> : <ul className="mt-2 divide-y divide-slate-100 rounded-lg border border-slate-200">
                  {detailFarm.crops.map((c) => <li key={c._id} className="flex items-center justify-between px-3.5 py-2.5">
                      <div>
                        <span className="font-medium text-slate-900">{c.name}</span>
                        <span className="ml-2 text-xs text-slate-500">({c.variety})</span>
                      </div>
                      <StatusText status={c.growthStatus} />
                    </li>)}
                </ul>}
            </div>

            <div>
              <h4 className="font-semibold text-slate-900">
                {bi("Recent Soil Telemetry", "Riwayat Pemantauan Tanah")}
              </h4>
              {detailFarm.soilLogs.length === 0 ? <p className="mt-1 text-slate-500">
                  {bi("No soil measurements recorded for this farm.", "Belum ada data pengukuran tanah.")}
                </p> : <ul className="mt-2 divide-y divide-slate-100 rounded-lg border border-slate-200 font-mono text-xs tabular-nums">
                  {detailFarm.soilLogs.map((s) => <li key={s._id} className="flex items-center justify-between px-3.5 py-2.5">
                      <span>{formatDateID(s.monitoringDate)}</span>
                      <span>pH {s.soilPh}</span>
                      <span>
                        {bi("Moisture", "Kelembapan")} {formatPercent(s.soilMoisture)}
                      </span>
                      <StatusText status={s.fertilityCondition} />
                    </li>)}
                </ul>}
            </div>
          </div> : null}
      </Modal>

      {
    /* Delete Farm Confirmation Modal */
  }
      <Modal
    open={Boolean(deleteTarget)}
    onClose={() => setDeleteTarget(null)}
    title={bi("Delete Farm Plot", "Hapus Lahan Pertanian")}
    subtitle={deleteTarget?.name}
  >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            {bi(
    "Are you sure you want to delete this farm plot? Associated crop and soil records may lose their plot reference.",
    "Apakah Anda yakin ingin menghapus lahan ini? Data tanaman dan tanah terkait akan kehilangan referensi lahan."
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
    onClick={() => deleteTarget && void handleDelete(deleteTarget._id)}
    className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60"
  >
              {deletingId ? bi("Deleting...", "Menghapus...") : bi("Delete Farm", "Hapus Lahan")}
            </button>
          </div>
        </div>
      </Modal>
    </div>;
}
export {
  FarmsPage
};

import { useEffect, useState } from "react";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { Modal } from "../../components/Modal";
import { StatusText } from "../../components/StatusText";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import { getLocalizedDemoText } from "../../utils/demoContentLocalization";
import { formatAreaHa, formatDateID, formatWeightKg } from "../../utils/formatters";
const GROWTH_STAGES = [
  "Planned",
  "Seedling",
  "Vegetative",
  "Flowering",
  "Maturing",
  "Harvested"
];
function CropsPage() {
  const { user } = useAuth();
  const { bi, language, tStatus } = useLanguage();
  const [crops, setCrops] = useState([]);
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCrop, setEditingCrop] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [farmId, setFarmId] = useState("");
  const [name, setName] = useState("");
  const [variety, setVariety] = useState("");
  const [plantingDate, setPlantingDate] = useState("");
  const [expectedHarvestDate, setExpectedHarvestDate] = useState("");
  const [areaAllocatedHectares, setAreaAllocatedHectares] = useState("2.0");
  const [expectedYieldKg, setExpectedYieldKg] = useState("4500");
  const [growthStatus, setGrowthStatus] = useState("Seedling");
  const [notes, setNotes] = useState("");
  const [detailData, setDetailData] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const userTz = user?.regionLocation?.provinceCode || user?.region;
  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [cropsRes, farmsRes] = await Promise.all([
        apiRequest("/crops"),
        apiRequest("/farms")
      ]);
      setCrops(cropsRes.crops);
      setFarms(farmsRes.farms);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load crops.", "Gagal memuat data tanaman.")
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void loadData();
  }, []);
  const openCreateModal = () => {
    const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    const future = new Date(Date.now() + 75 * 864e5).toISOString().slice(0, 10);
    setEditingCrop(null);
    setFarmId(farms[0]?._id || "");
    setName("");
    setVariety("");
    setPlantingDate(today);
    setExpectedHarvestDate(future);
    setAreaAllocatedHectares("2.0");
    setExpectedYieldKg("4500");
    setGrowthStatus("Seedling");
    setNotes("");
    setFormError("");
    setModalOpen(true);
  };
  const openEditModal = (crop) => {
    setEditingCrop(crop);
    setFarmId(typeof crop.farmId === "object" ? crop.farmId._id : crop.farmId);
    setName(crop.name);
    setVariety(crop.variety);
    setPlantingDate(crop.plantingDate.slice(0, 10));
    setExpectedHarvestDate(crop.expectedHarvestDate.slice(0, 10));
    setAreaAllocatedHectares(String(crop.areaAllocatedHectares));
    setExpectedYieldKg(String(crop.expectedYieldKg));
    setGrowthStatus(crop.growthStatus);
    setNotes(crop.notes || "");
    setFormError("");
    setModalOpen(true);
  };
  const openDetails = async (cropId) => {
    try {
      const res = await apiRequest(
        `/crops/${cropId}`
      );
      setDetailData(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to fetch crop details.", "Gagal memuat detail tanaman.")
      );
    }
  };
  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      const payload = {
        farmId,
        name,
        variety,
        plantingDate,
        expectedHarvestDate,
        areaAllocatedHectares: Number(areaAllocatedHectares),
        expectedYieldKg: Number(expectedYieldKg),
        growthStatus,
        notes
      };
      if (editingCrop) {
        await apiRequest(`/crops/${editingCrop._id}`, {
          method: "PUT",
          body: payload
        });
      } else {
        await apiRequest("/crops", {
          method: "POST",
          body: payload
        });
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : bi("Failed to save crop.", "Gagal menyimpan data tanaman.")
      );
    } finally {
      setSaving(false);
    }
  };
  const handleDelete = async (cropId) => {
    setDeletingId(cropId);
    setError("");
    try {
      await apiRequest(`/crops/${cropId}`, { method: "DELETE" });
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Failed to delete crop.", "Gagal menghapus data tanaman.")
      );
    } finally {
      setDeletingId(null);
    }
  };
  const filtered = crops.filter((crop) => {
    if (statusFilter !== "All" && crop.growthStatus !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const farmName = typeof crop.farmId === "object" ? crop.farmId.name : "";
    const ownerName = typeof crop.ownerId === "object" ? crop.ownerId.name : "";
    return crop.name.toLowerCase().includes(q) || crop.variety.toLowerCase().includes(q) || farmName.toLowerCase().includes(q) || ownerName.toLowerCase().includes(q);
  });
  return <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            {user?.role === "admin" ? bi("Platform Crops & Yields", "Tanaman & Hasil Panen Platform") : bi("Crop Inventory & Cycles", "Inventaris & Siklus Tanaman")}
          </h2>
          <p className="text-sm text-slate-600">
            {bi(
    "Track planted cultivars, planting/harvest schedules, and phenological growth stages.",
    "Pantau varietas yang ditanam, jadwal tanam/panen, dan fase pertumbuhan tanaman."
  )}
          </p>
        </div>
        <button
    type="button"
    onClick={openCreateModal}
    disabled={farms.length === 0}
    className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-900 disabled:opacity-50"
  >
          <Plus className="h-4 w-4" />
          <span>{bi("Add Crop", "Tambah Tanaman")}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <input
    type="search"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    placeholder={bi(
      "Search crop, variety, or farm...",
      "Cari tanaman, varietas, atau lahan..."
    )}
    className="w-full max-w-sm rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          {["All", ...GROWTH_STAGES].map((stage) => <button
    key={stage}
    type="button"
    onClick={() => setStatusFilter(stage)}
    className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${statusFilter === stage ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
  >
              {stage === "All" ? bi("All", "Semua") : tStatus(stage)}
            </button>)}
        </div>
      </div>

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div> : null}

      {loading ? <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" /> : filtered.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-900">
            {bi("No crops matching filter", "Tidak ada tanaman yang sesuai filter")}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {farms.length === 0 ? bi(
    "Create a farm in Farm Management before adding crops.",
    "Buat lahan di Manajemen Lahan sebelum menambahkan tanaman."
  ) : bi(
    "Add a crop record to begin tracking growth status and monitoring schedules.",
    "Tambahkan catatan tanaman untuk mulai memantau status tumbuh dan jadwal inspeksi."
  )}
          </p>
        </div> : <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">{bi("Crop & Variety", "Tanaman & Varietas")}</th>
                  <th className="px-4 py-3">{bi("Farm Plot", "Lahan Pertanian")}</th>
                  <th className="px-4 py-3">{bi("Planting Date", "Tanggal Tanam")}</th>
                  <th className="px-4 py-3">{bi("Expected Harvest", "Perkiraan Panen")}</th>
                  <th className="px-4 py-3">{bi("Growth Stage", "Tahap Tumbuh")}</th>
                  <th className="px-4 py-3">{bi("Health", "Kesehatan")}</th>
                  <th className="px-4 py-3 text-right">{bi("Est. Yield", "Estimasi Panen")}</th>
                  <th className="px-4 py-3 text-right">{bi("Actions", "Aksi")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((crop) => {
    const farmName = typeof crop.farmId === "object" ? crop.farmId.name : bi("Assigned Farm", "Lahan Terkait");
    const ownerObj = typeof crop.ownerId === "object" ? crop.ownerId : null;
    return <tr key={crop._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{crop.name}</div>
                        <div className="text-xs text-slate-500">
                          {crop.variety} · {formatAreaHa(crop.areaAllocatedHectares)}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        <div>{farmName}</div>
                        {user?.role === "admin" && ownerObj ? <div className="text-xs text-slate-500">{ownerObj.name}</div> : null}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-600">
                        {formatDateID(crop.plantingDate, userTz)}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-600">
                        {formatDateID(crop.expectedHarvestDate, userTz)}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {tStatus(crop.growthStatus)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusText status={crop.latestHealthState} />
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-slate-700">
                        {formatWeightKg(crop.expectedYieldKg)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
      type="button"
      onClick={() => void openDetails(crop._id)}
      aria-label={bi(`View ${crop.name}`, `Lihat ${crop.name}`)}
      className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
    >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
      type="button"
      onClick={() => openEditModal(crop)}
      aria-label={bi(`Edit ${crop.name}`, `Ubah ${crop.name}`)}
      className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
    >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
      type="button"
      disabled={deletingId === crop._id}
      onClick={() => setDeleteTarget(crop)}
      aria-label={bi(`Delete ${crop.name}`, `Hapus ${crop.name}`)}
      className="rounded-md p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50"
    >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>;
  })}
              </tbody>
            </table>
          </div>
        </div>}

      {
    /* Create / Edit Crop Modal */
  }
      <Modal
    open={modalOpen}
    onClose={() => setModalOpen(false)}
    title={editingCrop ? bi("Edit Crop Record", "Ubah Data Tanaman") : bi("Add Crop Planting", "Tambah Penanaman Baru")}
  >
        <form onSubmit={handleSave} className="space-y-4">
          {formError ? <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {formError}
            </div> : null}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {bi("Assigned Farm", "Lahan Terkait")}
            </label>
            <select
    required
    value={farmId}
    onChange={(e) => setFarmId(e.target.value)}
    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  >
              {farms.map((f) => <option key={f._id} value={f._id}>
                  {f.name} ({f.location.region})
                </option>)}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Crop Name", "Nama Tanaman")}
              </label>
              <input
    type="text"
    required
    value={name}
    onChange={(e) => setName(e.target.value)}
    placeholder={bi("e.g. Paddy Rice", "cth. Padi Sawah")}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Variety", "Varietas")}
              </label>
              <input
    type="text"
    required
    value={variety}
    onChange={(e) => setVariety(e.target.value)}
    placeholder={bi("e.g. Inpari 32", "cth. Inpari 32")}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Planting Date", "Tanggal Tanam")}
              </label>
              <input
    type="date"
    required
    value={plantingDate}
    onChange={(e) => setPlantingDate(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Expected Harvest Date", "Perkiraan Tanggal Panen")}
              </label>
              <input
    type="date"
    required
    value={expectedHarvestDate}
    onChange={(e) => setExpectedHarvestDate(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Growth Status", "Status Pertumbuhan")}
              </label>
              <select
    value={growthStatus}
    onChange={(e) => setGrowthStatus(e.target.value)}
    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  >
                {GROWTH_STAGES.map((st) => <option key={st} value={st}>
                    {tStatus(st)}
                  </option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Allocated (ha)", "Alokasi Lahan (ha)")}
              </label>
              <input
    type="number"
    step="0.1"
    min="0.1"
    value={areaAllocatedHectares}
    onChange={(e) => setAreaAllocatedHectares(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-emerald-700 focus:outline-none"
  />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Est. Yield (kg)", "Estimasi Panen (kg)")}
              </label>
              <input
    type="number"
    min="0"
    value={expectedYieldKg}
    onChange={(e) => setExpectedYieldKg(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-emerald-700 focus:outline-none"
  />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {bi("Notes", "Catatan")}
            </label>
            <textarea
    rows={2}
    value={notes}
    onChange={(e) => setNotes(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
    type="button"
    onClick={() => setModalOpen(false)}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
  >
              {bi("Cancel", "Batal")}
            </button>
            <button
    type="submit"
    disabled={saving}
    className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
              {saving ? bi("Saving...", "Menyimpan...") : editingCrop ? bi("Update Crop", "Perbarui Tanaman") : bi("Create Crop", "Simpan Tanaman")}
            </button>
          </div>
        </form>
      </Modal>

      {
    /* Crop Details Modal */
  }
      <Modal
    open={Boolean(detailData)}
    onClose={() => setDetailData(null)}
    title={detailData ? `${detailData.crop.name} (${detailData.crop.variety})` : bi("Crop Details", "Detail Tanaman")}
    subtitle={detailData ? `${bi("Status", "Status")}: ${tStatus(detailData.crop.growthStatus)} · ${bi(
      "Health",
      "Kesehatan"
    )}: ${tStatus(detailData.crop.latestHealthState)}` : void 0}
  >
        {detailData ? <div className="space-y-4 text-sm">
            {detailData.crop.notes ? <p className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-slate-700">
                {getLocalizedDemoText(detailData.crop.notes, language)}
              </p> : null}
            <div>
              <h4 className="font-semibold text-slate-900">
                {bi("Monitoring History", "Riwayat Monitoring")}
              </h4>
              {detailData.history.length === 0 ? <p className="mt-1 text-slate-500">
                  {bi(
    "No monitoring logs recorded for this crop.",
    "Belum ada catatan monitoring untuk tanaman ini."
  )}
                </p> : <ul className="mt-2 divide-y divide-slate-100 rounded-lg border border-slate-200">
                  {detailData.history.map((log) => <li key={log._id} className="p-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs tabular-nums text-slate-500">
                          {formatDateID(log.monitoringDate, userTz)} · {tStatus(log.growthStatus)}
                        </span>
                        <StatusText status={log.healthCondition} />
                      </div>
                      <p className="mt-1 text-slate-700">
                        {getLocalizedDemoText(log.observations, language)}
                      </p>
                    </li>)}
                </ul>}
            </div>
          </div> : null}
      </Modal>

      {
    /* Delete Crop Confirmation Modal */
  }
      <Modal
    open={Boolean(deleteTarget)}
    onClose={() => setDeleteTarget(null)}
    title={bi("Delete Crop Record", "Hapus Data Tanaman")}
    subtitle={deleteTarget ? `${deleteTarget.name} (${deleteTarget.variety})` : void 0}
  >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            {bi(
    "Are you sure you want to delete this crop record? This action cannot be undone.",
    "Apakah Anda yakin ingin menghapus catatan tanaman ini? Tindakan ini tidak dapat dibatalkan."
  )}
          </p>
          <div className="flex justify-end gap-3">
            <button
    type="button"
    onClick={() => setDeleteTarget(null)}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
  >
              {bi("Cancel", "Batal")}
            </button>
            <button
    type="button"
    disabled={Boolean(deletingId)}
    onClick={() => deleteTarget && void handleDelete(deleteTarget._id)}
    className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60"
  >
              {deletingId ? bi("Deleting...", "Menghapus...") : bi("Delete Crop", "Hapus Tanaman")}
            </button>
          </div>
        </div>
      </Modal>
    </div>;
}
export {
  CropsPage
};

import { useEffect, useState } from "react";
import {
  Award,
  Eye,
  EyeOff,
  Globe,
  MapPin,
  Pencil,
  Plus,
  Save,
  Settings,
  Trash2,
  Upload,
  User as UserIcon
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  createEmptyIndonesiaRegion,
  IndonesiaRegionPicker
} from "../../components/IndonesiaRegionPicker";
import { Modal } from "../../components/Modal";
import { StatusText } from "../../components/StatusText";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import { formatIndonesiaRegionText } from "../../utils/formatters";
import { readCompressedImageFile } from "../../utils/imageUpload";
function ProfilePage({ defaultTab = "profile" }) {
  const { user, updateUserLocal } = useAuth();
  const { t, bi, language, savingLanguage, setLanguage } = useLanguage();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [regionLocation, setRegionLocation] = useState(
    () => createEmptyIndonesiaRegion(user?.regionLocation || null)
  );
  const [organization, setOrganization] = useState(user?.organization || "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [emailAlerts, setEmailAlerts] = useState(user?.preferences?.emailAlerts ?? true);
  const [weatherAlerts, setWeatherAlerts] = useState(user?.preferences?.weatherAlerts ?? true);
  const [orderAlerts, setOrderAlerts] = useState(user?.preferences?.orderAlerts ?? true);
  const [savedAddresses, setSavedAddresses] = useState(
    user?.savedAddresses || []
  );
  const [addrModalOpen, setAddrModalOpen] = useState(false);
  const [editingAddrId, setEditingAddrId] = useState(null);
  const [addrLabel, setAddrLabel] = useState("Rumah");
  const [addrRecipient, setAddrRecipient] = useState(user?.name || "");
  const [addrPhone, setAddrPhone] = useState(user?.phone || "");
  const [addrIsDefault, setAddrIsDefault] = useState(false);
  const [addrRegion, setAddrRegion] = useState(
    () => createEmptyIndonesiaRegion(user?.regionLocation || null)
  );
  const [addrError, setAddrError] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deleteAddrTarget, setDeleteAddrTarget] = useState(null);
  const [deletingAddr, setDeletingAddr] = useState(false);
  const [deleteAddrError, setDeleteAddrError] = useState("");
  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);
  useEffect(() => {
    if (!user) return;
    setName(user.name || "");
    setPhone(user.phone || "");
    setRegionLocation(createEmptyIndonesiaRegion(user.regionLocation || null));
    setOrganization(user.organization || "");
    setAvatarUrl(user.avatarUrl || "");
    setEmailAlerts(user.preferences?.emailAlerts ?? true);
    setWeatherAlerts(user.preferences?.weatherAlerts ?? true);
    setOrderAlerts(user.preferences?.orderAlerts ?? true);
    setSavedAddresses(user.savedAddresses || []);
  }, [user]);
  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    try {
      const dataUrl = await readCompressedImageFile(file, 400);
      setAvatarUrl(dataUrl);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to process avatar photo.", "Gagal memproses foto profil.")
      );
    }
  };
  const persistProfile = async (nextSavedAddresses, customMessage) => {
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const safeName = nextSavedAddresses ? name.trim() || user?.name || "" : name.trim();
      const payload = {
        name: safeName,
        phone,
        region: regionLocation.provinceCode ? formatIndonesiaRegionText(regionLocation) : user?.region || "Kota Bandung, Jawa Barat",
        regionLocation: regionLocation.provinceCode ? regionLocation : void 0,
        organization,
        avatarUrl,
        savedAddresses: nextSavedAddresses ?? savedAddresses,
        preferences: {
          emailAlerts,
          weatherAlerts,
          orderAlerts,
          language
        }
      };
      if (newPassword.trim()) {
        if (!currentPassword) {
          setError(
            bi(
              "Current password is required to set a new password.",
              "Kata sandi saat ini wajib diisi untuk mengganti kata sandi."
            )
          );
          setSaving(false);
          return false;
        }
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }
      const res = await apiRequest("/auth/profile", {
        method: "PUT",
        body: payload
      });
      updateUserLocal(res.user);
      setCurrentPassword("");
      setNewPassword("");
      setMessage(
        customMessage || bi("Account details updated in MongoDB.", "Detail akun berhasil disimpan ke MongoDB.")
      );
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : bi("Unable to update account.", "Gagal memperbarui akun.");
      setError(msg);
      if (nextSavedAddresses) {
        setDeleteAddrError(msg);
      }
      return false;
    } finally {
      setSaving(false);
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    await persistProfile();
  };
  const openAddAddressModal = () => {
    setEditingAddrId(null);
    setAddrLabel(savedAddresses.length === 0 ? "Utama" : "Gudang / Kebun");
    setAddrRecipient(user?.name || "");
    setAddrPhone(user?.phone || "");
    setAddrIsDefault(savedAddresses.length === 0);
    setAddrRegion(createEmptyIndonesiaRegion(regionLocation));
    setAddrError("");
    setAddrModalOpen(true);
  };
  const openEditAddressModal = (addr) => {
    setEditingAddrId(addr.id);
    setAddrLabel(addr.label);
    setAddrRecipient(addr.recipientName);
    setAddrPhone(addr.phone);
    setAddrIsDefault(addr.isDefault);
    setAddrRegion(createEmptyIndonesiaRegion(addr));
    setAddrError("");
    setAddrModalOpen(true);
  };
  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setAddrError("");
    if (!addrRegion.provinceCode || !addrRegion.regencyCode || !addrRegion.districtCode) {
      setAddrError(
        bi(
          "Please select Province, Regency/City, and District.",
          "Silakan pilih Provinsi, Kabupaten/Kota, dan Kecamatan."
        )
      );
      return;
    }
    if (!addrRegion.detailAddress?.trim()) {
      setAddrError(
        bi("Detailed street address is required.", "Alamat jalan lengkap wajib diisi.")
      );
      return;
    }
    const newItem = {
      id: editingAddrId || `addr-${Date.now()}`,
      label: addrLabel.trim() || "Alamat",
      recipientName: addrRecipient.trim(),
      phone: addrPhone.trim(),
      isDefault: addrIsDefault,
      ...addrRegion,
      country: "Indonesia"
    };
    let nextList;
    if (editingAddrId) {
      nextList = savedAddresses.map((a) => a.id === editingAddrId ? newItem : a);
    } else {
      nextList = [...savedAddresses, newItem];
    }
    if (newItem.isDefault) {
      nextList = nextList.map((a) => ({ ...a, isDefault: a.id === newItem.id }));
    }
    setSavedAddresses(nextList);
    setAddrModalOpen(false);
    await persistProfile(
      nextList,
      bi("Saved Indonesian address updated.", "Alamat pengiriman Indonesia berhasil disimpan.")
    );
  };
  const handleDeleteAddressConfirmed = async () => {
    if (!deleteAddrTarget) return;
    setDeletingAddr(true);
    setDeleteAddrError("");
    const nextList = savedAddresses.filter((a) => a.id !== deleteAddrTarget.id);
    const ok = await persistProfile(
      nextList,
      bi("Saved address removed.", "Alamat tersimpan berhasil dihapus.")
    );
    if (ok) {
      setSavedAddresses(nextList);
      setDeleteAddrTarget(null);
    }
    setDeletingAddr(false);
  };
  const roleLabel = user?.role === "admin" ? t("roles.admin") : user?.role === "farmer" ? user?.isConsultant ? t("roles.farmerConsultant") : t("roles.farmer") : user?.isConsultant ? t("roles.userConsultant") : t("roles.user");
  return <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            {activeTab === "profile" ? t("nav.items.myProfile") : t("nav.items.accountSettings")}
          </h2>
          <p className="text-sm text-slate-600">{t("profile.subtitle")}</p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
          <button
    type="button"
    onClick={() => setActiveTab("profile")}
    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${activeTab === "profile" ? "bg-emerald-800 text-white" : "text-slate-600 hover:text-slate-900"}`}
  >
            <UserIcon className="h-3.5 w-3.5" />
            <span>{t("profile.profileTab")}</span>
          </button>
          <button
    type="button"
    onClick={() => setActiveTab("settings")}
    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${activeTab === "settings" ? "bg-emerald-800 text-white" : "text-slate-600 hover:text-slate-900"}`}
  >
            <Settings className="h-3.5 w-3.5" />
            <span>{t("profile.settingsTab")}</span>
          </button>
        </div>
      </div>

      <form
    onSubmit={handleSubmit}
    className="space-y-5 rounded-xl border border-slate-200 bg-white p-6"
  >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 text-sm">
          <div className="flex items-center gap-4">
            {avatarUrl ? <img
    src={avatarUrl}
    alt={name || "Profile avatar"}
    referrerPolicy="no-referrer"
    className="h-14 w-14 rounded-full border border-slate-200 object-cover"
  /> : <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-800 text-base font-bold text-white">
                {(user?.name || "AG").slice(0, 2).toUpperCase()}
              </div>}
            <div>
              <div className="font-semibold text-slate-900">
                {user?.email}{" "}
                <span className="font-mono text-xs text-slate-500">(@{user?.username})</span>
              </div>
              <div className="text-xs text-slate-500">
                {bi("Account Role", "Peran Akun")}: {roleLabel}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              <Upload className="h-3.5 w-3.5" />
              <span>{bi("Change Avatar", "Ubah Foto Profil")}</span>
              <input
    type="file"
    accept="image/png,image/jpeg,image/webp"
    onChange={(e) => void handleAvatarUpload(e)}
    className="hidden"
  />
            </label>
          </div>
        </div>

        {user?.role === "user" ? <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
            <div className="flex items-center gap-2.5">
              <Award className="h-4 w-4 text-emerald-700" />
              <div>
                <div className="text-xs font-medium text-slate-500">
                  {bi("Farmer & Consultant Applications", "Status Pengajuan Petani & Konsultan")}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs">
                  <span>
                    {bi("Farmer", "Petani")}: <StatusText status={user.farmerStatus || "not_applied"} />
                  </span>
                  <span>
                    {bi("Consultant", "Konsultan")}: <StatusText status={user.consultantStatus} />
                  </span>
                </div>
              </div>
            </div>
            <button
    type="button"
    onClick={() => navigate("/user/applications")}
    className="text-xs font-semibold text-emerald-800 hover:underline"
  >
              {user.isConsultant ? t("roles.openConsultantCenter") : bi("Open My Applications", "Buka Pengajuan Saya")}
            </button>
          </div> : null}

        {message ? <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            {message}
          </div> : null}
        {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div> : null}

        {activeTab === "profile" ? <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  {t("auth.fullName")}
                </label>
                <input
    type="text"
    required
    minLength={2}
    value={name}
    onChange={(e) => setName(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  {t("profile.phone")}
                </label>
                <input
    type="text"
    value={phone}
    onChange={(e) => setPhone(e.target.value)}
    placeholder="+62 812-3456-7890"
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {bi("Farm / Organization", "Lahan / Organisasi")}
              </label>
              <input
    type="text"
    value={organization}
    onChange={(e) => setOrganization(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
            </div>

            <div className="border-t border-slate-100 pt-4">
              <p className="mb-2 text-sm font-semibold text-slate-900">
                {bi("Primary Indonesian Region", "Wilayah Utama di Indonesia")}
              </p>
              <IndonesiaRegionPicker
    idPrefix="profile-region"
    value={regionLocation}
    onChange={setRegionLocation}
    includeVillage
    compact
  />
            </div>
          </> : <div className="space-y-5">
            {
    /* Single Clean Language Setting Dropdown */
  }
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <label
    htmlFor="account-language-select"
    className="flex items-center gap-2 text-sm font-semibold text-slate-900"
  >
                  <Globe className="h-4 w-4 text-emerald-700" />
                  <span>{t("profile.languageSectionTitle")}</span>
                </label>
                <div className="flex items-center gap-2.5">
                  <select
    id="account-language-select"
    value={language}
    disabled={savingLanguage}
    onChange={(e) => void setLanguage(e.target.value)}
    className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 focus:border-emerald-700 focus:outline-none disabled:opacity-60"
  >
                    <option value="en">{t("common.english")}</option>
                    <option value="id">{t("common.indonesian")}</option>
                  </select>
                  {savingLanguage ? <span className="text-xs text-slate-500">{t("common.saving")}</span> : null}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">
                {bi("Security & Password", "Keamanan & Kata Sandi")}
              </h3>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  {bi(
    "Current Password (required when changing password)",
    "Kata Sandi Saat Ini (wajib saat mengganti kata sandi)"
  )}
                </label>
                <div className="relative">
                  <input
    type={showCurrentPassword ? "text" : "password"}
    autoComplete="current-password"
    value={currentPassword}
    onChange={(e) => setCurrentPassword(e.target.value)}
    placeholder={bi("Enter current password", "Masukkan kata sandi saat ini")}
    className="w-full rounded-lg border border-slate-300 py-2 pl-3.5 pr-10 text-sm focus:border-emerald-700 focus:outline-none"
  />
                  <button
    type="button"
    onClick={() => setShowCurrentPassword((prev) => !prev)}
    aria-label={showCurrentPassword ? bi("Hide password", "Sembunyikan kata sandi") : bi("Show password", "Tampilkan kata sandi")}
    title={showCurrentPassword ? bi("Hide password", "Sembunyikan kata sandi") : bi("Show password", "Tampilkan kata sandi")}
    className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 transition-colors hover:text-slate-700"
  >
                    {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  {bi(
    "New Password (leave blank to keep current)",
    "Kata Sandi Baru (kosongkan jika tidak ingin mengubah)"
  )}
                </label>
                <div className="relative">
                  <input
    type={showNewPassword ? "text" : "password"}
    autoComplete="new-password"
    minLength={8}
    value={newPassword}
    onChange={(e) => setNewPassword(e.target.value)}
    placeholder={bi("Minimum 8 characters", "Minimal 8 karakter")}
    className="w-full rounded-lg border border-slate-300 py-2 pl-3.5 pr-10 text-sm focus:border-emerald-700 focus:outline-none"
  />
                  <button
    type="button"
    onClick={() => setShowNewPassword((prev) => !prev)}
    aria-label={showNewPassword ? bi("Hide password", "Sembunyikan kata sandi") : bi("Show password", "Tampilkan kata sandi")}
    title={showNewPassword ? bi("Hide password", "Sembunyikan kata sandi") : bi("Show password", "Tampilkan kata sandi")}
    className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 transition-colors hover:text-slate-700"
  >
                    {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <h3 className="text-sm font-semibold text-slate-900">
                {bi("Notification Preferences", "Preferensi Notifikasi")}
              </h3>
              <div className="mt-3 space-y-2.5 text-sm text-slate-700">
                <label className="flex items-center gap-2.5">
                  <input
    type="checkbox"
    checked={emailAlerts}
    onChange={(e) => setEmailAlerts(e.target.checked)}
    className="h-4 w-4 rounded border-slate-300 text-emerald-700"
  />
                  <span>
                    {bi(
    "Receive platform & consultation alerts",
    "Terima notifikasi platform & konsultasi"
  )}
                  </span>
                </label>
                <label className="flex items-center gap-2.5">
                  <input
    type="checkbox"
    checked={weatherAlerts}
    onChange={(e) => setWeatherAlerts(e.target.checked)}
    className="h-4 w-4 rounded border-slate-300 text-emerald-700"
  />
                  <span>
                    {bi(
    "Regional weather & irrigation advisories",
    "Peringatan cuaca wilayah & saran irigasi"
  )}
                  </span>
                </label>
                <label className="flex items-center gap-2.5">
                  <input
    type="checkbox"
    checked={orderAlerts}
    onChange={(e) => setOrderAlerts(e.target.checked)}
    className="h-4 w-4 rounded border-slate-300 text-emerald-700"
  />
                  <span>
                    {bi("Marketplace order status updates", "Pembaruan status pesanan marketplace")}
                  </span>
                </label>
              </div>
            </div>
          </div>}

        <div className="flex justify-end">
          <button
    type="submit"
    disabled={saving}
    className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
            <Save className="h-4 w-4" />
            <span>
              {saving ? t("common.saving") : activeTab === "profile" ? bi("Save Profile", "Simpan Profil") : bi("Save Settings", "Simpan Pengaturan")}
            </span>
          </button>
        </div>
      </form>

      {
    /* Saved Indonesian Shipping Addresses Section */
  }
      {activeTab === "profile" ? <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                {t("profile.savedAddressesTitle")}
              </h3>
              <p className="text-xs text-slate-500">{t("profile.savedAddressesSubtitle")}</p>
            </div>
            <button
    type="button"
    onClick={openAddAddressModal}
    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
  >
              <Plus className="h-3.5 w-3.5" />
              <span>{t("profile.addAddress")}</span>
            </button>
          </div>

          {savedAddresses.length === 0 ? <p className="rounded-lg border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500">
              {t("profile.noAddresses")}
            </p> : <div className="space-y-3">
              {savedAddresses.map((addr) => <div
    key={addr.id}
    className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-slate-200 p-4 text-sm"
  >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-emerald-700" />
                      <span className="font-semibold text-slate-900">{addr.label}</span>
                      {addr.isDefault ? <span className="text-xs font-semibold text-emerald-800">
                          · {t("profile.defaultBadge")}
                        </span> : null}
                    </div>
                    <div className="text-xs font-medium text-slate-700">
                      {addr.recipientName} · {addr.phone}
                    </div>
                    <div className="text-xs text-slate-600">{addr.detailAddress}</div>
                    <div className="text-xs text-slate-500">
                      {formatIndonesiaRegionText(addr)}
                      {addr.postalCode ? ` · ${addr.postalCode}` : ""} · Indonesia
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
    type="button"
    onClick={() => openEditAddressModal(addr)}
    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
  >
                      <Pencil className="h-3 w-3" />
                      <span>{t("common.edit")}</span>
                    </button>
                    <button
    type="button"
    disabled={saving || deletingAddr}
    onClick={() => {
      setDeleteAddrError("");
      setDeleteAddrTarget(addr);
    }}
    className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
  >
                      <Trash2 className="h-3 w-3" />
                      <span>{t("common.delete")}</span>
                    </button>
                  </div>
                </div>)}
            </div>}
        </section> : null}

      <Modal
    open={addrModalOpen}
    onClose={() => setAddrModalOpen(false)}
    title={editingAddrId ? t("profile.editAddress") : t("profile.addAddress")}
    maxWidthClass="max-w-2xl"
  >
        <form onSubmit={handleSaveAddress} className="space-y-4">
          {addrError ? <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {addrError}
            </div> : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                {t("profile.addressLabel")}
              </label>
              <input
    type="text"
    required
    value={addrLabel}
    onChange={(e) => setAddrLabel(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                {t("profile.recipientName")}
              </label>
              <input
    type="text"
    required
    value={addrRecipient}
    onChange={(e) => setAddrRecipient(e.target.value)}
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                {t("profile.phone")}
              </label>
              <input
    type="text"
    required
    value={addrPhone}
    onChange={(e) => setAddrPhone(e.target.value)}
    placeholder="+62 812-3456-7890"
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
            </div>
          </div>

          <IndonesiaRegionPicker
    idPrefix="saved-addr"
    value={addrRegion}
    onChange={setAddrRegion}
    includeVillage
    showAddressDetails
    requireDistrict
    requireAddressDetails
    compact
  />

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <input
    type="checkbox"
    checked={addrIsDefault}
    onChange={(e) => setAddrIsDefault(e.target.checked)}
    className="h-4 w-4 rounded border-slate-300 text-emerald-700"
  />
            <span>{t("profile.setDefault")}</span>
          </label>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-3">
            <button
    type="button"
    onClick={() => setAddrModalOpen(false)}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
  >
              {t("common.cancel")}
            </button>
            <button
    type="submit"
    disabled={saving}
    className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
              {saving ? t("common.saving") : t("common.save")}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
    open={Boolean(deleteAddrTarget)}
    onClose={() => {
      setDeleteAddrError("");
      setDeleteAddrTarget(null);
    }}
    title={bi("Remove Saved Address", "Hapus Alamat Tersimpan")}
    subtitle={deleteAddrTarget ? `${deleteAddrTarget.label} · ${deleteAddrTarget.recipientName}` : ""}
  >
        <div className="space-y-4">
          {deleteAddrError ? <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {deleteAddrError}
            </div> : null}
          <p className="text-sm text-slate-600">
            {bi(
    "Are you sure you want to remove this Indonesian delivery address from your account?",
    "Apakah Anda yakin ingin menghapus alamat pengiriman Indonesia ini dari akun Anda?"
  )}
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <button
    type="button"
    disabled={deletingAddr}
    onClick={() => {
      setDeleteAddrError("");
      setDeleteAddrTarget(null);
    }}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
  >
              {t("common.cancel")}
            </button>
            <button
    type="button"
    disabled={deletingAddr}
    onClick={() => void handleDeleteAddressConfirmed()}
    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
  >
              {deletingAddr ? bi("Removing...", "Menghapus...") : t("common.delete")}
            </button>
          </div>
        </div>
      </Modal>
    </div>;
}
export {
  ProfilePage
};

import { useEffect, useState } from "react";
import { StatusText } from "../../components/StatusText";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import {
  formatDateID,
  formatIndonesiaRegionText,
  getIndonesianTimezone
} from "../../utils/formatters";
function AdminUsersPage({ mode = "users" }) {
  const { user: currentUser } = useAuth();
  const { bi, tStatus } = useLanguage();
  const userTz = currentUser?.regionLocation?.provinceCode || currentUser?.region;
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [roleFilter, setRoleFilter] = useState(
    mode === "farmers" ? "farmer" : "user"
  );
  const [search, setSearch] = useState("");
  useEffect(() => {
    setRoleFilter(mode === "farmers" ? "farmer" : "user");
  }, [mode]);
  const loadUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const query = roleFilter === "all" ? "" : `?role=${roleFilter}`;
      const res = await apiRequest(`/auth/users${query}`);
      setUsers(res.users);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load platform accounts.", "Tidak dapat memuat daftar akun platform.")
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void loadUsers();
  }, [roleFilter]);
  const handleUpdateUser = async (userId, patch) => {
    setUpdatingId(userId);
    setError("");
    setNotice("");
    try {
      await apiRequest(`/auth/users/${userId}`, {
        method: "PATCH",
        body: patch
      });
      setNotice(
        patch.isActive ? bi("Account activated successfully.", "Akun berhasil diaktifkan.") : bi("Account deactivated successfully.", "Akun berhasil dinonaktifkan.")
      );
      await loadUsers();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Failed to update account.", "Gagal memperbarui status akun.")
      );
    } finally {
      setUpdatingId(null);
    }
  };
  const filtered = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const fullRegion = formatIndonesiaRegionText(u.regionLocation).toLowerCase();
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.username.toLowerCase().includes(q) || u.organization.toLowerCase().includes(q) || (u.region || "").toLowerCase().includes(q) || fullRegion.includes(q);
  });
  const roleTabs = [
    { id: "all", label: bi("All Accounts", "Semua Akun") },
    { id: "user", label: bi("Users", "Pengguna") },
    { id: "farmer", label: bi("Farmers", "Petani") },
    { id: "admin", label: bi("Admins", "Admin") }
  ];
  return <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900">
          {mode === "farmers" ? bi("Farmer Management", "Manajemen Petani") : bi("User Management", "Manajemen Pengguna")}
        </h2>
        <p className="text-sm text-slate-600">
          {mode === "farmers" ? bi(
    "Review registered Indonesian farmers, inspect regional growers, and manage account activity.",
    "Tinjau petani Indonesia terdaftar, periksa wilayah budidaya, dan kelola status keaktifan akun."
  ) : bi(
    "Manage general platform users, verified consultant privileges, and account status.",
    "Kelola pengguna platform, hak istimewa konsultan terverifikasi, dan status akun."
  )}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <input
    type="search"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    placeholder={bi(
      "Search by name, username, email, region, or organization...",
      "Cari berdasarkan nama, username, email, wilayah, atau organisasi..."
    )}
    className="w-full max-w-md rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          {roleTabs.map((tab) => <button
    key={tab.id}
    type="button"
    onClick={() => setRoleFilter(tab.id)}
    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${roleFilter === tab.id ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
  >
              {tab.label}
            </button>)}
        </div>
      </div>

      {notice ? <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {notice}
        </div> : null}

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div> : null}

      {loading ? <div className="h-56 animate-pulse rounded-xl border border-slate-200 bg-white" /> : filtered.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-900">
            {bi("No matching accounts found", "Tidak ada akun yang cocok")}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {bi(
    "Try switching the role filter or clearing your search query.",
    "Coba ubah filter peran atau hapus kata kunci pencarian."
  )}
          </p>
        </div> : <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">{bi("Account", "Akun")}</th>
                  <th className="px-4 py-3">
                    {bi("Organization & Indonesian Region", "Organisasi & Wilayah Indonesia")}
                  </th>
                  <th className="px-4 py-3">{bi("Role", "Peran")}</th>
                  <th className="px-4 py-3">{bi("Consultant Privilege", "Hak Konsultan")}</th>
                  <th className="px-4 py-3">{bi("Status", "Status")}</th>
                  <th className="px-4 py-3">{bi("Last Login", "Login Terakhir")}</th>
                  <th className="px-4 py-3 text-right">{bi("Access Controls", "Kontrol Akses")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((u) => {
    const isSelf = u.id === currentUser?.id;
    const regionText = formatIndonesiaRegionText(u.regionLocation) || u.region;
    const tzCode = getIndonesianTimezone(
      u.regionLocation?.provinceCode,
      regionText
    ).code;
    return <tr key={u.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{u.name}</div>
                        <div className="font-mono text-xs text-slate-500">
                          @{u.username} · {u.email}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        <div>{u.organization}</div>
                        <div className="text-xs text-slate-500">
                          {regionText} · <span className="font-mono font-medium">{tzCode}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs font-semibold uppercase text-slate-700">
                          {tStatus(u.role)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {u.role === "user" || u.role === "farmer" ? u.isConsultant && !u.consultantSuspended ? <span className="text-xs font-semibold text-emerald-700">
                              {bi("Verified Consultant", "Konsultan Terverifikasi")}
                            </span> : u.consultantStatus !== "not_applied" ? <StatusText status={u.consultantSuspended ? "suspended" : u.consultantStatus} /> : <span className="text-xs text-slate-400">—</span> : <span className="text-xs text-slate-400">—</span>}
                      </td>
                      <td className="px-4 py-3">
                        <StatusText status={u.isActive ? "Active" : "Cancelled"} />
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-500">
                        {u.lastLoginAt ? formatDateID(u.lastLoginAt, userTz) : bi("Never", "Belum pernah")}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
      type="button"
      disabled={isSelf || updatingId === u.id}
      onClick={() => void handleUpdateUser(u.id, { isActive: !u.isActive })}
      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
    >
                          {updatingId === u.id ? bi("Updating...", "Memperbarui...") : u.isActive ? bi("Deactivate", "Nonaktifkan") : bi("Activate", "Aktifkan")}
                        </button>
                      </td>
                    </tr>;
  })}
              </tbody>
            </table>
          </div>
        </div>}
    </div>;
}
export {
  AdminUsersPage
};

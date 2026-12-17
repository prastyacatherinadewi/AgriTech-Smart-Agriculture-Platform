import { useEffect, useState } from "react";
import { Ban, RefreshCw, ShieldCheck, Star } from "lucide-react";
import { Modal } from "../../components/Modal";
import { StatusText } from "../../components/StatusText";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import { getLocalizedDemoText } from "../../utils/demoContentLocalization";
import { formatNumberID } from "../../utils/formatters";
function AdminConsultantManagePage() {
  const { bi, language, tStatus } = useLanguage();
  const [consultants, setConsultants] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [suspendTarget, setSuspendTarget] = useState(null);
  const [suspendReason, setSuspendReason] = useState("");
  const [modalError, setModalError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const loadConsultants = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest(
        "/consultants/manage"
      );
      setConsultants(res.consultants);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load verified consultants.", "Tidak dapat memuat konsultan terverifikasi.")
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void loadConsultants();
  }, []);
  const handleSuspendSubmit = async (e) => {
    e.preventDefault();
    if (!suspendTarget) return;
    setSubmitting(true);
    setModalError("");
    setNotice("");
    try {
      await apiRequest(`/consultants/${suspendTarget.id}/status`, {
        method: "PATCH",
        body: { action: "suspend", reason: suspendReason }
      });
      setNotice(
        bi(
          `${suspendTarget.name}'s consultant privileges were suspended. Base role (${tStatus(
            suspendTarget.role
          )}) and consultation history remain intact.`,
          `Hak konsultan ${suspendTarget.name} ditangguhkan. Peran utama (${tStatus(
            suspendTarget.role
          )}) dan riwayat konsultasi tetap tersimpan.`
        )
      );
      setSuspendTarget(null);
      setSuspendReason("");
      await loadConsultants();
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : bi("Failed to suspend consultant.", "Gagal menangguhkan konsultan.")
      );
    } finally {
      setSubmitting(false);
    }
  };
  const handleReactivate = async (consultant) => {
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      await apiRequest(`/consultants/${consultant.id}/status`, {
        method: "PATCH",
        body: { action: "reactivate" }
      });
      setNotice(
        bi(
          `${consultant.name}'s Verified Consultant privileges were reactivated.`,
          `Hak Konsultan Terverifikasi untuk ${consultant.name} telah diaktifkan kembali.`
        )
      );
      await loadConsultants();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Failed to reactivate consultant.", "Gagal mengaktifkan kembali konsultan.")
      );
    } finally {
      setSubmitting(false);
    }
  };
  const visible = consultants.filter((c) => {
    if (filter === "all") return true;
    if (filter === "suspended") return c.consultantSuspended || c.consultantStatus === "suspended";
    return !c.consultantSuspended && c.consultantStatus === "approved";
  });
  const filterTabs = [
    { id: "all", label: bi("All", "Semua") },
    { id: "approved", label: bi("Active", "Aktif") },
    { id: "suspended", label: bi("Suspended", "Ditangguhkan") }
  ];
  return <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            {bi("Consultant Management", "Manajemen Konsultan")}
          </h2>
          <p className="text-sm text-slate-600">
            {bi(
    "Monitor active & suspended consultants, inspect ratings and session counts, and suspend or reactivate advisory access without changing primary roles or history.",
    "Pantau konsultan aktif & ditangguhkan, periksa rating dan jumlah sesi, serta tangguhkan atau aktifkan kembali akses pendampingan tanpa mengubah peran utama maupun riwayat."
  )}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1.5">
          {filterTabs.map((tab) => <button
    key={tab.id}
    type="button"
    onClick={() => setFilter(tab.id)}
    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${filter === tab.id ? "bg-emerald-800 text-white" : "text-slate-600 hover:bg-slate-100"}`}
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

      {loading ? <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" /> : visible.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <ShieldCheck className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 text-base font-semibold text-slate-900">
            {bi("No consultants match this filter", "Tidak ada konsultan yang sesuai dengan filter ini")}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {bi(
    "Approve consultant applicants in Consultant Verification to manage them here.",
    "Setujui pendaftar konsultan di Verifikasi Konsultan untuk mengelolanya di sini."
  )}
          </p>
        </div> : <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-5 py-3.5">{bi("Consultant", "Konsultan")}</th>
                <th className="px-5 py-3.5">{bi("Primary Role", "Peran Utama")}</th>
                <th className="px-5 py-3.5">{bi("Expertise & Region", "Keahlian & Wilayah")}</th>
                <th className="px-5 py-3.5 text-right">{bi("Sessions", "Sesi")}</th>
                <th className="px-5 py-3.5 text-right">{bi("Rating", "Rating")}</th>
                <th className="px-5 py-3.5">{bi("Status", "Status")}</th>
                <th className="px-5 py-3.5 text-right">{bi("Actions", "Aksi")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((c) => <tr key={c.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <div className="font-semibold text-slate-900">{c.name}</div>
                    <div className="text-xs text-slate-500">
                      @{c.username} · {c.email}
                    </div>
                    {c.consultantSuspended && c.consultantSuspendedReason ? <div className="mt-1 text-xs text-red-700">
                        {bi("Reason:", "Alasan:")} {c.consultantSuspendedReason}
                      </div> : null}
                  </td>
                  <td className="px-5 py-4 text-slate-700">{tStatus(c.role)}</td>
                  <td className="px-5 py-4">
                    <div className="font-medium text-slate-800">
                      {getLocalizedDemoText(c.expertiseArea, language)}
                    </div>
                    <div className="text-xs text-slate-500">{c.region}</div>
                  </td>
                  <td className="px-5 py-4 text-right font-mono text-xs tabular-nums text-slate-700">
                    {formatNumberID(c.activeConsultationsCount, 0)} {bi("active", "aktif")} /{" "}
                    {formatNumberID(c.completedConsultationsCount, 0)} {bi("done", "selesai")}
                  </td>
                  <td className="px-5 py-4 text-right font-mono text-xs font-bold tabular-nums text-amber-700">
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                      {c.averageRating > 0 ? formatNumberID(c.averageRating, 1) : "—"} (
                      {formatNumberID(c.totalRatings, 0)})
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <StatusText
    status={c.consultantSuspended ? "suspended" : c.consultantStatus}
  />
                  </td>
                  <td className="px-5 py-4 text-right">
                    {c.consultantSuspended || c.consultantStatus === "suspended" ? <button
    type="button"
    disabled={submitting}
    onClick={() => void handleReactivate(c)}
    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900 disabled:opacity-50"
  >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>{bi("Reactivate", "Aktifkan Kembali")}</span>
                      </button> : <button
    type="button"
    disabled={submitting}
    onClick={() => {
      setSuspendReason("");
      setModalError("");
      setSuspendTarget(c);
    }}
    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
  >
                        <Ban className="h-3.5 w-3.5" />
                        <span>{bi("Suspend", "Tangguhkan")}</span>
                      </button>}
                  </td>
                </tr>)}
            </tbody>
          </table>
        </div>}

      <Modal
    open={Boolean(suspendTarget)}
    onClose={() => {
      setSuspendTarget(null);
      setModalError("");
    }}
    title={bi("Suspend Consultant Privileges", "Tangguhkan Hak Konsultan")}
    subtitle={suspendTarget ? bi(
      `Suspend advisory privileges for ${suspendTarget.name}. Primary account role (${tStatus(
        suspendTarget.role
      )}) and past consultations remain preserved.`,
      `Tangguhkan hak pendampingan untuk ${suspendTarget.name}. Peran akun utama (${tStatus(
        suspendTarget.role
      )}) dan riwayat konsultasi tetap terjaga.`
    ) : void 0}
  >
        <form onSubmit={handleSuspendSubmit} className="space-y-4">
          {modalError ? <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-800">
              {modalError}
            </div> : null}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {bi("Suspension Reason", "Alasan Penangguhan")}
            </label>
            <textarea
    rows={3}
    required
    minLength={5}
    value={suspendReason}
    onChange={(e) => setSuspendReason(e.target.value)}
    placeholder={bi(
      "Explain why consultant advisory access is temporarily suspended...",
      "Jelaskan mengapa akses pendampingan konsultan ditangguhkan sementara..."
    )}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
          </div>
          <div className="flex justify-end gap-3">
            <button
    type="button"
    onClick={() => setSuspendTarget(null)}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
  >
              {bi("Cancel", "Batal")}
            </button>
            <button
    type="submit"
    disabled={submitting}
    className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50"
  >
              {bi("Confirm Suspension", "Konfirmasi Penangguhan")}
            </button>
          </div>
        </form>
      </Modal>
    </div>;
}
export {
  AdminConsultantManagePage
};

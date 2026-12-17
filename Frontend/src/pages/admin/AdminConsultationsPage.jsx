import { useEffect, useState } from "react";
import { Eye, Star, Stethoscope } from "lucide-react";
import { Modal } from "../../components/Modal";
import { StatusText } from "../../components/StatusText";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import { getLocalizedDemoText } from "../../utils/demoContentLocalization";
import { formatDateTimeID, formatNumberID } from "../../utils/formatters";
function AdminConsultationsPage() {
  const { user } = useAuth();
  const { bi, language, tEnum, tStatus } = useLanguage();
  const userTz = user?.regionLocation?.provinceCode || user?.region;
  const [consultations, setConsultations] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detailData, setDetailData] = useState(null);
  const loadAll = async () => {
    setLoading(true);
    setError("");
    try {
      const query = statusFilter === "all" ? "" : `?status=${statusFilter}`;
      const res = await apiRequest(
        `/consultants/consultations${query}`
      );
      setConsultations(res.consultations);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load platform consultations.", "Tidak dapat memuat daftar konsultasi platform.")
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void loadAll();
  }, [statusFilter]);
  const inspectConsultation = async (id) => {
    try {
      const res = await apiRequest(`/consultants/consultations/${id}`);
      setDetailData(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load consultation detail.", "Tidak dapat memuat detail konsultasi.")
      );
    }
  };
  const filtered = consultations.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return getLocalizedDemoText(c.topic, language).toLowerCase().includes(q) || c.topic.toLowerCase().includes(q) || c.requesterName.toLowerCase().includes(q) || c.consultantName.toLowerCase().includes(q) || (c.requestCode || "").toLowerCase().includes(q);
  });
  const filterTabs = [
    { id: "all", label: bi("All", "Semua") },
    { id: "pending", label: bi("Pending", "Menunggu") },
    { id: "active", label: bi("Scheduled / Active", "Terjadwal / Aktif") },
    { id: "completed", label: bi("Completed", "Selesai") },
    { id: "rejected", label: bi("Rejected", "Ditolak") }
  ];
  return <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            {bi("Consultation Management", "Manajemen Konsultasi")}
          </h2>
          <p className="text-sm text-slate-600">
            {bi(
    "Platform-wide oversight of consultation requests, active sessions, reports, and ratings.",
    "Pengawasan menyeluruh atas permintaan konsultasi, sesi aktif, laporan pendampingan, dan rating."
  )}
          </p>
        </div>

        <input
    type="search"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    placeholder={bi(
      "Search topic, code, requester, or consultant...",
      "Cari topik, kode, pemohon, atau konsultan..."
    )}
    className="w-full max-w-xs rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
      </div>

      <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-2">
        {filterTabs.map((tab) => <button
    key={tab.id}
    type="button"
    onClick={() => setStatusFilter(tab.id)}
    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${statusFilter === tab.id ? "bg-emerald-800 text-white" : "text-slate-600 hover:bg-slate-100"}`}
  >
            {tab.label}
          </button>)}
      </div>

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div> : null}

      {loading ? <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" /> : filtered.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <Stethoscope className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 text-base font-semibold text-slate-900">
            {bi("No consultations match this filter", "Tidak ada konsultasi yang cocok dengan filter ini")}
          </p>
        </div> : <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-5 py-3.5">{bi("Code / Topic", "Kode / Topik")}</th>
                <th className="px-5 py-3.5">{bi("Requester", "Pemohon")}</th>
                <th className="px-5 py-3.5">{bi("Consultant", "Konsultan")}</th>
                <th className="px-5 py-3.5">{bi("Status", "Status")}</th>
                <th className="px-5 py-3.5 text-right">{bi("Rating", "Rating")}</th>
                <th className="px-5 py-3.5 text-right">{bi("Inspect", "Periksa")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((c) => <tr key={c._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <div className="font-mono text-xs text-slate-400">
                      {c.requestCode || "—"}
                    </div>
                    <div className="font-semibold text-slate-900">
                      {getLocalizedDemoText(c.topic, language)}
                    </div>
                    <div className="text-xs text-slate-500">
                      {tEnum("consultationCategory", c.category)}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-xs text-slate-700">
                    <div className="font-medium text-slate-900">{c.requesterName}</div>
                    <div className="text-slate-500">{tStatus(c.requesterRole)}</div>
                  </td>
                  <td className="px-5 py-4 text-xs font-medium text-slate-800">
                    {c.consultantName}
                  </td>
                  <td className="px-5 py-4">
                    <StatusText status={c.status} />
                  </td>
                  <td className="px-5 py-4 text-right font-mono text-xs tabular-nums">
                    {c.rating ? <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                        <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                        {formatNumberID(c.rating, 1)}/5
                      </span> : <span className="text-slate-400">—</span>}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
    type="button"
    onClick={() => void inspectConsultation(c._id)}
    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
  >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{bi("Details", "Detail")}</span>
                    </button>
                  </td>
                </tr>)}
            </tbody>
          </table>
        </div>}

      <Modal
    open={Boolean(detailData)}
    onClose={() => setDetailData(null)}
    title={detailData ? getLocalizedDemoText(detailData.consultation.topic, language) : bi("Consultation Inspection", "Pemeriksaan Konsultasi")}
    subtitle={detailData ? `${detailData.consultation.requesterName} → ${detailData.consultation.consultantName}` : void 0}
    maxWidthClass="max-w-2xl"
  >
        {detailData ? <div className="space-y-4 text-sm">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
              <div className="font-semibold text-slate-900">
                {bi("Initial Question", "Pertanyaan Awal")}
              </div>
              <p className="mt-1">{getLocalizedDemoText(detailData.consultation.question, language)}</p>
            </div>

            {detailData.report ? <div className="space-y-2 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 text-xs">
                <div className="font-bold text-emerald-900">
                  {bi("Submitted Advisory Report", "Laporan Pendampingan Terkirim")}
                </div>
                <div>
                  <span className="font-semibold">{bi("Diagnosis:", "Diagnosis:")} </span>
                  {getLocalizedDemoText(detailData.report.identifiedProblem, language)}
                </div>
                <div>
                  <span className="font-semibold">
                    {bi("Recommendations:", "Rekomendasi:")}{" "}
                  </span>
                  {getLocalizedDemoText(detailData.report.recommendations, language)}
                </div>
              </div> : null}

            <div>
              <div className="mb-1.5 text-xs font-semibold text-slate-500">
                {bi("Messages", "Pesan")} ({formatNumberID(detailData.messages.length, 0)})
              </div>
              <div className="max-h-56 space-y-2 overflow-y-auto">
                {detailData.messages.map((m) => <div
    key={m._id}
    className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs"
  >
                    <div className="flex justify-between font-semibold text-slate-800">
                      <span>{m.senderName}</span>
                      <span className="font-mono text-slate-400">
                        {formatDateTimeID(m.createdAt, userTz)}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-700">
                      {getLocalizedDemoText(m.message, language)}
                    </p>
                  </div>)}
              </div>
            </div>
          </div> : null}
      </Modal>
    </div>;
}
export {
  AdminConsultationsPage
};

import { useEffect, useState } from "react";
import { Eye, History, Star } from "lucide-react";
import { Modal } from "../../components/Modal";
import { StatusText } from "../../components/StatusText";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import { getLocalizedDemoText } from "../../utils/demoContentLocalization";
import { formatDateID, formatDateTimeID, formatNumberID } from "../../utils/formatters";
function ConsultantHistoryPage() {
  const { user } = useAuth();
  const { bi, language, tEnum, tStatus } = useLanguage();
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailData, setDetailData] = useState(null);
  const userTz = user?.regionLocation?.provinceCode || user?.region;
  useEffect(() => {
    const loadHistory = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await apiRequest(
          "/consultants/consultations?scope=inbox"
        );
        const past = res.consultations.filter(
          (c) => ["completed", "closed", "rejected", "cancelled"].includes(c.status)
        );
        setItems(past);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : bi("Unable to load consultation history.", "Gagal memuat riwayat konsultasi.")
        );
      } finally {
        setLoading(false);
      }
    };
    void loadHistory();
  }, []);
  const openDetail = async (id) => {
    setDetailLoading(true);
    try {
      const res = await apiRequest(`/consultants/consultations/${id}`);
      setDetailData(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : bi("Unable to load consultation record.", "Gagal memuat arsip konsultasi.")
      );
    } finally {
      setDetailLoading(false);
    }
  };
  const visibleItems = items.filter((item) => {
    if (filter === "all") return true;
    if (filter === "completed") return item.status === "completed" || item.status === "closed";
    return item.status === filter;
  });
  const filterLabels = {
    all: bi("All", "Semua"),
    completed: bi("Completed", "Selesai"),
    rejected: bi("Rejected", "Ditolak"),
    cancelled: bi("Cancelled", "Dibatalkan")
  };
  return <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            {bi("Consultation History", "Riwayat Konsultasi")}
          </h2>
          <p className="text-sm text-slate-600">
            {bi(
    "Review completed, declined, and closed consultations along with requester ratings and submitted reports.",
    "Tinjau konsultasi yang telah selesai, ditolak, dan ditutup beserta penilaian klien dan laporan."
  )}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1.5">
          {["all", "completed", "rejected", "cancelled"].map((tab) => <button
    key={tab}
    type="button"
    onClick={() => setFilter(tab)}
    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${filter === tab ? "bg-emerald-800 text-white" : "text-slate-600 hover:bg-slate-100"}`}
  >
              {filterLabels[tab]}
            </button>)}
        </div>
      </div>

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div> : null}

      {loading ? <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" /> : visibleItems.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <History className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 text-base font-semibold text-slate-900">
            {bi("No consultation history records yet", "Belum ada riwayat konsultasi")}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {bi(
    "Completed consultation sessions and their client reviews will appear here.",
    "Sesi konsultasi yang telah selesai beserta ulasan klien akan muncul di sini."
  )}
          </p>
        </div> : <div className="space-y-3">
          {visibleItems.map((item) => <div
    key={item._id}
    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5"
  >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  {item.requestCode ? <span className="font-mono text-xs font-semibold text-slate-500">
                      {item.requestCode}
                    </span> : null}
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {getLocalizedDemoText(item.topic, language)}
                  </h3>
                  <StatusText status={item.status} />
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  {bi("Client:", "Klien:")} {item.requesterName} ({tStatus(item.requesterRole)}) ·{" "}
                  {tEnum("consultationCategory", item.category)} ·{" "}
                  <span className="font-mono tabular-nums">
                    {formatDateID(item.completedAt || item.updatedAt, userTz)}
                  </span>
                </div>
                {item.rating ? <div className="mt-2 flex items-center gap-2 text-xs text-amber-700">
                    <span className="inline-flex items-center gap-1 font-mono font-bold">
                      <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                      {item.rating}/5
                    </span>
                    {item.review ? <span className="text-slate-600">
                        "{getLocalizedDemoText(item.review, language)}"
                      </span> : null}
                  </div> : null}
              </div>

              <button
    type="button"
    disabled={detailLoading}
    onClick={() => void openDetail(item._id)}
    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-700 hover:text-emerald-800"
  >
                <Eye className="h-3.5 w-3.5" />
                <span>{bi("View Record", "Lihat Arsip")}</span>
              </button>
            </div>)}
        </div>}

      <Modal
    open={Boolean(detailData)}
    onClose={() => setDetailData(null)}
    title={detailData?.consultation.topic ? getLocalizedDemoText(detailData.consultation.topic, language) : bi("Consultation Record", "Arsip Konsultasi")}
    subtitle={detailData ? `${detailData.consultation.requesterName} · ${tEnum(
      "consultationCategory",
      detailData.consultation.category
    )}` : void 0}
    maxWidthClass="max-w-2xl"
  >
        {detailData ? <div className="space-y-4 text-sm">
            {detailData.report ? <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50/50 p-4">
                <div className="font-display text-sm font-bold text-emerald-900">
                  {bi("Submitted Consultation Report", "Laporan Konsultasi Terkirim")}
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-600">
                    {bi("Summary:", "Ringkasan:")}{" "}
                  </span>
                  <span className="text-slate-800">
                    {getLocalizedDemoText(detailData.report.consultationSummary, language)}
                  </span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-600">
                    {bi("Identified Problem:", "Masalah Teridentifikasi:")}{" "}
                  </span>
                  <span className="text-slate-800">
                    {getLocalizedDemoText(detailData.report.identifiedProblem, language)}
                  </span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-600">
                    {bi("Recommendations:", "Rekomendasi:")}{" "}
                  </span>
                  <span className="text-slate-800">
                    {getLocalizedDemoText(detailData.report.recommendations, language)}
                  </span>
                </div>
              </div> : null}

            <div>
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                {bi("Message Transcript", "Transkrip Pesan")} (
                {formatNumberID(detailData.messages.length, 0)})
              </div>
              {detailData.messages.length === 0 ? <p className="text-xs text-slate-500">
                  {bi("No chat messages recorded.", "Tidak ada pesan chat tercatat.")}
                </p> : <div className="max-h-60 space-y-2 overflow-y-auto">
                  {detailData.messages.map((m) => <div
    key={m._id}
    className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs"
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
                </div>}
            </div>
          </div> : null}
      </Modal>
    </div>;
}
export {
  ConsultantHistoryPage
};

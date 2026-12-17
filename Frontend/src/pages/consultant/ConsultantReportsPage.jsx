import { useEffect, useState } from "react";
import { Eye, FileCheck2, Star } from "lucide-react";
import { Modal } from "../../components/Modal";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import { getLocalizedDemoText } from "../../utils/demoContentLocalization";
import { formatDateID } from "../../utils/formatters";
function ConsultantReportsPage() {
  const { user } = useAuth();
  const { bi, language, tEnum } = useLanguage();
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedReport, setSelectedReport] = useState(null);
  const userTz = user?.regionLocation?.provinceCode || user?.region;
  useEffect(() => {
    const loadReports = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await apiRequest(
          "/consultants/reports"
        );
        setReports(res.reports);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : bi("Unable to load consultation reports.", "Gagal memuat laporan konsultasi.")
        );
      } finally {
        setLoading(false);
      }
    };
    void loadReports();
  }, []);
  const filtered = reports.filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const localTitle = getLocalizedDemoText(r.issueTitle, language).toLowerCase();
    const localProblem = getLocalizedDemoText(r.identifiedProblem, language).toLowerCase();
    return r.issueTitle.toLowerCase().includes(q) || localTitle.includes(q) || r.requesterName.toLowerCase().includes(q) || r.category.toLowerCase().includes(q) || r.identifiedProblem.toLowerCase().includes(q) || localProblem.includes(q);
  });
  return <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            {bi("Consultation Reports", "Laporan Konsultasi")}
          </h2>
          <p className="text-sm text-slate-600">
            {bi(
    "Structured agronomic advisory reports submitted upon completing consultation sessions.",
    "Laporan pendampingan agronomi terstruktur yang dikirim setelah menyelesaikan sesi konsultasi."
  )}
          </p>
        </div>

        <input
    type="search"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    placeholder={bi(
      "Search reports by issue, client, or diagnosis...",
      "Cari laporan berdasarkan topik, klien, atau diagnosis..."
    )}
    className="w-full max-w-xs rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
      </div>

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div> : null}

      {loading ? <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" /> : filtered.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <FileCheck2 className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 text-base font-semibold text-slate-900">
            {bi("No consultation reports submitted yet", "Belum ada laporan konsultasi dikirim")}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {bi(
    "Complete an active consultation session and submit its structured report to archive it here.",
    "Selesaikan sesi konsultasi aktif dan kirim laporan terstrukturnya untuk mengarsipkannya di sini."
  )}
          </p>
        </div> : <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map((report) => {
    const linked = typeof report.consultationId === "object" ? report.consultationId : null;
    return <article
      key={report._id}
      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
    >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-medium text-emerald-800">
                        {tEnum("consultationCategory", report.category)}
                      </div>
                      <h3 className="mt-0.5 font-display text-base font-bold text-slate-900">
                        {getLocalizedDemoText(report.issueTitle, language)}
                      </h3>
                    </div>
                    {linked?.rating ? <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-amber-700">
                        <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                        {linked.rating}/5
                      </span> : null}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {bi("Client:", "Klien:")} {report.requesterName} ·{" "}
                    <span className="font-mono tabular-nums">
                      {formatDateID(report.createdAt, userTz)}
                    </span>
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm text-slate-700">
                    <span className="font-semibold text-slate-900">
                      {bi("Diagnosis:", "Diagnosis:")}{" "}
                    </span>
                    {getLocalizedDemoText(report.identifiedProblem, language)}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">
                      {bi("Recommendations:", "Rekomendasi:")}{" "}
                    </span>
                    {getLocalizedDemoText(report.recommendations, language)}
                  </p>
                </div>

                <div className="mt-4 flex justify-end border-t border-slate-100 pt-3">
                  <button
      type="button"
      onClick={() => setSelectedReport(report)}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-700 hover:text-emerald-800"
    >
                    <Eye className="h-3.5 w-3.5" />
                    <span>{bi("Read Full Report", "Baca Laporan Lengkap")}</span>
                  </button>
                </div>
              </article>;
  })}
        </div>}

      <Modal
    open={Boolean(selectedReport)}
    onClose={() => setSelectedReport(null)}
    title={selectedReport?.issueTitle ? getLocalizedDemoText(selectedReport.issueTitle, language) : bi("Consultation Report", "Laporan Konsultasi")}
    subtitle={selectedReport ? `${bi("Client:", "Klien:")} ${selectedReport.requesterName} · ${tEnum(
      "consultationCategory",
      selectedReport.category
    )}` : void 0}
    maxWidthClass="max-w-2xl"
  >
        {selectedReport ? <div className="space-y-4 text-sm">
            <div>
              <div className="text-xs font-semibold text-slate-500">
                {bi("Consultation Summary", "Ringkasan Konsultasi")}
              </div>
              <p className="mt-1 text-slate-800">
                {getLocalizedDemoText(selectedReport.consultationSummary, language)}
              </p>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500">
                {bi("Identified Problem", "Masalah Teridentifikasi")}
              </div>
              <p className="mt-1 text-slate-800">
                {getLocalizedDemoText(selectedReport.identifiedProblem, language)}
              </p>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500">
                {bi("Agronomic Analysis", "Analisis Agronomi")}
              </div>
              <p className="mt-1 text-slate-800">
                {getLocalizedDemoText(selectedReport.analysis, language)}
              </p>
            </div>
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-4">
              <div className="text-xs font-semibold text-emerald-900">
                {bi("Recommendations", "Rekomendasi")}
              </div>
              <p className="mt-1 text-slate-800">
                {getLocalizedDemoText(selectedReport.recommendations, language)}
              </p>
            </div>
            {selectedReport.suggestedTreatment ? <div>
                <div className="text-xs font-semibold text-slate-500">
                  {bi("Suggested Treatment", "Saran Penanganan")}
                </div>
                <p className="mt-1 text-slate-800">
                  {getLocalizedDemoText(selectedReport.suggestedTreatment, language)}
                </p>
              </div> : null}
            {selectedReport.followUpAdvice ? <div>
                <div className="text-xs font-semibold text-slate-500">
                  {bi("Follow-up Advice", "Saran Tindak Lanjut")}
                </div>
                <p className="mt-1 text-slate-800">
                  {getLocalizedDemoText(selectedReport.followUpAdvice, language)}
                </p>
              </div> : null}
          </div> : null}
      </Modal>
    </div>;
}
export {
  ConsultantReportsPage
};

import { Globe } from "lucide-react";
import { useLanguage } from "../hooks/useLanguage";
function LanguageSwitcher({ compact = false, darkSurface = false }) {
  const { language, setLanguage, savingLanguage, t } = useLanguage();
  return <div
    className={`inline-flex items-center gap-1 rounded-lg border p-0.5 ${darkSurface ? "border-emerald-800 bg-emerald-950/70 text-emerald-100" : "border-slate-200 bg-slate-50 text-slate-700"}`}
    role="group"
    aria-label={t("common.language")}
  >
      {!compact ? <span
    className={`inline-flex items-center gap-1 px-2 text-[11px] font-medium ${darkSurface ? "text-emerald-300" : "text-slate-500"}`}
  >
          <Globe className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t("common.language")}</span>
        </span> : null}
      <button
    type="button"
    disabled={savingLanguage}
    onClick={() => void setLanguage("en")}
    className={`rounded-md px-2 py-1 text-xs font-semibold transition-colors ${language === "en" ? darkSurface ? "bg-emerald-600 text-white" : "bg-emerald-800 text-white" : darkSurface ? "text-emerald-200 hover:bg-emerald-900" : "text-slate-600 hover:bg-white hover:text-slate-900"}`}
    aria-pressed={language === "en"}
  >
        EN
      </button>
      <button
    type="button"
    disabled={savingLanguage}
    onClick={() => void setLanguage("id")}
    className={`rounded-md px-2 py-1 text-xs font-semibold transition-colors ${language === "id" ? darkSurface ? "bg-emerald-600 text-white" : "bg-emerald-800 text-white" : darkSurface ? "text-emerald-200 hover:bg-emerald-900" : "text-slate-600 hover:bg-white hover:text-slate-900"}`}
    aria-pressed={language === "id"}
  >
        ID
      </button>
    </div>;
}
export {
  LanguageSwitcher
};

import { Globe } from "lucide-react";
import { useLanguage } from "../hooks/useLanguage";
function LanguageDropdown({ className = "" }) {
  const { language, setLanguage, savingLanguage, t } = useLanguage();
  return <div
    className={`inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-slate-700 transition-colors hover:border-emerald-700 ${className}`}
  >
      <Globe className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
      <select
    aria-label={t("common.language")}
    value={language}
    disabled={savingLanguage}
    onChange={(e) => void setLanguage(e.target.value)}
    className="cursor-pointer bg-transparent pr-0.5 text-xs font-semibold text-slate-700 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
  >
        <option value="en">EN</option>
        <option value="id">ID</option>
      </select>
    </div>;
}
export {
  LanguageDropdown
};

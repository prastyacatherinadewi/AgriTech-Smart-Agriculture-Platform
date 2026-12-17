import { useEffect, useState } from "react";
import { ArrowRight, Menu, Sprout, X } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { LanguageDropdown } from "./LanguageDropdown";
import { getDefaultHomePath } from "./ProtectedRoute";
import { useAuth } from "../hooks/useAuth";
import { useLanguage } from "../hooks/useLanguage";
function PublicLayout({ children }) {
  const { user } = useAuth();
  const { t, bi } = useLanguage();
  const { pathname } = useLocation();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const dashboardPath = user ? getDefaultHomePath(user) : "/login";
  useEffect(() => {
    window.scrollTo(0, 0);
    setMobileNavOpen(false);
  }, [pathname]);
  const navLinkClass = ({ isActive }) => `text-sm transition-colors whitespace-nowrap ${isActive ? "font-semibold text-emerald-800 underline decoration-emerald-700 decoration-2 underline-offset-8" : "font-medium text-slate-700 hover:text-emerald-800"}`;
  const mobileNavLinkClass = ({ isActive }) => `rounded-lg px-3 py-2 text-sm transition-colors ${isActive ? "bg-emerald-50 font-semibold text-emerald-900" : "font-medium text-slate-700 hover:bg-slate-50"}`;
  return <div className="flex min-h-screen flex-col bg-[#f6f8f7] text-slate-900">
      {
    /* Public Navigation Bar */
  }
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0f291e] text-emerald-400">
              <Sprout className="h-5 w-5" />
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-slate-900">
              AgriTech
            </span>
          </Link>

          <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
            <NavLink to="/" end className={navLinkClass}>
              {t("landing.nav.home")}
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              {t("landing.nav.about")}
            </NavLink>
            <NavLink to="/features" className={navLinkClass}>
              {t("landing.nav.features")}
            </NavLink>
          </nav>

          <div className="hidden shrink-0 items-center gap-2.5 md:flex">
            <LanguageDropdown />
            {user ? <Link
    to={dashboardPath}
    className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-900 whitespace-nowrap"
  >
                <span>{t("landing.nav.dashboard")}</span>
                <ArrowRight className="h-4 w-4" />
              </Link> : <>
                <Link
    to="/login"
    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:border-emerald-700 hover:text-emerald-800 whitespace-nowrap"
  >
                  {t("landing.nav.login")}
                </Link>
                <Link
    to="/register"
    className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-900 whitespace-nowrap"
  >
                  {t("landing.nav.register")}
                </Link>
              </>}
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <LanguageDropdown />
            <button
    type="button"
    onClick={() => setMobileNavOpen((prev) => !prev)}
    aria-label={bi("Toggle navigation menu", "Buka menu navigasi")}
    className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
  >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileNavOpen ? <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-2">
              <NavLink to="/" end className={mobileNavLinkClass}>
                {t("landing.nav.home")}
              </NavLink>
              <NavLink to="/about" className={mobileNavLinkClass}>
                {t("landing.nav.about")}
              </NavLink>
              <NavLink to="/features" className={mobileNavLinkClass}>
                {t("landing.nav.features")}
              </NavLink>
              <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
                {user ? <Link
    to={dashboardPath}
    className="rounded-lg bg-emerald-800 px-4 py-2.5 text-center text-sm font-semibold text-white"
  >
                    {t("landing.nav.dashboard")}
                  </Link> : <>
                    <Link
    to="/login"
    className="rounded-lg border border-slate-300 px-4 py-2.5 text-center text-sm font-semibold text-slate-800"
  >
                      {t("landing.nav.login")}
                    </Link>
                    <Link
    to="/register"
    className="rounded-lg bg-emerald-800 px-4 py-2.5 text-center text-sm font-semibold text-white"
  >
                      {t("landing.nav.register")}
                    </Link>
                  </>}
              </div>
            </div>
          </div> : null}
      </header>

      <main className="flex-1">{children}</main>

      {
    /* Footer */
  }
      <footer className="border-t border-emerald-950/20 bg-[#0f291e] text-emerald-100">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-12 lg:px-8">
          <div className="space-y-3 md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <Sprout className="h-5 w-5 text-emerald-400" />
              <span className="font-display text-lg font-bold text-white">AgriTech</span>
            </Link>
            <p className="max-w-md text-xs leading-relaxed text-emerald-200/80 sm:text-sm">
              {t("landing.footer.description")}
            </p>
          </div>

          <div className="space-y-3 md:col-span-3">
            <div className="text-xs font-bold tracking-wider text-emerald-300 uppercase">
              {t("landing.footer.navigationTitle")}
            </div>
            <div className="flex flex-col gap-2 text-sm text-emerald-100/85">
              <Link to="/" className="hover:text-white">
                {t("landing.nav.home")}
              </Link>
              <Link to="/about" className="hover:text-white">
                {t("landing.nav.about")}
              </Link>
              <Link to="/features" className="hover:text-white">
                {t("landing.nav.features")}
              </Link>
              <Link to="/login" className="hover:text-white">
                {t("landing.nav.login")}
              </Link>
              <Link to="/register" className="hover:text-white">
                {t("landing.nav.register")}
              </Link>
            </div>
          </div>

          <div className="space-y-3 md:col-span-4">
            <div className="text-xs font-bold tracking-wider text-emerald-300 uppercase">
              {t("landing.footer.standardsTitle")}
            </div>
            <p className="text-xs leading-relaxed text-emerald-200/80 sm:text-sm">
              {t("landing.footer.standardsNote")}
            </p>
          </div>
        </div>
        <div className="border-t border-emerald-900/70">
          <div className="mx-auto max-w-7xl px-4 py-4 text-xs text-emerald-200/70 sm:px-6 lg:px-8">
            © {(/* @__PURE__ */ new Date()).getFullYear()} {t("landing.footer.copyright")}
          </div>
        </div>
      </footer>
    </div>;
}
export {
  PublicLayout
};

import { useState } from "react";
import { ArrowRight, Compass, Layers } from "lucide-react";
import { Link } from "react-router-dom";
import { getDefaultHomePath } from "../../components/ProtectedRoute";
import { PublicLayout } from "../../components/PublicLayout";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { SHOWCASE_ITEMS } from "./publicData";
function LandingPage() {
  const { user } = useAuth();
  const { t, bi } = useLanguage();
  const [activeShowcaseId, setActiveShowcaseId] = useState(SHOWCASE_ITEMS[0].id);
  const activeShowcase = SHOWCASE_ITEMS.find((item) => item.id === activeShowcaseId) || SHOWCASE_ITEMS[0];
  const dashboardPath = user ? getDefaultHomePath(user) : "/login";
  return <PublicLayout>
      {
    /* Hero Section */
  }
      <section className="border-b border-slate-200/70 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <div className="space-y-6 lg:col-span-6">
            <h1
    className="font-display font-bold tracking-tight text-slate-900 text-balance"
    style={{ fontSize: "clamp(2.25rem, 4.2vw, 3.5rem)", lineHeight: 1.08 }}
  >
              {t("landing.hero.headline")}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              {t("landing.hero.subtitle")}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
    to={user ? dashboardPath : "/register"}
    className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-900"
  >
                <span>
                  {user ? t("landing.nav.dashboard") : t("landing.hero.primaryCta")}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
    to="/features"
    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition-colors hover:border-emerald-700 hover:text-emerald-800"
  >
                <span>{t("landing.hero.secondaryCta")}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
              <img
    src="/src/assets/images/preview_dashboard.png"
    alt={t("landing.hero.heroImageAlt")}
    referrerPolicy="no-referrer"
    className="aspect-video w-full rounded-xl object-cover object-top"
  />
            </div>
          </div>
        </div>
      </section>

      {
    /* Interactive Digital Platform Showcase */
  }
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {t("landing.showcase.title")}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            {t("landing.showcase.subtitle")}
          </p>
        </div>

        {
    /* Highlighted Platform Preview */
  }
        <div className="mt-10 grid grid-cols-1 items-center gap-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 lg:grid-cols-12">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 lg:col-span-7">
            <img
    src={activeShowcase.image}
    alt={t(activeShowcase.titleKey)}
    referrerPolicy="no-referrer"
    className="aspect-video w-full object-cover object-top"
  />
          </div>
          <div className="space-y-4 lg:col-span-5">
            <h3 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
              {t(activeShowcase.titleKey)}
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              {t(activeShowcase.descKey)}
            </p>
            <div className="grid grid-cols-2 gap-2 pt-2">
              {SHOWCASE_ITEMS.map((item) => {
    const selected = item.id === activeShowcase.id;
    return <button
      key={item.id}
      type="button"
      onClick={() => setActiveShowcaseId(item.id)}
      className={`rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors ${selected ? "border-emerald-800 bg-emerald-800 text-white" : "border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-700 hover:text-emerald-900"}`}
    >
                    <span className="line-clamp-1">{t(item.titleKey)}</span>
                  </button>;
  })}
            </div>
          </div>
        </div>

        {
    /* All 8 Real Platform Screen Cards */
  }
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SHOWCASE_ITEMS.map((item) => <button
    key={item.id}
    type="button"
    onClick={() => setActiveShowcaseId(item.id)}
    className={`group flex flex-col overflow-hidden rounded-xl border bg-white text-left transition-colors ${item.id === activeShowcase.id ? "border-emerald-700" : "border-slate-200 hover:border-emerald-600"}`}
  >
              <div className="overflow-hidden border-b border-slate-100 bg-slate-50">
                <img
    src={item.image}
    alt={t(item.titleKey)}
    referrerPolicy="no-referrer"
    className="aspect-video w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
  />
              </div>
              <div className="p-4">
                <h4 className="font-display text-sm font-bold text-slate-900">
                  {t(item.titleKey)}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {t(item.descKey)}
                </p>
              </div>
            </button>)}
        </div>
      </section>

      {
    /* Dedicated Route Cards for About & Features */
  }
      <section className="border-y border-slate-200/80 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-14 sm:px-6 md:grid-cols-2 lg:px-8">
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#f6f8f7] p-7">
            <div className="space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-800 text-white">
                <Compass className="h-5 w-5" />
              </div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                {t("landing.about.title")}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                {t("landing.about.subtitle")}
              </p>
            </div>
            <div className="mt-6">
              <Link
    to="/about"
    className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-900 hover:underline"
  >
                <span>{bi("Read About Us", "Pelajari Tentang Kami")}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#f6f8f7] p-7">
            <div className="space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-800 text-white">
                <Layers className="h-5 w-5" />
              </div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                {t("landing.features.title")}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                {t("landing.features.subtitle")}
              </p>
            </div>
            <div className="mt-6">
              <Link
    to="/features"
    className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-900 hover:underline"
  >
                <span>{bi("Explore All 9 Features", "Lihat Seluruh 9 Fitur")}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {
    /* Call to Action */
  }
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#0f291e] p-8 text-white sm:p-10 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {t("landing.cta.title")}
            </h2>
            <p className="text-sm leading-relaxed text-emerald-100/85 sm:text-base">
              {t("landing.cta.subtitle")}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <Link
    to={user ? dashboardPath : "/register"}
    className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
  >
              <span>{user ? t("landing.nav.dashboard") : t("landing.cta.primary")}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            {!user ? <Link
    to="/login"
    className="rounded-lg border border-emerald-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-900/70"
  >
                {t("landing.cta.secondary")}
              </Link> : null}
          </div>
        </div>
      </section>
    </PublicLayout>;
}
export {
  LandingPage
};

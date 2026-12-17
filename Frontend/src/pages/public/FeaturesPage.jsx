import { useState } from "react";
import {
  Activity,
  ArrowRight,
  CloudSun,
  FlaskConical,
  Lightbulb,
  MapPinned,
  MessageSquare,
  ShoppingBag,
  Sprout,
  Stethoscope
} from "lucide-react";
import { Link } from "react-router-dom";
import { getDefaultHomePath } from "../../components/ProtectedRoute";
import { PublicLayout } from "../../components/PublicLayout";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { SHOWCASE_ITEMS } from "./publicData";
const FEATURE_ITEMS = [
  {
    icon: MapPinned,
    titleKey: "landing.features.items.0.title",
    descKey: "landing.features.items.0.description"
  },
  {
    icon: Sprout,
    titleKey: "landing.features.items.1.title",
    descKey: "landing.features.items.1.description"
  },
  {
    icon: Activity,
    titleKey: "landing.features.items.2.title",
    descKey: "landing.features.items.2.description"
  },
  {
    icon: FlaskConical,
    titleKey: "landing.features.items.3.title",
    descKey: "landing.features.items.3.description"
  },
  {
    icon: CloudSun,
    titleKey: "landing.features.items.4.title",
    descKey: "landing.features.items.4.description"
  },
  {
    icon: Lightbulb,
    titleKey: "landing.features.items.5.title",
    descKey: "landing.features.items.5.description"
  },
  {
    icon: ShoppingBag,
    titleKey: "landing.features.items.6.title",
    descKey: "landing.features.items.6.description"
  },
  {
    icon: Stethoscope,
    titleKey: "landing.features.items.7.title",
    descKey: "landing.features.items.7.description"
  },
  {
    icon: MessageSquare,
    titleKey: "landing.features.items.8.title",
    descKey: "landing.features.items.8.description"
  }
];
function FeaturesPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [activeShowcaseId, setActiveShowcaseId] = useState(SHOWCASE_ITEMS[0].id);
  const activeShowcase = SHOWCASE_ITEMS.find((item) => item.id === activeShowcaseId) || SHOWCASE_ITEMS[0];
  const dashboardPath = user ? getDefaultHomePath(user) : "/register";
  return <PublicLayout>
      {
    /* Header */
  }
      <section className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 text-center sm:px-6 lg:px-8 lg:py-16">
          <h1 className="mx-auto max-w-3xl font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            {t("landing.features.title")}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            {t("landing.features.subtitle")}
          </p>
        </div>
      </section>

      {
    /* 9 Core Capabilities Grid */
  }
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURE_ITEMS.map((item) => {
    const Icon = item.icon;
    return <div
      key={item.titleKey}
      className="rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-emerald-700/60"
    >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 font-display text-base font-bold text-slate-900">
                  {t(item.titleKey)}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{t(item.descKey)}</p>
              </div>;
  })}
        </div>
      </section>

      {
    /* Interactive Interface Explorer */
  }
      <section className="border-t border-slate-200/80 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {t("landing.showcase.title")}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              {t("landing.showcase.subtitle")}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 items-center gap-8 rounded-2xl border border-slate-200 bg-[#f6f8f7] p-5 sm:p-8 lg:grid-cols-12">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-7">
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
      className={`rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors ${selected ? "border-emerald-800 bg-emerald-800 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-emerald-700 hover:text-emerald-900"}`}
    >
                      <span className="line-clamp-1">{t(item.titleKey)}</span>
                    </button>;
  })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {
    /* Bottom CTA */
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
  FeaturesPage
};

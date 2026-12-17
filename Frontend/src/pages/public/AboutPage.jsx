import { ArrowRight, CheckCircle2, Globe2, ShieldCheck, ShoppingBag, Tractor, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { getDefaultHomePath } from "../../components/ProtectedRoute";
import { PublicLayout } from "../../components/PublicLayout";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
function AboutPage() {
  const { user } = useAuth();
  const { t, bi } = useLanguage();
  const dashboardPath = user ? getDefaultHomePath(user) : "/register";
  const pillars = [
    {
      icon: Globe2,
      title: bi("38 Indonesian Provinces Covered", "Cakupan 38 Provinsi di Indonesia"),
      description: bi(
        "Every farm profile, weather query, shipping address, and regional marketplace filter follows official cascading Indonesian administrative data.",
        "Setiap profil lahan, prakiraan cuaca, alamat pengiriman, dan filter marketplace mengikuti data administratif resmi Indonesia secara berjenjang."
      )
    },
    {
      icon: ShieldCheck,
      title: bi("Verified Farmer & Consultant Workflows", "Verifikasi Petani & Konsultan Terpercaya"),
      description: bi(
        "New members register securely as standard Users and can apply with credentials to unlock Farmer operations or verified Consultant advisory tools.",
        "Setiap anggota baru terdaftar sebagai Pengguna standar dan dapat mengajukan verifikasi resmi untuk membuka fitur Petani maupun Konsultan agronomi."
      )
    },
    {
      icon: CheckCircle2,
      title: bi("Transparent Rupiah (IDR) & Regional Timezones", "Transparansi Rupiah (Rp) & Zona Waktu Regional"),
      description: bi(
        "All marketplace transactions use Indonesian Rupiah (Rp) while field telemetry aligns cleanly with WIB, WITA, and WIT timezones.",
        "Seluruh transaksi marketplace menggunakan mata uang Rupiah (Rp) dan data lapangan selaras dengan zona waktu WIB, WITA, dan WIT."
      )
    }
  ];
  return <PublicLayout>
      {
    /* Page Hero */
  }
      <section className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="space-y-5 lg:col-span-6">
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              {t("landing.about.title")}
            </h1>
            <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
              {t("landing.about.subtitle")}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
    to="/features"
    className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-900"
  >
                <span>{t("landing.hero.secondaryCta")}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
    to={user ? dashboardPath : "/register"}
    className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-emerald-700 hover:text-emerald-800"
  >
                {user ? t("landing.nav.dashboard") : t("landing.hero.primaryCta")}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#0f291e] p-2 shadow-sm">
              <img
    src="/src/assets/images/agritech_hero_farm_1796353310642.jpg"
    alt={bi(
      "Aerial view of sustainable Indonesian farmland and greenhouses",
      "Tampilan udara lahan pertanian berkelanjutan dan rumah kaca modern"
    )}
    referrerPolicy="no-referrer"
    className="aspect-video w-full rounded-xl object-cover"
  />
            </div>
          </div>
        </div>
      </section>

      {
    /* Role Value Propositions */
  }
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-800 text-white">
              <Tractor className="h-5 w-5" />
            </div>
            <h2 className="mt-5 font-display text-lg font-bold text-slate-900">
              {t("landing.about.cards.0.title")}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              {t("landing.about.cards.0.description")}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-800 text-white">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <h2 className="mt-5 font-display text-lg font-bold text-slate-900">
              {t("landing.about.cards.1.title")}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              {t("landing.about.cards.1.description")}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-800 text-white">
              <Users className="h-5 w-5" />
            </div>
            <h2 className="mt-5 font-display text-lg font-bold text-slate-900">
              {t("landing.about.cards.2.title")}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              {t("landing.about.cards.2.description")}
            </p>
          </div>
        </div>
      </section>

      {
    /* Regional Standards & Architecture */
  }
      <section className="border-y border-slate-200/80 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {bi(
    "Regional Standards Built for Indonesian Agriculture",
    "Standar Regional untuk Pertanian Indonesia"
  )}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              {bi(
    "Designed from the ground up around local geography, Rupiah trade, and accountable role governance.",
    "Dirancang menyeluruh mengikuti struktur wilayah Nusantara, transaksi Rupiah, dan tata kelola peran yang terverifikasi."
  )}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {pillars.map((pillar) => {
    const Icon = pillar.icon;
    return <div key={pillar.title} className="rounded-xl border border-slate-200 bg-[#f6f8f7] p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-slate-900">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{pillar.description}</p>
                </div>;
  })}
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
  AboutPage
};

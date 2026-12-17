import { useState } from "react";
import { ArrowLeft, Eye, EyeOff, Sprout, UserPlus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {
  createEmptyIndonesiaRegion,
  IndonesiaRegionPicker
} from "../../components/IndonesiaRegionPicker";
import { LanguageDropdown } from "../../components/LanguageDropdown";
import { getDefaultHomePath } from "../../components/ProtectedRoute";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { mapAuthServerError, pickMessage } from "./authI18n";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9._-]+$/;
function RegisterPage() {
  const { register } = useAuth();
  const { language, t, bi } = useLanguage();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [regionLocation, setRegionLocation] = useState(
    () => createEmptyIndonesiaRegion()
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedUsername = username.trim();
    if (trimmedName.length < 2) {
      setErrorMsg({
        en: "Full name must be at least 2 characters.",
        id: "Nama lengkap minimal 2 karakter."
      });
      return;
    }
    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      setErrorMsg({
        en: "Please enter a valid email address.",
        id: "Masukkan alamat email yang valid."
      });
      return;
    }
    if (trimmedUsername.length < 3) {
      setErrorMsg({
        en: "Username must be at least 3 characters.",
        id: "Nama pengguna minimal 3 karakter."
      });
      return;
    }
    if (trimmedUsername.length > 40 || !USERNAME_REGEX.test(trimmedUsername)) {
      setErrorMsg({
        en: "Username may only contain letters, numbers, dots (.), underscores (_), or hyphens (-).",
        id: "Nama pengguna hanya boleh berisi huruf, angka, titik (.), garis bawah (_), atau tanda hubung (-)."
      });
      return;
    }
    if (password.length < 8) {
      setErrorMsg({
        en: "Password must be at least 8 characters.",
        id: "Kata sandi minimal 8 karakter."
      });
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg({
        en: "Password and confirmation password do not match.",
        id: "Kata sandi dan konfirmasi kata sandi tidak cocok."
      });
      return;
    }
    setLoading(true);
    try {
      const registeredUser = await register({
        name: trimmedName,
        email: trimmedEmail,
        username: trimmedUsername,
        password,
        confirmPassword,
        regionLocation: regionLocation.provinceCode ? regionLocation : void 0,
        language
      });
      if (!registeredUser || !registeredUser.role) {
        setErrorMsg({
          en: "Registration succeeded but user session was incomplete. Please sign in.",
          id: "Pendaftaran berhasil tetapi sesi pengguna belum lengkap. Silakan masuk kembali."
        });
        return;
      }
      setSuccessMsg({
        en: "Account created! Redirecting to your AgriTech dashboard...",
        id: "Akun berhasil dibuat! Mengalihkan ke dasbor AgriTech Anda..."
      });
      navigate(getDefaultHomePath(registeredUser), { replace: true });
    } catch (err) {
      setErrorMsg(
        mapAuthServerError(err instanceof Error ? err.message : void 0, {
          en: "Registration failed. Please verify your details.",
          id: "Pendaftaran gagal. Silakan periksa kembali data Anda."
        })
      );
    } finally {
      setLoading(false);
    }
  };
  return <div className="min-h-screen bg-[#f6f8f7] lg:grid lg:h-screen lg:grid-cols-12 lg:overflow-hidden">
      {
    /* Left Brand Showcase */
  }
      <div className="relative flex flex-col justify-between bg-[#0f291e] px-5 py-4 text-white lg:col-span-5 lg:h-screen lg:p-8">
        <Link to="/" className="inline-flex w-fit items-center gap-2.5">
          <Sprout className="h-6 w-6 text-emerald-400" />
          <span className="font-display text-xl font-bold tracking-tight">AgriTech</span>
        </Link>

        <div className="hidden space-y-4 lg:block">
          <h1 className="max-w-lg font-display text-2xl font-bold leading-tight tracking-tight text-balance xl:text-3xl">
            {t("auth.signUpHeroTitle")}
          </h1>
          <p className="max-w-lg text-sm leading-relaxed text-emerald-100/85 xl:text-base">
            {t("auth.signUpHeroSubtitle")}
          </p>

          <div className="overflow-hidden rounded-xl border border-emerald-800/70 bg-emerald-950/60">
            <img
    src="/src/assets/images/agritech_hero_farm_1796353310642.jpg"
    alt={bi(
      "Aerial view of modern precision agriculture farmland",
      "Tampilan udara lahan pertanian modern presisi"
    )}
    referrerPolicy="no-referrer"
    className="h-44 w-full object-cover xl:h-56"
  />
          </div>
        </div>

        <p className="hidden text-xs text-emerald-200/70 lg:block">{t("auth.signUpHeroFooter")}</p>
      </div>

      {
    /* Right Registration Form (Single-Screen Desktop with Safe Fallback Scroll) */
  }
      <div className="flex flex-col items-center p-4 sm:p-6 lg:col-span-7 lg:h-screen lg:overflow-y-auto lg:px-8 lg:py-4">
        <div className="my-auto w-full max-w-xl">
          {
    /* Top Utility Strip: Back Home + Consistent EN/ID Dropdown */
  }
          <div className="mb-2.5 flex w-full items-center justify-between gap-3">
            <Link
    to="/"
    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-emerald-800"
  >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{bi("Back to Home", "Kembali ke Beranda")}</span>
            </Link>

            <LanguageDropdown />
          </div>

          <div className="w-full space-y-3 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
              {t("auth.signUpTitle")}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">{t("auth.signUpSubtitle")}</p>
          </div>

          {errorMsg ? <div
    role="alert"
    className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
  >
              {pickMessage(errorMsg, language)}
            </div> : null}

          {successMsg ? <div
    role="status"
    className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900"
  >
              {pickMessage(successMsg, language)}
            </div> : null}

          <form noValidate onSubmit={handleSubmit} className="space-y-2.5">
            <div>
              <label
    htmlFor="reg-name"
    className="mb-1 block text-xs font-medium text-slate-700"
  >
                {t("auth.fullName")}
              </label>
              <input
    id="reg-name"
    type="text"
    value={name}
    onChange={(e) => setName(e.target.value)}
    placeholder={bi("e.g. Sari Wulandari", "mis. Sari Wulandari")}
    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
  />
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label
    htmlFor="reg-email"
    className="mb-1 block text-xs font-medium text-slate-700"
  >
                  {t("auth.email")}
                </label>
                <input
    id="reg-email"
    type="email"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    placeholder={bi("name@example.id", "nama@contoh.id")}
    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
  />
              </div>

              <div>
                <label
    htmlFor="reg-username"
    className="mb-1 block text-xs font-medium text-slate-700"
  >
                  {t("auth.username")}
                </label>
                <input
    id="reg-username"
    type="text"
    value={username}
    onChange={(e) => setUsername(e.target.value)}
    placeholder="sari.wulandari"
    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
  />
              </div>
            </div>

            <div>
              <p className="mb-1 text-xs font-medium text-slate-700">{t("auth.regionOptional")}</p>
              <IndonesiaRegionPicker
    idPrefix="register-region"
    value={regionLocation}
    onChange={setRegionLocation}
    includeVillage={false}
    ultraCompact
  />
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label
    htmlFor="reg-password"
    className="mb-1 block text-xs font-medium text-slate-700"
  >
                  {t("auth.password")}
                </label>
                <div className="relative">
                  <input
    id="reg-password"
    type={showPassword ? "text" : "password"}
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    placeholder={bi("Min 8 characters", "Minimal 8 karakter")}
    className="w-full rounded-lg border border-slate-300 py-1.5 pl-3 pr-9 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
  />
                  <button
    type="button"
    onClick={() => setShowPassword((prev) => !prev)}
    aria-label={showPassword ? bi("Hide password", "Sembunyikan kata sandi") : bi("Show password", "Tampilkan kata sandi")}
    title={showPassword ? bi("Hide password", "Sembunyikan kata sandi") : bi("Show password", "Tampilkan kata sandi")}
    className="absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-500 transition-colors hover:text-slate-700"
  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
    htmlFor="reg-confirm-password"
    className="mb-1 block text-xs font-medium text-slate-700"
  >
                  {t("auth.confirmPassword")}
                </label>
                <div className="relative">
                  <input
    id="reg-confirm-password"
    type={showConfirmPassword ? "text" : "password"}
    value={confirmPassword}
    onChange={(e) => setConfirmPassword(e.target.value)}
    placeholder={bi("Re-enter password", "Ulangi kata sandi")}
    className="w-full rounded-lg border border-slate-300 py-1.5 pl-3 pr-9 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
  />
                  <button
    type="button"
    onClick={() => setShowConfirmPassword((prev) => !prev)}
    aria-label={showConfirmPassword ? bi("Hide password", "Sembunyikan kata sandi") : bi("Show password", "Tampilkan kata sandi")}
    title={showConfirmPassword ? bi("Hide password", "Sembunyikan kata sandi") : bi("Show password", "Tampilkan kata sandi")}
    className="absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-500 transition-colors hover:text-slate-700"
  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>

            <button
    type="submit"
    disabled={loading}
    className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-900 disabled:opacity-60"
  >
              <UserPlus className="h-4 w-4" />
              <span>{loading ? t("auth.creatingAccount") : t("auth.createAccount")}</span>
            </button>
          </form>

            <div className="border-t border-slate-200 pt-3 text-xs text-slate-600 sm:text-sm">
              <span>{t("auth.alreadyHaveAccount")} </span>
              <Link to="/login" className="font-semibold text-emerald-800 hover:underline">
                {t("auth.signInLink")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>;
}
export {
  RegisterPage
};

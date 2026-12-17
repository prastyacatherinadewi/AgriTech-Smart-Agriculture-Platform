import { useEffect, useState } from "react";
import { ArrowLeft, Eye, EyeOff, KeyRound, ShieldCheck, Sprout } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { LanguageDropdown } from "../../components/LanguageDropdown";
import { Modal } from "../../components/Modal";
import { getDefaultHomePath } from "../../components/ProtectedRoute";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import { mapAuthServerError, pickMessage } from "./authI18n";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9._-]+$/;
function LoginPage() {
  const { login, setupAdmin, sessionNotice, clearSessionNotice } = useAuth();
  const { language, t, bi } = useLanguage();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [adminStatus, setAdminStatus] = useState({
    adminClaimed: true,
    requiresBootstrapPasscode: false,
    databaseConnected: true,
    checked: false
  });
  const [setupModalOpen, setSetupModalOpen] = useState(false);
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [adminPasscode, setAdminPasscode] = useState("");
  const [showAdminPasscode, setShowAdminPasscode] = useState(false);
  const [setupErrorMsg, setSetupErrorMsg] = useState(null);
  useEffect(() => {
    let mounted = true;
    apiRequest("/auth/admin-status").then((res) => {
      if (!mounted) return;
      setAdminStatus({
        adminClaimed: Boolean(res.adminClaimed),
        requiresBootstrapPasscode: Boolean(res.requiresBootstrapPasscode),
        databaseConnected: res.databaseConnected !== false,
        checked: true
      });
    }).catch(() => {
      if (!mounted) return;
      setAdminStatus((prev) => ({
        ...prev,
        databaseConnected: false,
        checked: true
      }));
    });
    return () => {
      mounted = false;
    };
  }, []);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);
    clearSessionNotice();
    const trimmedIdentifier = identifier.trim();
    if (!trimmedIdentifier) {
      setErrorMsg({
        en: "Email or username is required.",
        id: "Email atau nama pengguna wajib diisi."
      });
      return;
    }
    if (!password) {
      setErrorMsg({
        en: "Password is required.",
        id: "Kata sandi wajib diisi."
      });
      return;
    }
    setLoading(true);
    try {
      const loggedUser = await login(trimmedIdentifier, password);
      if (!loggedUser || !loggedUser.role) {
        setErrorMsg({
          en: "Login response did not contain a valid user role. Please try again.",
          id: "Respons masuk tidak memuat peran pengguna yang valid. Silakan coba lagi."
        });
        return;
      }
      navigate(getDefaultHomePath(loggedUser), { replace: true });
    } catch (err) {
      setErrorMsg(
        mapAuthServerError(err instanceof Error ? err.message : void 0, {
          en: "Login failed. Please check your credentials.",
          id: "Gagal masuk. Periksa kembali kredensial Anda."
        })
      );
    } finally {
      setLoading(false);
    }
  };
  const handleAdminSetup = async (e) => {
    e.preventDefault();
    setSetupErrorMsg(null);
    const trimmedName = adminName.trim();
    const trimmedEmail = adminEmail.trim();
    const trimmedUsername = adminUsername.trim();
    if (trimmedName.length < 2) {
      setSetupErrorMsg({
        en: "Full name must be at least 2 characters.",
        id: "Nama lengkap minimal 2 karakter."
      });
      return;
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setSetupErrorMsg({
        en: "Please enter a valid email address.",
        id: "Masukkan alamat email yang valid."
      });
      return;
    }
    if (trimmedUsername.length < 3 || !USERNAME_REGEX.test(trimmedUsername)) {
      setSetupErrorMsg({
        en: "Username must be at least 3 characters (letters, numbers, ., _, -).",
        id: "Nama pengguna minimal 3 karakter (huruf, angka, ., _, -)."
      });
      return;
    }
    if (adminPassword.length < 8) {
      setSetupErrorMsg({
        en: "Password must be at least 8 characters.",
        id: "Kata sandi minimal 8 karakter."
      });
      return;
    }
    if (adminStatus.requiresBootstrapPasscode && !adminPasscode.trim()) {
      setSetupErrorMsg({
        en: "Bootstrap passcode is required.",
        id: "Kode pengaman awal wajib diisi."
      });
      return;
    }
    setLoading(true);
    try {
      const adminUser = await setupAdmin({
        name: trimmedName,
        email: trimmedEmail,
        username: trimmedUsername,
        password: adminPassword,
        passcode: adminPasscode
      });
      if (!adminUser || adminUser.role !== "admin") {
        setSetupErrorMsg({
          en: "Administrator provisioning did not return a valid admin session.",
          id: "Pembuatan administrator tidak menghasilkan sesi admin yang valid."
        });
        return;
      }
      setAdminStatus((prev) => ({ ...prev, adminClaimed: true }));
      setSetupModalOpen(false);
      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      setSetupErrorMsg(
        mapAuthServerError(err instanceof Error ? err.message : void 0, {
          en: "Admin provisioning failed.",
          id: "Gagal membuat akun administrator."
        })
      );
    } finally {
      setLoading(false);
    }
  };
  const localizedSessionNotice = sessionNotice ? pickMessage(
    mapAuthServerError(sessionNotice, { en: sessionNotice, id: sessionNotice }),
    language
  ) : "";
  return <div className="min-h-screen bg-[#f6f8f7] lg:grid lg:h-screen lg:grid-cols-12 lg:overflow-hidden">
      {
    /* Left Brand & Field Showcase */
  }
      <div className="relative flex flex-col justify-between bg-[#0f291e] px-5 py-4 text-white lg:col-span-5 lg:h-screen lg:p-8">
        <Link to="/" className="inline-flex w-fit items-center gap-2.5">
          <Sprout className="h-6 w-6 text-emerald-400" />
          <span className="font-display text-xl font-bold tracking-tight">AgriTech</span>
        </Link>

        <div className="hidden space-y-4 lg:block">
          <h1 className="max-w-lg font-display text-2xl font-bold leading-tight tracking-tight text-balance xl:text-3xl">
            {t("auth.heroTitle")}
          </h1>
          <p className="max-w-lg text-sm leading-relaxed text-emerald-100/85 xl:text-base">
            {t("auth.heroSubtitle")}
          </p>

          <div className="overflow-hidden rounded-xl border border-emerald-800/70 bg-emerald-950/60">
            <img
    src="/src/assets/images/agritech_hero_farm_1796353310642.jpg"
    alt={bi(
      "Aerial view of precision agriculture crop fields and greenhouses",
      "Tampilan udara lahan pertanian presisi dan rumah kaca"
    )}
    referrerPolicy="no-referrer"
    className="h-44 w-full object-cover xl:h-56"
  />
          </div>
        </div>

        <p className="hidden text-xs text-emerald-200/70 lg:block">{t("auth.heroFooter")}</p>
      </div>

      {
    /* Right Unified Login Form */
  }
      <div className="flex flex-col items-center justify-center p-4 sm:p-6 lg:col-span-7 lg:h-screen lg:p-8">
        {
    /* Top Utility Strip: Back Home + Consistent EN/ID Dropdown */
  }
        <div className="mb-3 flex w-full max-w-md items-center justify-between gap-3">
          <Link
    to="/"
    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-emerald-800"
  >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{bi("Back to Home", "Kembali ke Beranda")}</span>
          </Link>

          <LanguageDropdown />
        </div>

        <div className="w-full max-w-md space-y-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
              {t("auth.signInTitle")}
            </h2>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">{t("auth.signInSubtitle")}</p>
          </div>

          {localizedSessionNotice ? <div
    role="status"
    className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 sm:text-sm"
  >
              {localizedSessionNotice}
            </div> : null}

          {errorMsg ? <div
    role="alert"
    className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 sm:text-sm"
  >
              {pickMessage(errorMsg, language)}
            </div> : null}

          <form noValidate onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label
    htmlFor="login-identifier"
    className="mb-1 block text-xs font-medium text-slate-700 sm:text-sm"
  >
                {t("auth.identifier")}
              </label>
              <input
    id="login-identifier"
    type="text"
    autoComplete="username"
    value={identifier}
    onChange={(e) => setIdentifier(e.target.value)}
    placeholder={t("auth.identifierPlaceholder")}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
  />
            </div>

            <div>
              <label
    htmlFor="login-password"
    className="mb-1 block text-xs font-medium text-slate-700 sm:text-sm"
  >
                {t("auth.password")}
              </label>
              <div className="relative">
                <input
    id="login-password"
    type={showPassword ? "text" : "password"}
    autoComplete="current-password"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    placeholder={t("auth.passwordPlaceholder")}
    className="w-full rounded-lg border border-slate-300 py-2 pl-3.5 pr-10 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
  />
                <button
    type="button"
    onClick={() => setShowPassword((prev) => !prev)}
    aria-label={showPassword ? bi("Hide password", "Sembunyikan kata sandi") : bi("Show password", "Tampilkan kata sandi")}
    title={showPassword ? bi("Hide password", "Sembunyikan kata sandi") : bi("Show password", "Tampilkan kata sandi")}
    className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 transition-colors hover:text-slate-700"
  >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
    type="submit"
    disabled={loading}
    className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-900 disabled:opacity-60"
  >
              <KeyRound className="h-4 w-4" />
              <span>{loading ? t("auth.loggingIn") : t("auth.loginButton")}</span>
            </button>
          </form>

          <div className="border-t border-slate-200 pt-4 text-xs text-slate-600 sm:text-sm">
            <span>{t("auth.newToAgriTech")} </span>
            <Link to="/register" className="font-semibold text-emerald-800 hover:underline">
              {t("auth.createAccountLink")}
            </Link>
          </div>

          {adminStatus.checked && !adminStatus.databaseConnected ? <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              {t("auth.dbUnavailable")}
            </div> : null}

          {adminStatus.checked && adminStatus.databaseConnected && !adminStatus.adminClaimed ? <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
              <div className="flex items-center justify-between gap-2">
                <span>{t("auth.firstRunSetup")}</span>
                <button
    type="button"
    onClick={() => setSetupModalOpen(true)}
    className="inline-flex shrink-0 items-center gap-1 font-semibold text-emerald-800 hover:underline whitespace-nowrap"
  >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>{t("auth.setupInitialAdmin")}</span>
                </button>
              </div>
            </div> : null}
        </div>
      </div>

      {
    /* First-run Admin Provisioning Modal */
  }
      <Modal
    open={setupModalOpen}
    onClose={() => setSetupModalOpen(false)}
    title={t("auth.adminModalTitle")}
    subtitle={t("auth.adminModalSubtitle")}
  >
        <form noValidate onSubmit={handleAdminSetup} className="space-y-4">
          {setupErrorMsg ? <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {pickMessage(setupErrorMsg, language)}
            </div> : null}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {t("auth.fullName")}
            </label>
            <input
    type="text"
    value={adminName}
    onChange={(e) => setAdminName(e.target.value)}
    placeholder={bi("Platform Administrator", "Administrator Platform")}
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {t("auth.email")}
              </label>
              <input
    type="email"
    value={adminEmail}
    onChange={(e) => setAdminEmail(e.target.value)}
    placeholder="admin@agritech.id"
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {t("auth.username")}
              </label>
              <input
    type="text"
    value={adminUsername}
    onChange={(e) => setAdminUsername(e.target.value)}
    placeholder="admin"
    className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-700 focus:outline-none"
  />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              {t("auth.password")}
            </label>
            <div className="relative">
              <input
    type={showAdminPassword ? "text" : "password"}
    value={adminPassword}
    onChange={(e) => setAdminPassword(e.target.value)}
    placeholder={bi("Minimum 8 characters", "Minimal 8 karakter")}
    className="w-full rounded-lg border border-slate-300 py-2 pl-3.5 pr-10 text-sm focus:border-emerald-700 focus:outline-none"
  />
              <button
    type="button"
    onClick={() => setShowAdminPassword((prev) => !prev)}
    aria-label={showAdminPassword ? bi("Hide password", "Sembunyikan kata sandi") : bi("Show password", "Tampilkan kata sandi")}
    title={showAdminPassword ? bi("Hide password", "Sembunyikan kata sandi") : bi("Show password", "Tampilkan kata sandi")}
    className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 transition-colors hover:text-slate-700"
  >
                {showAdminPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {adminStatus.requiresBootstrapPasscode ? <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {t("auth.bootstrapPasscode")}
              </label>
              <div className="relative">
                <input
    type={showAdminPasscode ? "text" : "password"}
    value={adminPasscode}
    onChange={(e) => setAdminPasscode(e.target.value)}
    placeholder={bi("Enter bootstrap passcode", "Masukkan kode pengaman awal")}
    className="w-full rounded-lg border border-slate-300 py-2 pl-3.5 pr-10 text-sm focus:border-emerald-700 focus:outline-none"
  />
                <button
    type="button"
    onClick={() => setShowAdminPasscode((prev) => !prev)}
    aria-label={showAdminPasscode ? bi("Hide passcode", "Sembunyikan kode pengaman") : bi("Show passcode", "Tampilkan kode pengaman")}
    title={showAdminPasscode ? bi("Hide passcode", "Sembunyikan kode pengaman") : bi("Show passcode", "Tampilkan kode pengaman")}
    className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 transition-colors hover:text-slate-700"
  >
                  {showAdminPasscode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div> : null}

          <div className="flex justify-end gap-3 pt-2">
            <button
    type="button"
    onClick={() => setSetupModalOpen(false)}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
  >
              {t("common.cancel")}
            </button>
            <button
    type="submit"
    disabled={loading}
    className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60"
  >
              {loading ? t("auth.provisioning") : t("auth.provisionAdmin")}
            </button>
          </div>
        </form>
      </Modal>
    </div>;
}
export {
  LoginPage
};

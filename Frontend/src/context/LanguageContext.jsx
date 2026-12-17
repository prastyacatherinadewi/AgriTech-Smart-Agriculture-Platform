import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react";
import { useAuth } from "../hooks/useAuth";
import enDict from "../i18n/en.json";
import idDict from "../i18n/id.json";
import { apiRequest, setActiveApiLanguage } from "../services/api";
const LANGUAGE_STORAGE_KEY = "agritech_language";
const DICTIONARIES = {
  en: enDict,
  id: idDict
};
function resolvePath(dict, path) {
  const parts = path.split(".");
  let current = dict;
  for (const part of parts) {
    if (!current || typeof current !== "object" || !(part in current)) {
      return void 0;
    }
    current = current[part];
  }
  return typeof current === "string" ? current : void 0;
}
function interpolate(template, params) {
  if (!params) return template;
  return template.replace(
    /\{\{(\w+)\}\}/g,
    (_, key) => params[key] !== void 0 ? String(params[key]) : `{{${key}}}`
  );
}
function getInitialLanguage() {
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored === "id" || stored === "en") {
      return stored;
    }
  } catch {
  }
  return "en";
}
const LanguageContext = createContext(null);
function LanguageProvider({ children }) {
  const { user, updateUserLocal } = useAuth();
  const [language, setLanguageState] = useState(getInitialLanguage);
  const [savingLanguage, setSavingLanguage] = useState(false);
  useEffect(() => {
    const dbLang = user?.preferences?.language;
    if (dbLang === "id" || dbLang === "en") {
      setLanguageState((prev) => prev === dbLang ? prev : dbLang);
      try {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, dbLang);
      } catch {
      }
    }
  }, [user?.id, user?.preferences?.language]);
  useEffect(() => {
    document.documentElement.lang = language;
    setActiveApiLanguage(language);
  }, [language]);
  const setLanguage = useCallback(
    async (nextLang) => {
      if (nextLang !== "en" && nextLang !== "id") return;
      setActiveApiLanguage(nextLang);
      setLanguageState(nextLang);
      try {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLang);
      } catch {
      }
      if (!user) return;
      const nextPreferences = {
        emailAlerts: user.preferences?.emailAlerts ?? true,
        weatherAlerts: user.preferences?.weatherAlerts ?? true,
        orderAlerts: user.preferences?.orderAlerts ?? true,
        language: nextLang
      };
      updateUserLocal({
        ...user,
        preferences: nextPreferences
      });
      setSavingLanguage(true);
      try {
        const res = await apiRequest("/auth/profile", {
          method: "PUT",
          body: { preferences: nextPreferences }
        });
        if (res.user) {
          updateUserLocal(res.user);
        }
      } catch {
      } finally {
        setSavingLanguage(false);
      }
    },
    [user, updateUserLocal]
  );
  const t = useCallback(
    (key, params) => {
      const value2 = resolvePath(DICTIONARIES[language], key) ?? resolvePath(DICTIONARIES.en, key) ?? key;
      return interpolate(value2, params);
    },
    [language]
  );
  const bi = useCallback(
    (enText, idText) => language === "id" ? idText : enText,
    [language]
  );
  const tStatus = useCallback(
    (status) => {
      const normalized = (status || "").trim().toLowerCase().replace(/\s+/g, "_");
      const translated = resolvePath(DICTIONARIES[language], `status.${normalized}`) ?? resolvePath(DICTIONARIES.en, `status.${normalized}`);
      return translated || status.replace(/_/g, " ");
    },
    [language]
  );
  const tEnum = useCallback(
    (group, value2) => {
      const translated = resolvePath(DICTIONARIES[language], `enums.${group}.${value2}`) ?? resolvePath(DICTIONARIES.en, `enums.${group}.${value2}`);
      return translated || value2;
    },
    [language]
  );
  const value = useMemo(
    () => ({
      language,
      savingLanguage,
      setLanguage,
      t,
      bi,
      tStatus,
      tEnum
    }),
    [language, savingLanguage, setLanguage, t, bi, tStatus, tEnum]
  );
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
export {
  LanguageContext,
  LanguageProvider
};

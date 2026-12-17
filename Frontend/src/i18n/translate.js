import enDict from "./en.json";
import idDict from "./id.json";
const DICTIONARIES = {
  en: enDict,
  id: idDict
};
function resolveDictPath(dict, path) {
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
function interpolateTemplate(template, params) {
  if (!params) return template;
  return template.replace(
    /\{\{(\w+)\}\}/g,
    (_, key) => params[key] !== void 0 ? String(params[key]) : `{{${key}}}`
  );
}
function translateForLanguage(language, key, params) {
  const value = resolveDictPath(DICTIONARIES[language], key) ?? resolveDictPath(DICTIONARIES.en, key) ?? key;
  return interpolateTemplate(value, params);
}
export {
  interpolateTemplate,
  resolveDictPath,
  translateForLanguage
};

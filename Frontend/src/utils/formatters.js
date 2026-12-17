const WITA_PROVINCE_CODES = /* @__PURE__ */ new Set(["51", "52", "53", "63", "64", "65", "71", "72", "73", "74", "75", "76"]);
const WIT_PROVINCE_CODES = /* @__PURE__ */ new Set(["81", "82", "91", "92", "93", "94", "95", "96"]);
function getIndonesianTimezone(tzOrProvinceCode, regionNameHint) {
  const raw = (tzOrProvinceCode || "").trim();
  const upper = raw.toUpperCase();
  const hint = (regionNameHint || raw).toLowerCase();
  if (upper === "WIT" || raw === "Asia/Jayapura" || WIT_PROVINCE_CODES.has(raw) || hint.includes("papua") || hint.includes("maluku") || hint.includes("jayapura") || hint.includes("ambon") || hint.includes("ternate")) {
    return { code: "WIT", iana: "Asia/Jayapura" };
  }
  if (upper === "WITA" || raw === "Asia/Makassar" || raw === "Asia/Ujung_Pandang" || WITA_PROVINCE_CODES.has(raw) || hint.includes("kalimantan selatan") || hint.includes("kalimantan timur") || hint.includes("kalimantan utara") || hint.includes("tanah bumbu") || hint.includes("angsana") || hint.includes("balikpapan") || hint.includes("banjarmasin") || hint.includes("bali") || hint.includes("denpasar") || hint.includes("nusa tenggara") || hint.includes("sulawesi") || hint.includes("makassar") || hint.includes("manado")) {
    return { code: "WITA", iana: "Asia/Makassar" };
  }
  return { code: "WIB", iana: "Asia/Jakarta" };
}
function formatIDR(amount, decimals) {
  const num = typeof amount === "string" ? Number(amount) : Number(amount ?? 0);
  const safeNum = Number.isFinite(num) ? num : 0;
  const hasFraction = Math.abs(safeNum - Math.trunc(safeNum)) > 1e-4;
  const fractionDigits = decimals !== void 0 ? decimals : hasFraction ? 2 : 0;
  const formatted = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits
  }).format(safeNum);
  return formatted.replace(/Rp\s+/g, "Rp");
}
function formatNumberID(value, maxDecimals = 2) {
  const num = typeof value === "string" ? Number(value) : Number(value ?? 0);
  const safeNum = Number.isFinite(num) ? num : 0;
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: maxDecimals
  }).format(safeNum);
}
function getDatePartsInTimezone(date, ianaTimezone) {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: ianaTimezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
  const parts = formatter.formatToParts(date);
  const map = {};
  for (const part of parts) {
    map[part.type] = part.value;
  }
  const hour = map.hour === "24" ? "00" : map.hour || "00";
  return {
    day: map.day || "01",
    month: map.month || "01",
    year: map.year || "2026",
    hour,
    minute: map.minute || "00"
  };
}
function formatDateID(value, timezone) {
  if (!value) return "-";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  const { iana } = getIndonesianTimezone(timezone);
  const { day, month, year } = getDatePartsInTimezone(date, iana);
  return `${day}-${month}-${year}`;
}
function formatShortDateID(value, timezone) {
  if (!value) return "-";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  const { iana } = getIndonesianTimezone(timezone);
  const { day, month } = getDatePartsInTimezone(date, iana);
  return `${day}-${month}`;
}
function formatTimeID(value, timezone, includeZone = true) {
  if (!value) return "-";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  const { code, iana } = getIndonesianTimezone(timezone);
  const { hour, minute } = getDatePartsInTimezone(date, iana);
  return includeZone ? `${hour}.${minute} ${code}` : `${hour}.${minute}`;
}
function formatDateTimeID(value, timezone, includeZone = true) {
  if (!value) return "-";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  const { code, iana } = getIndonesianTimezone(timezone);
  const { day, month, year, hour, minute } = getDatePartsInTimezone(date, iana);
  return includeZone ? `${day}-${month}-${year} ${hour}.${minute} ${code}` : `${day}-${month}-${year} ${hour}.${minute}`;
}
function formatAreaHa(hectares) {
  return `${formatNumberID(hectares ?? 0, 2)} ha`;
}
function formatWeightKg(kg) {
  return `${formatNumberID(kg ?? 0, 2)} kg`;
}
function formatWeightTon(kgOrTons, isAlreadyTon = false) {
  const tons = isAlreadyTon ? Number(kgOrTons ?? 0) : Number(kgOrTons ?? 0) / 1e3;
  return `${formatNumberID(tons, 2)} Ton`;
}
function formatTempC(celsius) {
  return `${formatNumberID(celsius ?? 0, 1)} °C`;
}
function formatRainMm(mm) {
  return `${formatNumberID(mm ?? 0, 1)} mm`;
}
function formatWindKmh(kmh, lang = "en") {
  return `${formatNumberID(kmh ?? 0, 1)} ${lang === "id" ? "km/jam" : "km/h"}`;
}
function formatPercent(pct) {
  return `${formatNumberID(pct ?? 0, 1)}%`;
}
function formatIndonesiaRegionText(loc) {
  if (!loc) return "";
  const parts = [
    loc.villageName ? `Ds./Kel. ${loc.villageName}` : "",
    loc.districtName ? `Kec. ${loc.districtName}` : "",
    loc.regencyName || "",
    loc.provinceName || ""
  ].filter(Boolean);
  return parts.join(", ");
}
export {
  formatAreaHa,
  formatDateID,
  formatDateTimeID,
  formatIDR,
  formatIndonesiaRegionText,
  formatNumberID,
  formatPercent,
  formatRainMm,
  formatShortDateID,
  formatTempC,
  formatTimeID,
  formatWeightKg,
  formatWeightTon,
  formatWindKmh,
  getIndonesianTimezone
};

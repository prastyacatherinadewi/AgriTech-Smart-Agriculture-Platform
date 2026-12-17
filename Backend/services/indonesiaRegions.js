import {
  getDistricts,
  getProvinces,
  getRegencies,
  getVillages
} from "idn-area-data";
const WITA_PROVINCE_CODES = /* @__PURE__ */ new Set([
  "51",
  // Bali
  "52",
  // Nusa Tenggara Barat
  "53",
  // Nusa Tenggara Timur
  "63",
  // Kalimantan Selatan
  "64",
  // Kalimantan Timur
  "65",
  // Kalimantan Utara
  "71",
  // Sulawesi Utara
  "72",
  // Sulawesi Tengah
  "73",
  // Sulawesi Selatan
  "74",
  // Sulawesi Tenggara
  "75",
  // Gorontalo
  "76"
  // Sulawesi Barat
]);
const WIT_PROVINCE_CODES = /* @__PURE__ */ new Set([
  "81",
  // Maluku
  "82",
  // Maluku Utara
  "91",
  // Papua
  "92",
  // Papua Barat
  "93",
  // Papua Selatan
  "94",
  // Papua Tengah
  "95",
  // Papua Pegunungan
  "96"
  // Papua Barat Daya
]);
const PROVINCE_CENTERS = {
  "11": { lat: 5.5483, lon: 95.3238 },
  // Aceh
  "12": { lat: 3.5952, lon: 98.6722 },
  // Sumatera Utara
  "13": { lat: -0.9471, lon: 100.4172 },
  // Sumatera Barat
  "14": { lat: 0.5071, lon: 101.4478 },
  // Riau
  "15": { lat: -1.6101, lon: 103.6131 },
  // Jambi
  "16": { lat: -2.9761, lon: 104.7754 },
  // Sumatera Selatan
  "17": { lat: -3.7928, lon: 102.2608 },
  // Bengkulu
  "18": { lat: -5.45, lon: 105.2667 },
  // Lampung
  "19": { lat: -2.1316, lon: 106.1169 },
  // Kep. Bangka Belitung
  "21": { lat: 0.9186, lon: 104.4665 },
  // Kep. Riau
  "31": { lat: -6.2088, lon: 106.8456 },
  // DKI Jakarta
  "32": { lat: -6.9175, lon: 107.6191 },
  // Jawa Barat (Bandung)
  "33": { lat: -7.0051, lon: 110.4381 },
  // Jawa Tengah
  "34": { lat: -7.7956, lon: 110.3695 },
  // DI Yogyakarta
  "35": { lat: -7.2575, lon: 112.7521 },
  // Jawa Timur
  "36": { lat: -6.12, lon: 106.1503 },
  // Banten
  "51": { lat: -8.6705, lon: 115.2126 },
  // Bali (Denpasar)
  "52": { lat: -8.5833, lon: 116.1167 },
  // NTB
  "53": { lat: -10.1772, lon: 123.607 },
  // NTT
  "61": { lat: -0.0263, lon: 109.3425 },
  // Kalimantan Barat
  "62": { lat: -2.2136, lon: 113.9108 },
  // Kalimantan Tengah
  "63": { lat: -3.4572, lon: 115.6562 },
  // Kalimantan Selatan (Tanah Bumbu / Kalsel)
  "64": { lat: -1.2379, lon: 116.8529 },
  // Kalimantan Timur (Balikpapan)
  "65": { lat: 2.8375, lon: 117.3653 },
  // Kalimantan Utara
  "71": { lat: 1.4748, lon: 124.8421 },
  // Sulawesi Utara
  "72": { lat: -0.8917, lon: 119.8707 },
  // Sulawesi Tengah
  "73": { lat: -5.1477, lon: 119.4327 },
  // Sulawesi Selatan (Makassar)
  "74": { lat: -3.9985, lon: 122.513 },
  // Sulawesi Tenggara
  "75": { lat: 0.5435, lon: 123.0568 },
  // Gorontalo
  "76": { lat: -2.677, lon: 118.886 },
  // Sulawesi Barat
  "81": { lat: -3.6954, lon: 128.1814 },
  // Maluku
  "82": { lat: 0.7893, lon: 127.3849 },
  // Maluku Utara
  "91": { lat: -2.5916, lon: 140.669 },
  // Papua
  "92": { lat: -0.8615, lon: 134.062 },
  // Papua Barat
  "93": { lat: -8.4932, lon: 140.4018 },
  // Papua Selatan
  "94": { lat: -3.3676, lon: 135.4962 },
  // Papua Tengah
  "95": { lat: -4.0837, lon: 138.9478 },
  // Papua Pegunungan
  "96": { lat: -0.8762, lon: 131.2558 }
  // Papua Barat Daya
};
function getTimezoneByProvinceCode(provinceCode, fallbackRegion) {
  const cleanedCode = (provinceCode || "").trim().slice(0, 2);
  if (cleanedCode) {
    if (WIT_PROVINCE_CODES.has(cleanedCode)) {
      return { code: "WIT", iana: "Asia/Jayapura", offsetLabel: "UTC+9" };
    }
    if (WITA_PROVINCE_CODES.has(cleanedCode)) {
      return { code: "WITA", iana: "Asia/Makassar", offsetLabel: "UTC+8" };
    }
    return { code: "WIB", iana: "Asia/Jakarta", offsetLabel: "UTC+7" };
  }
  const lower = (fallbackRegion || "").toLowerCase();
  if (/(papua|maluku|ternate|ambon|sorong|jayapura|merauke)/.test(lower)) {
    return { code: "WIT", iana: "Asia/Jayapura", offsetLabel: "UTC+9" };
  }
  if (/(kalimantan selatan|kalimantan timur|kalimantan utara|tanah bumbu|angsana|banjarmasin|banjarbaru|balikpapan|samarinda|bali|denpasar|badung|gianyar|lombok|mataram|ntb|ntt|kupang|sulawesi|makassar|manado|palu|kendari|gorontalo)/.test(
    lower
  )) {
    return { code: "WITA", iana: "Asia/Makassar", offsetLabel: "UTC+8" };
  }
  return { code: "WIB", iana: "Asia/Jakarta", offsetLabel: "UTC+7" };
}
let cachedIndexPromise = null;
async function buildRegionIndex() {
  const [rawProvinces, rawRegencies, rawDistricts, rawVillages] = await Promise.all([
    getProvinces(),
    getRegencies({ transform: true }),
    getDistricts({ transform: true }),
    getVillages({ transform: true })
  ]);
  const provinceMap = /* @__PURE__ */ new Map();
  const provinces = rawProvinces.map((p) => {
    const tz = getTimezoneByProvinceCode(p.code);
    const item = {
      code: p.code,
      name: p.name,
      timezoneCode: tz.code,
      timezoneIana: tz.iana
    };
    provinceMap.set(p.code, item);
    return item;
  }).sort((a, b) => a.name.localeCompare(b.name, "id-ID"));
  const regenciesByProvince = /* @__PURE__ */ new Map();
  const regencyMap = /* @__PURE__ */ new Map();
  for (const r of rawRegencies) {
    const item = {
      code: r.code,
      provinceCode: r.provinceCode,
      name: r.name
    };
    regencyMap.set(r.code, item);
    const list = regenciesByProvince.get(r.provinceCode) || [];
    list.push(item);
    regenciesByProvince.set(r.provinceCode, list);
  }
  for (const list of regenciesByProvince.values()) {
    list.sort((a, b) => a.name.localeCompare(b.name, "id-ID"));
  }
  const districtsByRegency = /* @__PURE__ */ new Map();
  const districtMap = /* @__PURE__ */ new Map();
  for (const d of rawDistricts) {
    const item = {
      code: d.code,
      regencyCode: d.regencyCode,
      name: d.name
    };
    districtMap.set(d.code, item);
    const list = districtsByRegency.get(d.regencyCode) || [];
    list.push(item);
    districtsByRegency.set(d.regencyCode, list);
  }
  for (const list of districtsByRegency.values()) {
    list.sort((a, b) => a.name.localeCompare(b.name, "id-ID"));
  }
  const villagesByDistrict = /* @__PURE__ */ new Map();
  const villageMap = /* @__PURE__ */ new Map();
  for (const v of rawVillages) {
    const item = {
      code: v.code,
      districtCode: v.districtCode,
      name: v.name
    };
    villageMap.set(v.code, item);
    const list = villagesByDistrict.get(v.districtCode) || [];
    list.push(item);
    villagesByDistrict.set(v.districtCode, list);
  }
  for (const list of villagesByDistrict.values()) {
    list.sort((a, b) => a.name.localeCompare(b.name, "id-ID"));
  }
  return {
    provinces,
    provinceMap,
    regenciesByProvince,
    regencyMap,
    districtsByRegency,
    districtMap,
    villagesByDistrict,
    villageMap
  };
}
function getRegionIndex() {
  if (!cachedIndexPromise) {
    cachedIndexPromise = buildRegionIndex();
  }
  return cachedIndexPromise;
}
async function listAllProvinces(search = "") {
  const index = await getRegionIndex();
  const q = search.trim().toLowerCase();
  if (!q) return index.provinces;
  return index.provinces.filter(
    (p) => p.name.toLowerCase().includes(q) || p.code.includes(q)
  );
}
async function listRegenciesByProvince(provinceCode, search = "") {
  const index = await getRegionIndex();
  const list = index.regenciesByProvince.get(provinceCode.trim()) || [];
  const q = search.trim().toLowerCase();
  if (!q) return list;
  return list.filter((r) => r.name.toLowerCase().includes(q) || r.code.includes(q));
}
async function listDistrictsByRegency(regencyCode, search = "") {
  const index = await getRegionIndex();
  const list = index.districtsByRegency.get(regencyCode.trim()) || [];
  const q = search.trim().toLowerCase();
  if (!q) return list;
  return list.filter((d) => d.name.toLowerCase().includes(q) || d.code.includes(q));
}
async function listVillagesByDistrict(districtCode, search = "") {
  const index = await getRegionIndex();
  const list = index.villagesByDistrict.get(districtCode.trim()) || [];
  const q = search.trim().toLowerCase();
  if (!q) return list;
  return list.filter((v) => v.name.toLowerCase().includes(q) || v.code.includes(q));
}
async function resolveIndonesiaRegion(input) {
  const index = await getRegionIndex();
  const village = input.villageCode ? index.villageMap.get(input.villageCode.trim()) : void 0;
  const district = input.districtCode ? index.districtMap.get(input.districtCode.trim()) : village ? index.districtMap.get(village.districtCode) : void 0;
  const regency = input.regencyCode ? index.regencyMap.get(input.regencyCode.trim()) : district ? index.regencyMap.get(district.regencyCode) : void 0;
  const province = input.provinceCode ? index.provinceMap.get(input.provinceCode.trim()) : regency ? index.provinceMap.get(regency.provinceCode) : void 0;
  if (!province) {
    return null;
  }
  const validRegency = regency && regency.provinceCode === province.code ? regency : void 0;
  const validDistrict = district && validRegency && district.regencyCode === validRegency.code ? district : void 0;
  const validVillage = village && validDistrict && village.districtCode === validDistrict.code ? village : void 0;
  const parts = [
    validVillage?.name ? `Ds./Kel. ${validVillage.name}` : "",
    validDistrict?.name ? `Kec. ${validDistrict.name}` : "",
    validRegency?.name || "",
    province.name
  ].filter(Boolean);
  return {
    country: "Indonesia",
    provinceCode: province.code,
    provinceName: province.name,
    regencyCode: validRegency?.code || "",
    regencyName: validRegency?.name || "",
    districtCode: validDistrict?.code || "",
    districtName: validDistrict?.name || "",
    villageCode: validVillage?.code || "",
    villageName: validVillage?.name || "",
    displayLabel: parts.join(", "),
    timezone: getTimezoneByProvinceCode(province.code, province.name)
  };
}
export {
  PROVINCE_CENTERS,
  getRegionIndex,
  getTimezoneByProvinceCode,
  listAllProvinces,
  listDistrictsByRegency,
  listRegenciesByProvince,
  listVillagesByDistrict,
  resolveIndonesiaRegion
};

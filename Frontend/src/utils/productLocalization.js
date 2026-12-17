const SEEDED_PRODUCTS = [
  {
    aliases: [
      "Tomat Roma Organik Lembang",
      "Lembang Organic Roma Tomatoes",
      "Vine-Ripened Heirloom Roma Tomatoes"
    ],
    nameEn: "Lembang Organic Roma Tomatoes",
    nameId: "Tomat Roma Organik Lembang",
    descriptionEn: "Greenhouse-grown San Marzano heirloom tomatoes harvested at peak ripeness in Lembang. Packed in breathable 5 kg harvest crates.",
    descriptionId: "Tomat Roma organik budidaya rumah kaca yang dipanen pada tingkat kematangan optimal di Lembang. Dikemas dalam peti panen 5 kg berventilasi.",
    descAliases: [
      "Greenhouse-grown San Marzano heirloom tomatoes harvested at peak ripeness in Lembang. Packed in breathable 5 kg harvest crates.",
      "Tomat Roma organik budidaya rumah kaca yang dipanen pada tingkat kematangan optimal di Lembang. Dikemas dalam peti panen 5 kg berventilasi."
    ]
  },
  {
    aliases: [
      "Beras Organik Inpari Angsana 25 kg",
      "Angsana Organic Inpari Rice 25 kg",
      "Heritage Red Fife Organic Wheat Grain",
      "Organic Durum Wheat Grain Sack"
    ],
    nameEn: "Angsana Organic Inpari Rice 25 kg",
    nameId: "Beras Organik Inpari Angsana 25 kg",
    descriptionEn: "Sun-cured, premium organic Inpari 32 rice grain cleaned and bagged in 25 kg woven sacks from Tanah Bumbu.",
    descriptionId: "Beras organik unggulan Inpari 32 hasil jemur alami yang dibersihkan dan dikemas dalam karung anyam 25 kg dari Tanah Bumbu.",
    descAliases: [
      "Sun-cured, premium organic Inpari 32 rice grain cleaned and bagged in 25 kg woven sacks from Tanah Bumbu.",
      "Beras organik unggulan Inpari 32 hasil jemur alami yang dibersihkan dan dikemas dalam karung anyam 25 kg dari Tanah Bumbu."
    ]
  },
  {
    aliases: [
      "Alpukat Hass & Mentega Sleman",
      "Sleman Hass & Mentega Avocados",
      "Creamy Hass Avocado Harvest Crate",
      "Premium Hass Avocado Farm Crate"
    ],
    nameEn: "Sleman Hass & Mentega Avocados",
    nameId: "Alpukat Hass & Mentega Sleman",
    descriptionEn: "Tree-ripened avocados hand-graded in Sleman for rich oil content and blemish-free skins.",
    descriptionId: "Alpukat matang pohon hasil sortir manual di Sleman dengan kandungan minyak alami tinggi dan kulit mulus tanpa cacat.",
    descAliases: [
      "Tree-ripened avocados hand-graded in Sleman for rich oil content and blemish-free skins.",
      "Alpukat matang pohon hasil sortir manual di Sleman dengan kandungan minyak alami tinggi dan kulit mulus tanpa cacat."
    ]
  },
  {
    aliases: [
      "Pupuk Kompos Hayati & Mineral 20 kg",
      "Bio-Compost & Mineral Fertilizer 20 kg",
      "Bio-Enriched Humic & Kelp Compost 20 lb",
      "Bio-Compost & Mineral Soil Blend"
    ],
    nameEn: "Bio-Compost & Mineral Fertilizer 20 kg",
    nameId: "Pupuk Kompos Hayati & Mineral 20 kg",
    descriptionEn: "Balanced microbial compost enriched with rock phosphate and potassium sulfate to improve tropical soil retention.",
    descriptionId: "Kompos hayati berimbang yang diperkaya fosfat alam dan kalium sulfat untuk meningkatkan daya ikat hara tanah tropis.",
    descAliases: [
      "Balanced microbial compost enriched with rock phosphate and potassium sulfate to improve tropical soil retention.",
      "Kompos hayati berimbang yang diperkaya fosfat alam dan kalium sulfat untuk meningkatkan daya ikat hara tanah tropis."
    ]
  },
  {
    aliases: [
      "Kit Irigasi Tetes Presisi & Sensor Tanah",
      "Precision Drip Irrigation & Soil Sensor Kit",
      "Precision Drip Irrigation & Moisture Probe Kit",
      "Precision Drip Irrigation & Probe Kit"
    ],
    nameEn: "Precision Drip Irrigation & Soil Sensor Kit",
    nameId: "Kit Irigasi Tetes Presisi & Sensor Tanah",
    descriptionEn: "Field-ready 100 m pressure-compensating drip line kit paired with a stainless soil moisture sensor probe.",
    descriptionId: "Paket selang irigasi tetes kompensasi tekanan 100 m siap pasang lengkap dengan sensor kelembapan tanah baja tahan karat.",
    descAliases: [
      "Field-ready 100 m pressure-compensating drip line kit paired with a stainless soil moisture sensor probe.",
      "Paket selang irigasi tetes kompensasi tekanan 100 m siap pasang lengkap dengan sensor kelembapan tanah baja tahan karat."
    ]
  }
];
function normalizeKey(value) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}
function findSeededByName(candidates) {
  const normalizedCandidates = candidates.map((c) => c ? normalizeKey(c) : "").filter(Boolean);
  if (normalizedCandidates.length === 0) return void 0;
  return SEEDED_PRODUCTS.find(
    (entry) => entry.aliases.some((alias) => normalizedCandidates.includes(normalizeKey(alias)))
  );
}
function findSeededByDescription(candidates) {
  const normalizedCandidates = candidates.map((c) => c ? normalizeKey(c) : "").filter(Boolean);
  if (normalizedCandidates.length === 0) return void 0;
  return SEEDED_PRODUCTS.find(
    (entry) => entry.descAliases?.some((alias) => normalizedCandidates.includes(normalizeKey(alias)))
  );
}
const ID_TO_EN_PHRASES = [
  ["pupuk kompos hayati", "Bio-Compost Fertilizer"],
  ["pupuk kompos organik", "Organic Compost Fertilizer"],
  ["pupuk organik cair", "Liquid Organic Fertilizer"],
  ["pupuk kompos", "Compost Fertilizer"],
  ["pupuk organik", "Organic Fertilizer"],
  ["pupuk hayati", "Bio-Fertilizer"],
  ["pestisida nabati", "Botanical Pesticide"],
  ["pestisida organik", "Organic Pesticide"],
  ["irigasi tetes presisi", "Precision Drip Irrigation"],
  ["irigasi tetes", "Drip Irrigation"],
  ["selang irigasi tetes", "Drip Irrigation Hose"],
  ["selang irigasi", "Irrigation Hose"],
  ["sensor kelembapan tanah", "Soil Moisture Sensor"],
  ["sensor tanah", "Soil Sensor"],
  ["alat ukur tanah", "Soil Meter"],
  ["alat pengukur ph", "pH Meter"],
  ["bawang merah", "Red Shallots"],
  ["bawang putih", "Garlic"],
  ["bawang bombay", "Onions"],
  ["cabai merah keriting", "Curly Red Chili"],
  ["cabai merah", "Red Chili"],
  ["cabai rawit", "Bird's Eye Chili"],
  ["tomat roma", "Roma Tomatoes"],
  ["tomat ceri", "Cherry Tomatoes"],
  ["beras organik", "Organic Rice"],
  ["beras merah", "Red Rice"],
  ["beras hitam", "Black Rice"],
  ["beras putih", "White Rice"],
  ["alpukat mentega", "Mentega Avocados"],
  ["alpukat hass", "Hass Avocados"],
  ["kopi arabika", "Arabica Coffee"],
  ["kopi robusta", "Robusta Coffee"],
  ["jagung manis", "Sweet Corn"],
  ["kacang panjang", "Long Beans"],
  ["kacang tanah", "Peanuts"],
  ["kacang hijau", "Mung Beans"],
  ["ubi jalar", "Sweet Potatoes"],
  ["ubi ungu", "Purple Sweet Potatoes"],
  ["daun bawang", "Scallions"],
  ["sayur bayam", "Spinach"],
  ["benih unggul", "Superior Seeds"],
  ["bibit unggul", "Superior Seedlings"],
  ["madu hutan", "Forest Honey"],
  ["gula aren", "Palm Sugar"],
  ["rumah kaca", "Greenhouse"],
  ["paket lengkap", "Complete Kit"],
  ["tomat", "Tomatoes"],
  ["beras", "Rice"],
  ["gabah", "Paddy Grain"],
  ["gandum", "Wheat Grain"],
  ["alpukat", "Avocados"],
  ["pupuk", "Fertilizer"],
  ["kompos", "Compost"],
  ["hayati", "Bio"],
  ["mineral", "Mineral"],
  ["benih", "Seeds"],
  ["bibit", "Seedlings"],
  ["tanah", "Soil"],
  ["irigasi", "Irrigation"],
  ["sensor", "Sensor"],
  ["selang", "Hose"],
  ["cabai", "Chili"],
  ["kentang", "Potatoes"],
  ["wortel", "Carrots"],
  ["bayam", "Spinach"],
  ["kangkung", "Water Spinach"],
  ["sawi", "Mustard Greens"],
  ["kubis", "Cabbage"],
  ["kol", "Cabbage"],
  ["brokoli", "Broccoli"],
  ["terong", "Eggplant"],
  ["timun", "Cucumber"],
  ["mentimun", "Cucumber"],
  ["jagung", "Corn"],
  ["kedelai", "Soybeans"],
  ["singkong", "Cassava"],
  ["kopi", "Coffee"],
  ["kakao", "Cocoa"],
  ["teh", "Tea"],
  ["jahe", "Ginger"],
  ["kunyit", "Turmeric"],
  ["lengkuas", "Galangal"],
  ["kencur", "Aromatic Ginger"],
  ["mangga", "Mangoes"],
  ["jeruk", "Oranges"],
  ["pisang", "Bananas"],
  ["pepaya", "Papaya"],
  ["semangka", "Watermelon"],
  ["nanas", "Pineapple"],
  ["durian", "Durian"],
  ["manggis", "Mangosteen"],
  ["salak", "Snake Fruit"],
  ["jambu", "Guava"],
  ["stroberi", "Strawberries"],
  ["madu", "Honey"],
  ["organik", "Organic"],
  ["hidroponik", "Hydroponic"],
  ["presisi", "Precision"],
  ["segar", "Fresh"],
  ["pilihan", "Selected"],
  ["unggulan", "Premium"],
  ["matang pohon", "Tree-Ripened"],
  ["lokal", "Local"],
  ["paket", "Kit"],
  ["kit", "Kit"],
  ["karung", "Sack"],
  ["peti", "Crate"],
  ["botol", "Bottle"],
  ["alat", "Tools"],
  ["dan", "and"]
];
const EN_TO_ID_PHRASES = [
  ["bio-compost & mineral fertilizer", "Pupuk Kompos Hayati & Mineral"],
  ["bio-compost fertilizer", "Pupuk Kompos Hayati"],
  ["organic compost fertilizer", "Pupuk Kompos Organik"],
  ["liquid organic fertilizer", "Pupuk Organik Cair"],
  ["compost fertilizer", "Pupuk Kompos"],
  ["organic fertilizer", "Pupuk Organik"],
  ["bio-fertilizer", "Pupuk Hayati"],
  ["botanical pesticide", "Pestisida Nabati"],
  ["organic pesticide", "Pestisida Organik"],
  ["precision drip irrigation", "Irigasi Tetes Presisi"],
  ["drip irrigation", "Irigasi Tetes"],
  ["soil moisture sensor", "Sensor Kelembapan Tanah"],
  ["moisture probe", "Sensor Kelembapan"],
  ["soil sensor", "Sensor Tanah"],
  ["soil meter", "Alat Ukur Tanah"],
  ["red shallots", "Bawang Merah"],
  ["shallots", "Bawang Merah"],
  ["garlic", "Bawang Putih"],
  ["onions", "Bawang Bombay"],
  ["red chili", "Cabai Merah"],
  ["bird's eye chili", "Cabai Rawit"],
  ["chili", "Cabai"],
  ["roma tomatoes", "Tomat Roma"],
  ["cherry tomatoes", "Tomat Ceri"],
  ["tomatoes", "Tomat"],
  ["tomato", "Tomat"],
  ["organic rice", "Beras Organik"],
  ["red rice", "Beras Merah"],
  ["black rice", "Beras Hitam"],
  ["white rice", "Beras Putih"],
  ["wheat grain", "Biji Gandum"],
  ["rice", "Beras"],
  ["avocado harvest crate", "Peti Panen Alpukat"],
  ["avocados", "Alpukat"],
  ["avocado", "Alpukat"],
  ["arabica coffee", "Kopi Arabika"],
  ["robusta coffee", "Kopi Robusta"],
  ["coffee", "Kopi"],
  ["sweet corn", "Jagung Manis"],
  ["corn", "Jagung"],
  ["long beans", "Kacang Panjang"],
  ["peanuts", "Kacang Tanah"],
  ["mung beans", "Kacang Hijau"],
  ["sweet potatoes", "Ubi Jalar"],
  ["potatoes", "Kentang"],
  ["carrots", "Wortel"],
  ["spinach", "Bayam"],
  ["water spinach", "Kangkung"],
  ["cabbage", "Kubis"],
  ["broccoli", "Brokoli"],
  ["eggplant", "Terong"],
  ["cucumber", "Mentimun"],
  ["soybeans", "Kedelai"],
  ["cassava", "Singkong"],
  ["cocoa", "Kakao"],
  ["ginger", "Jahe"],
  ["turmeric", "Kunyit"],
  ["mangoes", "Mangga"],
  ["oranges", "Jeruk"],
  ["bananas", "Pisang"],
  ["watermelon", "Semangka"],
  ["pineapple", "Nanas"],
  ["strawberries", "Stroberi"],
  ["forest honey", "Madu Hutan"],
  ["honey", "Madu"],
  ["superior seeds", "Benih Unggul"],
  ["seeds", "Benih"],
  ["seedlings", "Bibit"],
  ["fertilizer", "Pupuk"],
  ["compost", "Kompos"],
  ["soil", "Tanah"],
  ["irrigation", "Irigasi"],
  ["sensor", "Sensor"],
  ["greenhouse", "Rumah Kaca"],
  ["hydroponic", "Hidroponik"],
  ["organic", "Organik"],
  ["precision", "Presisi"],
  ["heirloom", "Unggulan"],
  ["vine-ripened", "Matang Pohon"],
  ["tree-ripened", "Matang Pohon"],
  ["fresh", "Segar"],
  ["selected", "Pilihan"],
  ["complete kit", "Paket Lengkap"],
  ["harvest crate", "Peti Panen"],
  ["crate", "Peti"],
  ["sack", "Karung"],
  ["bottle", "Botol"],
  ["kit", "Kit"],
  ["and", "dan"]
];
function escapeRegexLiteral(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function translateAgriPhrases(text, targetLang) {
  const source = text.trim();
  if (!source) return source;
  const dictionary = targetLang === "en" ? ID_TO_EN_PHRASES : EN_TO_ID_PHRASES;
  let result = source;
  for (const [from, to] of dictionary) {
    const pattern = new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegexLiteral(from)}(?=$|[^\\p{L}\\p{N}])`, "giu");
    result = result.replace(pattern, (_match, prefix) => `${prefix}${to}`);
  }
  return result;
}
function getLocalizedProductName(product, language) {
  if (!product) return "";
  const explicit = language === "en" ? product.nameEn : product.nameId;
  if (explicit && explicit.trim()) {
    return explicit.trim();
  }
  const seeded = findSeededByName([product.name, product.nameEn, product.nameId]);
  if (seeded) {
    return language === "en" ? seeded.nameEn : seeded.nameId;
  }
  const fallbackSource = (language === "en" ? product.nameId : product.nameEn)?.trim() || product.name?.trim() || "";
  if (!fallbackSource) return "";
  return translateAgriPhrases(fallbackSource, language);
}
function getLocalizedProductDescription(product, language) {
  if (!product) return "";
  const explicit = language === "en" ? product.descriptionEn : product.descriptionId;
  if (explicit && explicit.trim()) {
    return explicit.trim();
  }
  const seeded = findSeededByName([product.name, product.nameEn, product.nameId]) || findSeededByDescription([product.description, product.descriptionEn, product.descriptionId]);
  if (seeded) {
    return language === "en" ? seeded.descriptionEn : seeded.descriptionId;
  }
  const fallbackSource = (language === "en" ? product.descriptionId : product.descriptionEn)?.trim() || product.description?.trim() || "";
  return fallbackSource;
}
function getLocalizedOrderItemName(productName, language) {
  return getLocalizedProductName({ name: productName }, language);
}
const EXACT_UNIT_MAP = {
  "5 kg crate": { en: "5 kg crate", id: "peti 5 kg" },
  "peti 5 kg": { en: "5 kg crate", id: "peti 5 kg" },
  "10 kg crate": { en: "10 kg crate", id: "peti 10 kg" },
  "peti 10 kg": { en: "10 kg crate", id: "peti 10 kg" },
  "20 kg sack": { en: "20 kg sack", id: "karung 20 kg" },
  "karung 20 kg": { en: "20 kg sack", id: "karung 20 kg" },
  "25 kg sack": { en: "25 kg sack", id: "karung 25 kg" },
  "karung 25 kg": { en: "25 kg sack", id: "karung 25 kg" },
  "50 kg sack": { en: "50 kg sack", id: "karung 50 kg" },
  "karung 50 kg": { en: "50 kg sack", id: "karung 50 kg" },
  "complete kit": { en: "complete kit", id: "paket lengkap" },
  "paket lengkap": { en: "complete kit", id: "paket lengkap" },
  crate: { en: "crate", id: "peti" },
  peti: { en: "crate", id: "peti" },
  sack: { en: "sack", id: "karung" },
  karung: { en: "sack", id: "karung" },
  bag: { en: "bag", id: "kantong" },
  kantong: { en: "bag", id: "kantong" },
  bottle: { en: "bottle", id: "botol" },
  botol: { en: "bottle", id: "botol" },
  box: { en: "box", id: "kotak" },
  kotak: { en: "box", id: "kotak" },
  pack: { en: "pack", id: "paket" },
  paket: { en: "pack", id: "paket" },
  bundle: { en: "bundle", id: "ikat" },
  ikat: { en: "bundle", id: "ikat" },
  bunch: { en: "bunch", id: "ikat" },
  piece: { en: "piece", id: "buah" },
  pieces: { en: "pieces", id: "buah" },
  buah: { en: "piece", id: "buah" },
  unit: { en: "unit", id: "unit" },
  units: { en: "units", id: "unit" }
};
function getLocalizedProductUnit(unit, language) {
  const raw = (unit || "").trim();
  if (!raw) return "";
  const key = normalizeKey(raw);
  const exact = EXACT_UNIT_MAP[key];
  if (exact) {
    return exact[language];
  }
  if (language === "id") {
    const enCrate = key.match(/^(\d+(?:[.,]\d+)?\s*(?:kg|g|ml|l))\s+crate$/i);
    if (enCrate) return `peti ${enCrate[1]}`;
    const enSack = key.match(/^(\d+(?:[.,]\d+)?\s*(?:kg|g))\s+sack$/i);
    if (enSack) return `karung ${enSack[1]}`;
    const enBag = key.match(/^(\d+(?:[.,]\d+)?\s*(?:kg|g))\s+bag$/i);
    if (enBag) return `kantong ${enBag[1]}`;
    const enBottle = key.match(/^(\d+(?:[.,]\d+)?\s*(?:ml|l))\s+bottle$/i);
    if (enBottle) return `botol ${enBottle[1]}`;
  } else {
    const idCrate = key.match(/^peti\s+(\d+(?:[.,]\d+)?\s*(?:kg|g|ml|l))$/i);
    if (idCrate) return `${idCrate[1]} crate`;
    const idSack = key.match(/^karung\s+(\d+(?:[.,]\d+)?\s*(?:kg|g))$/i);
    if (idSack) return `${idSack[1]} sack`;
    const idBag = key.match(/^kantong\s+(\d+(?:[.,]\d+)?\s*(?:kg|g))$/i);
    if (idBag) return `${idBag[1]} bag`;
    const idBottle = key.match(/^botol\s+(\d+(?:[.,]\d+)?\s*(?:ml|l))$/i);
    if (idBottle) return `${idBottle[1]} bottle`;
  }
  return raw;
}
export {
  getLocalizedOrderItemName,
  getLocalizedProductDescription,
  getLocalizedProductName,
  getLocalizedProductUnit
};

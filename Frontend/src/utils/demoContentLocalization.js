function normalizeKey(value) {
  return value.trim().replace(/\s+/g, " ");
}
function buildLookup(entries) {
  const map = /* @__PURE__ */ new Map();
  for (const entry of entries) {
    map.set(normalizeKey(entry.en), entry);
    map.set(normalizeKey(entry.id), entry);
  }
  return map;
}
const SEEDED_FORUM_POST_LOOKUP = buildLookup([
  {
    en: "Balancing drip irrigation pressure on terraced plots in Lembang",
    id: "Penyeimbangan tekanan irigasi tetes pada lahan terasering Lembang"
  },
  {
    en: "We switched our upper terraces in Lembang to 1.6 L/hour pressure-compensating emitters last month and noticed moisture uniformity improved across steep beds. Happy to share pressure regulator notes.",
    id: "Kami mengganti emitter pada teras atas di Lembang ke tipe kompensasi tekanan 1,6 L/jam bulan lalu dan keseragaman kelembapan di bedengan miring meningkat pesat. Dengan senang hati berbagi catatan pengatur tekanannya."
  },
  {
    en: "Post-harvest straw management for Tanah Bumbu paddy soil fertility",
    id: "Pengelolaan jerami pasca-panen untuk kesuburan sawah Tanah Bumbu"
  },
  {
    en: "Incorporating composted rice straw with bio-decomposer two weeks before transplanting improved soil moisture stability across our Angsana paddy plots.",
    id: "Mengolah kompos jerami padi dengan biodekomposer dua minggu sebelum tanam pindah membantu menstabilkan kelembapan tanah di seluruh petak sawah kami di Angsana."
  }
]);
const SEEDED_FORUM_COMMENT_LOOKUP = buildLookup([
  {
    en: "Did you place inline flush valves at the bottom manifold or mid-row?",
    id: "Apakah Anda memasang katup pembilas (flush valve) inline di manifold bawah atau di tengah jalur?"
  }
]);
const SEEDED_DEMO_TEXT_LOOKUP = buildLookup([
  // Farms notes
  {
    en: "High-value highland horticulture on terraced volcanic loam with soil moisture probes.",
    id: "Hortikultura dataran tinggi bernilai tinggi di tanah lempung vulkanik berteras dengan sensor kelembapan tanah."
  },
  {
    en: "Volcanic alluvial orchard blocks with perennial cover-crop interrows.",
    id: "Blok kebun aluvial vulkanik dengan tanaman penutup tanah tahunan di antara barisan."
  },
  {
    en: "Climate-controlled greenhouse bays for heirloom tomatoes and chili.",
    id: "Ruang rumah kaca terkontrol iklim untuk tomat unggulan dan cabai."
  },
  {
    en: "Irrigated lowland paddy and tropical maize rotation in Tanah Bumbu.",
    id: "Rotasi padi sawah beririgasi dan jagung tropis di Tanah Bumbu."
  },
  // Crops notes
  {
    en: "Trellised double-leader rows with automated drip fertigation.",
    id: "Barisan rambatan batang ganda dengan fertigasi tetes otomatis."
  },
  {
    en: "Tuber bulking progressing cleanly on terraced beds.",
    id: "Pembesaran umbi berlangsung optimal di bedengan berteras."
  },
  {
    en: "Monitor lower quadrant leaves for mild moisture deficit.",
    id: "Pantau daun kuadran bawah terhadap kekurangan kelembapan ringan."
  },
  {
    en: "Mulched beds maintaining steady root-zone temperature.",
    id: "Bedengan bermulsa menjaga suhu zona perakaran tetap stabil."
  },
  {
    en: "First harvest completed cleanly; bed sanitized for next cycle.",
    id: "Panen pertama selesai dengan baik; bedengan telah disterilkan untuk siklus berikutnya."
  },
  // Crop monitoring observations, notes, recommendations
  {
    en: "Uniform blossom clusters across bays 1–4 with strong stem caliper.",
    id: "Tandan bunga seragam di seluruh jalur 1–4 dengan diameter batang yang kokoh."
  },
  {
    en: "Greenhouse vents calibrated at 25°C setpoint.",
    id: "Ventilasi rumah kaca dikalibrasi pada titik suhu 25°C."
  },
  {
    en: "Maintain calcium nitrate fertigation at current EC.",
    id: "Pertahankan fertigasi kalsium nitrat pada nilai EC saat ini."
  },
  {
    en: "Slight marginal leaf scorching observed along west perimeter trees.",
    id: "Terlihat sedikit daun mengering di bagian tepi pada pohon sisi barat kebun."
  },
  {
    en: "Soil moisture dipped ahead of irrigation cycle.",
    id: "Kelembapan tanah menurun menjelang siklus irigasi."
  },
  {
    en: "Run deep morning irrigation pass and inspect emitter flow rates.",
    id: "Lakukan irigasi mendalam di pagi hari dan periksa laju aliran emitter."
  },
  {
    en: "Healthy canopy closure with zero late blight lesions.",
    id: "Penutupan tajuk sehat tanpa lesi penyakit busuk daun."
  },
  {
    en: "Preparing harvest logistics in 3 weeks.",
    id: "Mempersiapkan logistik panen dalam 3 minggu."
  },
  {
    en: "Inspect sorting crates prior to harvest window.",
    id: "Periksa peti sortir sebelum masa panen tiba."
  },
  {
    en: "Vigorous branching; yellow sticky traps clean.",
    id: "Percabangan tumbuh subur; perangkap likat kuning bersih dari hama."
  },
  {
    en: "Compost side-dressing applied along drip tape.",
    id: "Kompos susulan diaplikasikan di sepanjang selang irigasi tetes."
  },
  {
    en: "Continue weekly sticky-card pest counts.",
    id: "Lanjutkan penghitungan hama mingguan pada kartu perangkap likat."
  },
  // Soil monitoring notes
  {
    en: "Balanced volcanic loam moisture retention after morning drip cycle.",
    id: "Retensi kelembapan tanah lempung vulkanik seimbang setelah siklus tetes pagi hari."
  },
  {
    en: "Moisture trending low in west Sleman orchard block.",
    id: "Kelembapan cenderung menurun di blok barat kebun Sleman."
  },
  {
    en: "Substrate EC and moisture aligned for fruiting.",
    id: "Nilai EC substrat dan kelembapan selaras untuk fase pembuahan."
  },
  // Seeded Orders notes
  {
    en: "Deliver to Greenhouse Sector B gate before 10:00 WIB.",
    id: "Antar ke gerbang Greenhouse Sektor B sebelum pukul 10.00 WIB."
  },
  {
    en: "Weekly regional farmer cooperative delivery.",
    id: "Pengiriman mingguan koperasi tani regional."
  },
  // Seeded Consultants & Applications
  {
    en: "Soil Science & Drip Irrigation",
    id: "Ilmu Tanah & Irigasi Tetes"
  },
  {
    en: "11 years advising specialty horticulture & tropical paddy operations",
    id: "11 tahun mendampingi budidaya hortikultura unggulan & padi tropis"
  },
  {
    en: "Specialist in tropical soil pH buffering, organic nitrogen mineralization, and precision drip irrigation scheduling across Indonesia.",
    id: "Spesialis penyangga pH tanah tropis, mineralisasi nitrogen organik, dan penjadwalan irigasi tetes presisi di seluruh Indonesia."
  },
  {
    en: "Available Mon–Fri 08.30–16.30 WIB for field & greenhouse troubleshooting.",
    id: "Tersedia Senin–Jumat pukul 08.30–16.30 WIB untuk konsultasi masalah lahan & rumah kaca."
  },
  {
    en: "Post-Harvest Cold Chain & Organic Standards",
    id: "Rantai Dingin Pascapanen & Standar Organik"
  },
  {
    en: "6 years managing regional produce QA and cold-chain distribution",
    id: "6 tahun mengelola pengendalian mutu hasil panen dan distribusi rantai dingin regional"
  },
  {
    en: "Helping Indonesian growers reduce post-harvest spoilage, package farm-direct produce, and plan retail supply contracts.",
    id: "Membantu petani Indonesia menekan susut pascapanen, mengemas hasil panen langsung dari kebun, dan menyusun kontrak pasokan ritel."
  },
  {
    en: "Organic Horticulture & Subak Rice Production",
    id: "Hortikultura Organik & Produksi Padi Subak"
  },
  {
    en: "Transitioning 8.4 hectares of certified organic vegetable and subak rice terraces with automated drip fertigation.",
    id: "Mengalihkan 8,4 hektare lahan sayuran organik bersertifikat dan terasering padi subak dengan fertigasi tetes otomatis."
  },
  // Seeded Consultations, Messages, Schedules & Reports
  {
    en: "Correcting mild leaf-tip burn in Sleman avocado blocks",
    id: "Mengatasi tepi daun terbakar ringan pada blok alpukat Sleman"
  },
  {
    en: "Hass Avocado · Silty volcanic soil, moisture 28%",
    id: "Alpukat Hass · Tanah vulkanik berdebu, kelembapan 28%"
  },
  {
    en: "Alpukat Hass · Silty volcanic soil, moisture 28%",
    id: "Alpukat Hass · Tanah vulkanik berdebu, kelembapan 28%"
  },
  {
    en: "Seeing minor marginal leaf scorch on west perimeter avocado trees in Sleman. Should we run a deep morning irrigation pass before adding organic compost tea?",
    id: "Terlihat tepi daun mengering ringan pada pohon alpukat sisi barat di Sleman. Apakah sebaiknya kami lakukan irigasi pagi mendalam sebelum menambahkan teh kompos organik?"
  },
  {
    en: "Clear irrigation timing plan and soil mineral balance advice helped immediately.",
    id: "Rencana waktu irigasi yang jelas dan saran keseimbangan mineral tanah langsung membantu."
  },
  {
    en: "Yes — run a 6–8 hour deep morning irrigation cycle first to restore root-zone moisture before applying foliar or root fertigation.",
    id: "Ya — jalankan siklus irigasi pagi mendalam selama 6–8 jam terlebih dahulu untuk memulihkan kelembapan zona akar sebelum aplikasi fertigasi daun atau akar."
  },
  {
    en: "1) Verify emitter flow uniformity on west lines. 2) Apply agricultural lime at 1,2 Ton/ha if soil pH drops below 5,8. 3) Re-test moisture after 48 hours.",
    id: "1) Pastikan keseragaman aliran emitter di jalur barat. 2) Berikan kapur pertanian 1,2 Ton/ha bila pH tanah turun di bawah 5,8. 3) Uji ulang kelembapan setelah 48 jam."
  },
  {
    en: "1) Verify emitter flow uniformity on west lines. 2) Re-test root-zone moisture after 48 hours.",
    id: "1) Pastikan keseragaman aliran emitter di jalur barat. 2) Uji ulang kelembapan zona akar setelah 48 jam."
  },
  {
    en: "Evaluated marginal leaf scorch on perimeter avocado trees in Sleman during low root-zone moisture (28%).",
    id: "Mengevaluasi pengeringan tepi daun pada pohon alpukat di tepi kebun Sleman saat kelembapan zona akar rendah (28%)."
  },
  {
    en: "Root-zone moisture deficit and mild mineral concentration triggered by dry intervals.",
    id: "Defisit kelembapan zona akar dan kepekatan mineral ringan akibat jeda pengairan terlalu kering."
  },
  {
    en: "Silty volcanic blocks showed moisture at 28%, concentrating salts in the upper 45 cm feeder roots.",
    id: "Blok vulkanik berdebu menunjukkan kelembapan 28%, memekatkan garam hara pada 45 cm akar serabut bagian atas."
  },
  {
    en: "Execute a deep morning irrigation cycle, inspect west-line pressure regulators, and incorporate organic mulch.",
    id: "Jalankan siklus irigasi pagi mendalam, periksa pengatur tekanan jalur barat, dan tambahkan mulsa organik."
  },
  {
    en: "Agricultural compost & dolomite top-dress at 1,2 Ton/ha.",
    id: "Kompos pertanian & taburan dolomit 1,2 Ton/ha."
  },
  {
    en: "Re-sample soil moisture and pH 48 hours post-irrigation.",
    id: "Ambil sampel ulang kelembapan dan pH tanah 48 jam setelah irigasi."
  },
  {
    en: "Pre-season soil pH & compost calibration for raised beds in Balikpapan",
    id: "Kalibrasi pH tanah & kompos pra-tanam untuk bedengan di Balikpapan"
  },
  {
    en: "Kota Balikpapan, Kalimantan Timur · Loamy beds pH 5,4",
    id: "Kota Balikpapan, Kalimantan Timur · Bedengan lempung pH 5,4"
  },
  {
    en: "We tested raised beds at pH 5,4 before transplanting chili and tomatoes. How much dolomitic lime should we incorporate per hectare?",
    id: "Kami menguji bedengan dengan hasil pH 5,4 sebelum tanam pindah cabai dan tomat. Berapa banyak kapur dolomit yang perlu dicampurkan per hektare?"
  },
  {
    en: "Soil pH calibration advice for raised beds",
    id: "Saran kalibrasi pH tanah untuk bedengan"
  },
  {
    en: "Any Verified Consultant",
    id: "Konsultan Terverifikasi Mana Saja"
  },
  // Standard system status history notes
  {
    en: "Consultant application submitted for verification.",
    id: "Pengajuan konsultan dikirim untuk verifikasi."
  },
  {
    en: "Consultant verification approved by administrator.",
    id: "Verifikasi konsultan disetujui oleh administrator."
  },
  {
    en: "Farmer application submitted for administrator verification.",
    id: "Pengajuan petani dikirim untuk verifikasi administrator."
  },
  {
    en: "Farmer verification approved by administrator.",
    id: "Verifikasi petani disetujui oleh administrator."
  }
]);
const EXTRA_DEMO_ALIASES = {
  [normalizeKey("Alpukat Hass · Silty volcanic soil, moisture 28%")]: {
    en: "Hass Avocado · Silty volcanic soil, moisture 28%",
    id: "Alpukat Hass · Tanah vulkanik berdebu, kelembapan 28%"
  }
};
function getLocalizedDemoText(value, language) {
  const raw = (value || "").trim();
  if (!raw) return "";
  const key = normalizeKey(raw);
  const alias = EXTRA_DEMO_ALIASES[key];
  if (alias) return alias[language];
  const exact = SEEDED_DEMO_TEXT_LOOKUP.get(key);
  if (exact) return exact[language];
  return value || "";
}
function getLocalizedForumPostTitle(post, language) {
  if (!post) return "";
  const explicit = language === "en" ? post.titleEn : post.titleId;
  if (explicit && explicit.trim()) return explicit.trim();
  const exact = SEEDED_FORUM_POST_LOOKUP.get(normalizeKey(post.title || ""));
  if (exact) return exact[language];
  return post.title || "";
}
function getLocalizedForumPostContent(post, language) {
  if (!post) return "";
  const explicit = language === "en" ? post.contentEn : post.contentId;
  if (explicit && explicit.trim()) return explicit.trim();
  const exact = SEEDED_FORUM_POST_LOOKUP.get(normalizeKey(post.content || ""));
  if (exact) return exact[language];
  return post.content || "";
}
function getLocalizedForumCommentBody(comment, language) {
  if (!comment) return "";
  const explicit = language === "en" ? comment.bodyEn : comment.bodyId;
  if (explicit && explicit.trim()) return explicit.trim();
  const exact = SEEDED_FORUM_COMMENT_LOOKUP.get(normalizeKey(comment.body || ""));
  if (exact) return exact[language];
  return comment.body || "";
}
function translateTokenId(token) {
  const map = {
    Low: "Rendah",
    Depleted: "Terkuras",
    Moderate: "Sedang",
    Optimal: "Optimal",
    Healthy: "Sehat",
    Attention: "Perlu Perhatian",
    Critical: "Kritis",
    None: "Tidak Ada",
    High: "Tinggi",
    Medium: "Sedang",
    Watering: "Pengairan",
    Fertilizer: "Pemupukan",
    "Soil Improvement": "Perbaikan Tanah",
    "Crop Maintenance": "Perawatan Tanaman",
    Pending: "Menunggu",
    Confirmed: "Dikonfirmasi",
    Dispatched: "Dikirim",
    Delivered: "Terkirim",
    Cancelled: "Dibatalkan",
    "Crop Cultivation": "Budidaya Tanaman",
    "Soil Health": "Kesehatan Tanah",
    "Pest & Disease": "Hama & Penyakit",
    Irrigation: "Irigasi",
    Agribusiness: "Agribisnis"
  };
  return map[token] || token;
}
const SEEDED_RECOMMENDATIONS_LOOKUP = buildLookup([
  {
    en: "Increase irrigation frequency on Kebun Hortikultura Sleman",
    id: "Tingkatkan frekuensi irigasi di Kebun Hortikultura Sleman"
  },
  {
    en: "Recorded soil moisture is 28%, below the general 35% threshold. Schedule an early morning irrigation pass and inspect west perimeter sprinklers.",
    id: "Kelembapan tanah tercatat 28%, di bawah ambang umum 35%. Jadwalkan penyiraman pagi hari dan periksa sprinkler di sisi barat kebun."
  },
  {
    en: "Rule: Soil moisture < 32% (28% recorded)",
    id: "Aturan: Kelembapan tanah < 32% (tercatat 28%)"
  },
  {
    en: "Support flowering stage on Tomat Ceri & Roma Organik",
    id: "Dukung fase pembungaan pada Tomat Ceri & Roma Organik"
  },
  {
    en: "Crop is actively flowering. Maintain steady root-zone moisture without overhead wetting and emphasize potassium-phosphorus support for fruit set.",
    id: "Tanaman sedang aktif berbunga. Pertahankan kelembapan zona akar secara stabil tanpa membasahi tajuk dan prioritaskan asupan kalium-fosfor untuk pembentukan buah."
  },
  {
    en: "Rule: Growth stage equals Flowering",
    id: "Aturan: Fase pertumbuhan berada pada Pembungaan"
  }
]);
function getLocalizedRecommendationTitle(item, language) {
  const raw = typeof item === "string" ? item : item?.title || "";
  if (!raw) return "";
  const seeded = SEEDED_RECOMMENDATIONS_LOOKUP.get(normalizeKey(raw));
  if (seeded) return seeded[language];
  if (language === "en") return raw;
  let m = raw.match(/^Increase irrigation frequency on (.+)$/i);
  if (m) return `Tingkatkan frekuensi irigasi di ${m[1]}`;
  m = raw.match(/^Pause irrigation and verify drainage on (.+)$/i);
  if (m) return `Tunda irigasi dan periksa drainase di ${m[1]}`;
  m = raw.match(/^Buffer acidic soil pH on (.+)$/i);
  if (m) return `Seimbangkan pH tanah asam di ${m[1]}`;
  m = raw.match(/^Reduce alkaline soil pH on (.+)$/i);
  if (m) return `Turunkan pH tanah basa di ${m[1]}`;
  m = raw.match(/^Replenish nitrogen and organic matter on (.+)$/i);
  if (m) return `Tambahkan nitrogen dan bahan organik di ${m[1]}`;
  m = raw.match(/^Inspect (.+) for stress$/i);
  if (m) return `Periksa ${m[1]} terhadap gejala stres tanaman`;
  m = raw.match(/^Support flowering stage on (.+)$/i);
  if (m) return `Dukung fase pembungaan pada ${m[1]}`;
  m = raw.match(/^Maintain routine scouting schedule on (.+)$/i);
  if (m) return `Pertahankan jadwal pemantauan rutin di ${m[1]}`;
  return raw;
}
function getLocalizedRecommendationGuidance(item, language) {
  const raw = typeof item === "string" ? item : item?.guidance || "";
  if (!raw) return "";
  const seeded = SEEDED_RECOMMENDATIONS_LOOKUP.get(normalizeKey(raw));
  if (seeded) return seeded[language];
  if (language === "en") return raw;
  let m = raw.match(
    /^Recorded soil moisture is ([\d.,]+)%, below the general 35% threshold\. Schedule an early morning irrigation cycle and inspect drip line pressure\.$/i
  );
  if (m) {
    return `Kelembapan tanah tercatat ${m[1]}%, di bawah ambang umum 35%. Jadwalkan siklus irigasi pagi hari dan periksa tekanan jalur irigasi tetes.`;
  }
  m = raw.match(
    /^Soil moisture reached ([\d.,]+)%\. Delay scheduled watering for 24–48 hours and check bed drainage to prevent root hypoxia\.$/i
  );
  if (m) {
    return `Kelembapan tanah mencapai ${m[1]}%. Tunda penyiraman terjadwal selama 24–48 jam dan periksa drainase bedengan untuk mencegah kekurangan oksigen pada akar.`;
  }
  m = raw.match(
    /^Soil pH measured ([\d.,]+)\. General rule-based practice suggests applying agricultural lime gradually prior to the next feeding cycle\.$/i
  );
  if (m) {
    return `pH tanah terukur ${m[1]}. Praktik agronomis menyarankan pemberian kapur pertanian secara bertahap sebelum siklus pemupukan berikutnya.`;
  }
  m = raw.match(
    /^Soil pH measured ([\d.,]+)\. Incorporate elemental sulfur or acidifying organic compost to support micronutrient uptake\.$/i
  );
  if (m) {
    return `pH tanah terukur ${m[1]}. Campurkan belerang unsur atau kompos organik penurun pH untuk mendukung penyerapan unsur hara mikro.`;
  }
  m = raw.match(
    /^Fertility status is (\w+) with Nitrogen at ([\d.,]+) ppm\. Apply balanced composted manure or slow-release NPK top-dressing\.$/i
  );
  if (m) {
    return `Status kesuburan tanah ${translateTokenId(m[1])} dengan kadar Nitrogen ${m[2]} ppm. Aplikasikan pupuk kandang terkomposkan atau pupuk NPK lepas lambat secara merata.`;
  }
  m = raw.match(
    /^Latest monitoring status is (\w+) with pest pressure rated (\w+)\. Conduct a targeted canopy inspection and remove affected foliage\.$/i
  );
  if (m) {
    return `Status pemantauan terbaru adalah ${translateTokenId(m[1])} dengan tekanan hama ${translateTokenId(m[2])}. Lakukan inspeksi tajuk secara terfokus dan pangkas daun yang terdampak.`;
  }
  m = raw.match(
    /^(.+) is in the Flowering phase\. Maintain steady root-zone moisture without overhead wetting and consider a potassium-phosphorus boost\.$/i
  );
  if (m) {
    return `${m[1]} sedang berada pada fase Pembungaan. Pertahankan kelembapan zona akar secara stabil tanpa membasahi tajuk dan pertimbangkan tambahan kalium-fosfor.`;
  }
  if (/^Current soil and crop telemetry fall within standard rule-based bounds\./i.test(raw)) {
    return "Telemetri tanah dan tanaman saat ini berada dalam batas standar. Lanjutkan pemeriksaan kelembapan mingguan dan pemantauan tajuk.";
  }
  return raw;
}
function getLocalizedRecommendationRule(item, language) {
  const raw = typeof item === "string" ? item : item?.triggerRule || "";
  if (!raw) return "";
  const seeded = SEEDED_RECOMMENDATIONS_LOOKUP.get(normalizeKey(raw));
  if (seeded) return seeded[language];
  if (language === "en") return raw;
  let m = raw.match(/^Rule:\s*Soil moisture < 32% \(([\d.,]+)% recorded\)$/i);
  if (m) return `Aturan: Kelembapan tanah < 32% (tercatat ${m[1]}%)`;
  m = raw.match(/^Rule:\s*Soil moisture > 78% \(([\d.,]+)% recorded\)$/i);
  if (m) return `Aturan: Kelembapan tanah > 78% (tercatat ${m[1]}%)`;
  m = raw.match(/^Rule:\s*Soil pH < 5\.8 \(([\d.,]+) measured\)$/i);
  if (m) return `Aturan: pH tanah < 5,8 (terukur ${m[1]})`;
  m = raw.match(/^Rule:\s*Soil pH > 7\.6 \(([\d.,]+) measured\)$/i);
  if (m) return `Aturan: pH tanah > 7,6 (terukur ${m[1]})`;
  m = raw.match(/^Rule:\s*Fertility (\w+) \/ Nitrogen ([\d.,]+) ppm$/i);
  if (m) return `Aturan: Kesuburan ${translateTokenId(m[1])} / Nitrogen ${m[2]} ppm`;
  m = raw.match(/^Rule:\s*Crop health (\w+) & pest pressure (\w+)$/i);
  if (m) {
    return `Aturan: Kesehatan tanaman ${translateTokenId(m[1])} & tekanan hama ${translateTokenId(m[2])}`;
  }
  if (/^Rule:\s*Growth stage equals Flowering$/i.test(raw)) {
    return "Aturan: Fase pertumbuhan berada pada Pembungaan";
  }
  if (/^Rule:\s*Baseline routine inspection cadence$/i.test(raw)) {
    return "Aturan: Jadwal inspeksi rutin standar";
  }
  return raw;
}
const SEEDED_NOTIFICATIONS_LOOKUP = buildLookup([
  {
    en: "Low soil moisture alert on Kebun Hortikultura Sleman",
    id: "Peringatan kelembapan tanah rendah di Kebun Hortikultura Sleman"
  },
  {
    en: "Soil moisture dropped to 28%. Consider running an early morning irrigation cycle.",
    id: "Kelembapan tanah turun hingga 28%. Pertimbangkan untuk menjalankan siklus irigasi pagi hari."
  },
  {
    en: "Order ORD-2026-1041 confirmed",
    id: "Pesanan ORD-2026-1041 dikonfirmasi"
  },
  {
    en: "Koperasi Tani Angsana Makmur confirmed your order for Compost and Drip Kit.",
    id: "Koperasi Tani Angsana Makmur telah mengonfirmasi pesanan Kompos dan Kit Irigasi Tetes Anda."
  },
  {
    en: "Nadia Kusuma requested soil pH calibration advice.",
    id: "Nadia Kusuma meminta saran kalibrasi pH tanah."
  }
]);
function getLocalizedNotificationTitle(title, language) {
  const raw = (title || "").trim();
  if (!raw) return "";
  const seeded = SEEDED_NOTIFICATIONS_LOOKUP.get(normalizeKey(raw));
  if (seeded) return seeded[language];
  if (language === "en") {
    const mConsultEn = raw.match(/^New consultation request:\s*(.+)$/i);
    if (mConsultEn) {
      return `New consultation request: ${getLocalizedDemoText(mConsultEn[1], "en")}`;
    }
    const mReplyEn = raw.match(/^New reply on "(.+)"$/i);
    if (mReplyEn) {
      const inner = SEEDED_FORUM_POST_LOOKUP.get(normalizeKey(mReplyEn[1]))?.en || mReplyEn[1];
      return `New reply on "${inner}"`;
    }
    return raw;
  }
  let m = raw.match(/^New consultation request:\s*(.+)$/i);
  if (m) return `Permintaan konsultasi baru: ${getLocalizedDemoText(m[1], "id")}`;
  m = raw.match(/^Open consultation request:\s*(.+)$/i);
  if (m) return `Permintaan konsultasi terbuka: ${getLocalizedDemoText(m[1], "id")}`;
  m = raw.match(/^Consultation request declined:\s*(.+)$/i);
  if (m) return `Permintaan konsultasi ditolak: ${getLocalizedDemoText(m[1], "id")}`;
  m = raw.match(/^Consultation accepted:\s*(.+)$/i);
  if (m) return `Konsultasi diterima: ${getLocalizedDemoText(m[1], "id")}`;
  m = raw.match(/^Consultation session started:\s*(.+)$/i);
  if (m) return `Sesi konsultasi dimulai: ${getLocalizedDemoText(m[1], "id")}`;
  m = raw.match(/^New consultant message:\s*(.+)$/i);
  if (m) return `Pesan baru dari konsultan: ${getLocalizedDemoText(m[1], "id")}`;
  m = raw.match(/^New message on:\s*(.+)$/i);
  if (m) return `Pesan baru pada: ${getLocalizedDemoText(m[1], "id")}`;
  m = raw.match(/^Reschedule requested:\s*(.+)$/i);
  if (m) return `Permintaan penjadwalan ulang: ${getLocalizedDemoText(m[1], "id")}`;
  m = raw.match(/^Session rescheduled:\s*(.+)$/i);
  if (m) return `Sesi dijadwalkan ulang: ${getLocalizedDemoText(m[1], "id")}`;
  m = raw.match(/^Consultation report ready:\s*(.+)$/i);
  if (m) return `Laporan konsultasi siap: ${getLocalizedDemoText(m[1], "id")}`;
  m = raw.match(/^New (\d+)★ review received$/i);
  if (m) return `Ulasan baru ${m[1]}★ diterima`;
  m = raw.match(/^New reply on "(.+)"$/i);
  if (m) {
    const inner = SEEDED_FORUM_POST_LOOKUP.get(normalizeKey(m[1]))?.id || m[1];
    return `Balasan baru pada "${inner}"`;
  }
  m = raw.match(/^Order ([^\s]+) placed$/i);
  if (m) return `Pesanan ${m[1]} berhasil dibuat`;
  m = raw.match(/^New incoming order ([^\s]+)$/i);
  if (m) return `Pesanan masuk baru ${m[1]}`;
  m = raw.match(/^Order ([^\s]+) updated to (.+)$/i);
  if (m) return `Pesanan ${m[1]} diperbarui ke ${translateTokenId(m[2])}`;
  m = raw.match(/^New Farmer application from (.+)$/i);
  if (m) return `Pengajuan Petani baru dari ${m[1]}`;
  m = raw.match(/^New consultant application from (.+)$/i);
  if (m) return `Pengajuan Konsultan baru dari ${m[1]}`;
  if (/^Become a Farmer application approved$/i.test(raw)) return "Pengajuan Menjadi Petani disetujui";
  if (/^Farmer application requires revision$/i.test(raw)) return "Pengajuan Petani perlu revisi";
  if (/^Farmer application rejected$/i.test(raw)) return "Pengajuan Petani ditolak";
  if (/^Consultant application approved$/i.test(raw)) return "Pengajuan Konsultan disetujui";
  if (/^Consultant application needs revision$/i.test(raw)) return "Pengajuan Konsultan perlu revisi";
  if (/^Consultant application rejected$/i.test(raw)) return "Pengajuan Konsultan ditolak";
  if (/^Consultant privileges suspended$/i.test(raw)) return "Hak akses Konsultan ditangguhkan";
  if (/^Consultant privileges reactivated$/i.test(raw)) return "Hak akses Konsultan diaktifkan kembali";
  return getLocalizedRecommendationTitle(raw, "id");
}
function getLocalizedNotificationMessage(message, language) {
  const raw = (message || "").trim();
  if (!raw) return "";
  const seeded = SEEDED_NOTIFICATIONS_LOOKUP.get(normalizeKey(raw));
  if (seeded) return seeded[language];
  if (language === "en") return raw;
  let m = raw.match(/^(.+) commented on your community forum thread\.$/i);
  if (m) return `${m[1]} mengomentari utas forum komunitas Anda.`;
  m = raw.match(/^(.+) requested agronomic advice in (.+)\.$/i);
  if (m) return `${m[1]} meminta saran agronomi untuk kategori ${translateTokenId(m[2])}.`;
  m = raw.match(/^(.+) posted a consultation request in (.+)\.$/i);
  if (m) return `${m[1]} mengirimkan permintaan konsultasi untuk kategori ${translateTokenId(m[2])}.`;
  m = raw.match(/^(.+) declined the request:\s*(.+)$/i);
  if (m) return `${m[1]} menolak permintaan: ${m[2]}`;
  m = raw.match(/^(.+) accepted your consultation for (.+)\.$/i);
  if (m) return `${m[1]} menerima konsultasi Anda untuk jadwal ${m[2]}.`;
  m = raw.match(/^(.+) started your active consultation session\.$/i);
  if (m) return `${m[1]} memulai sesi konsultasi aktif Anda.`;
  m = raw.match(/^(.+) replied in your consultation session\.$/i);
  if (m) return `${m[1]} membalas dalam sesi konsultasi Anda.`;
  m = raw.match(/^(.+) sent a message in your consultation session\.$/i);
  if (m) return `${m[1]} mengirim pesan dalam sesi konsultasi Anda.`;
  m = raw.match(/^(.+) requested moving the session to (.+)\.$/i);
  if (m) return `${m[1]} meminta pemindahan jadwal sesi ke ${m[2]}.`;
  m = raw.match(/^(.+) updated your consultation time to (.+)\.$/i);
  if (m) return `${m[1]} memperbarui jadwal konsultasi Anda ke ${m[2]}.`;
  m = raw.match(
    /^(.+) completed your consultation and submitted an advisory report\. You may now review and rate the session\.$/i
  );
  if (m) {
    return `${m[1]} telah menyelesaikan konsultasi Anda dan mengirimkan laporan saran. Anda kini dapat memberikan ulasan dan rating.`;
  }
  m = raw.match(/^(.+) rated "(.+)" (\d+)\/5\.$/i);
  if (m) return `${m[1]} memberi rating ${m[3]}/5 untuk "${getLocalizedDemoText(m[2], "id")}".`;
  m = raw.match(/^Your order totaling (.+) has been submitted\.$/i);
  if (m) return `Pesanan Anda dengan total ${m[1]} telah dikirimkan.`;
  m = raw.match(/^(.+) placed an order including your marketplace listing\.$/i);
  if (m) return `${m[1]} membuat pesanan yang mencakup produk Anda di marketplace.`;
  m = raw.match(/^Status changed from (.+) to (.+)\.$/i);
  if (m) return `Status berubah dari ${translateTokenId(m[1])} menjadi ${translateTokenId(m[2])}.`;
  m = raw.match(/^(.+) applied to become a Farmer \((.+)\)\.$/i);
  if (m) return `${m[1]} mengajukan permohonan menjadi Petani (${m[2]}).`;
  m = raw.match(/^(.+) \((.+)\) applied for consultant verification in (.+)\.$/i);
  if (m) return `${m[1]} (${m[2]}) mengajukan verifikasi konsultan pada bidang ${getLocalizedDemoText(m[3], "id")}.`;
  m = raw.match(/^(Watering|Fertilizer|Soil Improvement|Crop Maintenance) \((High|Medium|Low) priority\):\s*(.+)$/i);
  if (m) {
    return `${translateTokenId(m[1])} (Prioritas ${translateTokenId(m[2])}): ${getLocalizedRecommendationRule(m[3], "id")}`;
  }
  return raw;
}
function getLocalizedConsultantActivityTitle(title, language) {
  const raw = (title || "").trim();
  if (!raw) return "";
  if (language === "en") {
    const mReport2 = raw.match(/^Completed report:\s*(.+)$/i);
    if (mReport2) return `Completed report: ${getLocalizedDemoText(mReport2[1], "en")}`;
    return raw;
  }
  if (/^Sent consultation message$/i.test(raw)) {
    return "Mengirim pesan konsultasi";
  }
  const mReport = raw.match(/^Completed report:\s*(.+)$/i);
  if (mReport) {
    return `Laporan selesai: ${getLocalizedDemoText(mReport[1], "id")}`;
  }
  return getLocalizedDemoText(raw, "id");
}
function getLocalizedConsultantActivitySubtitle(subtitle, language) {
  const raw = (subtitle || "").trim();
  if (!raw) return "";
  if (language === "en") return raw;
  const mFor = raw.match(/^For\s+(.+)$/i);
  if (mFor) {
    return `Untuk ${mFor[1]}`;
  }
  if (raw.startsWith("Yes — run a 6–8 hour deep morning irrigation cycle")) {
    return "Ya — jalankan siklus irigasi pagi mendalam selama 6–8 jam terlebih dahulu...";
  }
  return getLocalizedDemoText(raw, "id");
}
export {
  getLocalizedConsultantActivitySubtitle,
  getLocalizedConsultantActivityTitle,
  getLocalizedDemoText,
  getLocalizedForumCommentBody,
  getLocalizedForumPostContent,
  getLocalizedForumPostTitle,
  getLocalizedNotificationMessage,
  getLocalizedNotificationTitle,
  getLocalizedRecommendationGuidance,
  getLocalizedRecommendationRule,
  getLocalizedRecommendationTitle
};

import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { ConsultantApplication } from "../models/ConsultantApplication.js";
import { Consultation } from "../models/Consultation.js";
import { ConsultationMessage } from "../models/ConsultationMessage.js";
import { ConsultationReport } from "../models/ConsultationReport.js";
import { ConsultationSchedule } from "../models/ConsultationSchedule.js";
import { Crop } from "../models/Crop.js";
import { CropMonitoring } from "../models/CropMonitoring.js";
import { Farm } from "../models/Farm.js";
import { FarmerApplication } from "../models/FarmerApplication.js";
import { ForumPost } from "../models/ForumPost.js";
import { Notification } from "../models/Notification.js";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { Recommendation } from "../models/Recommendation.js";
import { SoilMonitoring } from "../models/SoilMonitoring.js";
import { deriveUserPermissions, normalizeUserRole, User } from "../models/User.js";
import { Weather } from "../models/Weather.js";
function daysAgo(days) {
  const date = /* @__PURE__ */ new Date();
  date.setDate(date.getDate() - days);
  return date;
}
function daysAhead(days) {
  const date = /* @__PURE__ */ new Date();
  date.setDate(date.getDate() + days);
  return date;
}
const LEGACY_NON_ID_WEATHER = [
  "Salinas Valley",
  "Central Valley",
  "Willamette Basin",
  "Napa Ridge"
];
async function seedInitialData() {
  const envAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envAdminUsername = process.env.ADMIN_USERNAME?.trim().toLowerCase() || "admin";
  const envAdminPassword = process.env.ADMIN_PASSWORD?.trim();
  const envAdminName = process.env.ADMIN_NAME?.trim() || "Platform Administrator";
  if (envAdminEmail && envAdminPassword && envAdminPassword.length >= 8) {
    const adminFilter = {
      $or: [
        { role: { $in: ["admin", "Admin", "ADMIN", "administrator"] } },
        { email: envAdminEmail },
        { username: envAdminUsername }
      ]
    };
    const existingAdmin = await User.findOne(adminFilter).lean();
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash(envAdminPassword, 10);
      await User.create({
        name: envAdminName,
        email: envAdminEmail,
        username: envAdminUsername,
        password: passwordHash,
        role: "admin",
        permissions: ["admin"],
        region: "Kota Bandung, Jawa Barat",
        regionLocation: {
          country: "Indonesia",
          provinceCode: "32",
          provinceName: "Jawa Barat",
          regencyCode: "32.73",
          regencyName: "Kota Bandung",
          districtCode: "",
          districtName: "",
          villageCode: "",
          villageName: "",
          postalCode: "40111",
          detailAddress: "Jl. Asia Afrika No. 8"
        },
        organization: "AgriTech Indonesia Operations",
        isActive: true
      });
    }
  }
  await Weather.deleteMany({
    region: { $in: LEGACY_NON_ID_WEATHER },
    source: "sample-telemetry"
  });
  await Weather.collection.dropIndex("region_1").catch(() => {
  });
  const existingWeatherCount = await Weather.countDocuments();
  if (existingWeatherCount === 0) {
    await Weather.insertMany([
      {
        locationKey: "regency:32.73",
        region: "Kota Bandung, Jawa Barat",
        provinceCode: "32",
        provinceName: "Jawa Barat",
        regencyCode: "32.73",
        regencyName: "Kota Bandung",
        latitude: -6.9175,
        longitude: 107.6191,
        timezoneCode: "WIB",
        temperatureC: 24.5,
        humidityPct: 72,
        condition: "Partly Cloudy",
        windSpeedKmh: 12,
        rainfallMm: 3.4,
        uvIndex: 6,
        source: "sample-telemetry",
        isSampleData: true,
        forecast: [
          { dayLabel: "Thu", dateISO: daysAhead(1).toISOString().slice(0, 10), condition: "Partly Cloudy", tempHighC: 27, tempLowC: 18, humidityPct: 68, rainfallMm: 1.2 },
          { dayLabel: "Fri", dateISO: daysAhead(2).toISOString().slice(0, 10), condition: "Light Rain", tempHighC: 25, tempLowC: 18, humidityPct: 80, rainfallMm: 9.5 },
          { dayLabel: "Sat", dateISO: daysAhead(3).toISOString().slice(0, 10), condition: "Moderate Rain", tempHighC: 24, tempLowC: 17, humidityPct: 84, rainfallMm: 14 },
          { dayLabel: "Sun", dateISO: daysAhead(4).toISOString().slice(0, 10), condition: "Cloudy", tempHighC: 26, tempLowC: 18, humidityPct: 74, rainfallMm: 2 },
          { dayLabel: "Mon", dateISO: daysAhead(5).toISOString().slice(0, 10), condition: "Sunny", tempHighC: 28, tempLowC: 18, humidityPct: 64, rainfallMm: 0 }
        ]
      },
      {
        locationKey: "district:63.10.09",
        region: "Kec. Angsana, Kabupaten Tanah Bumbu, Kalimantan Selatan",
        provinceCode: "63",
        provinceName: "Kalimantan Selatan",
        regencyCode: "63.10",
        regencyName: "Kabupaten Tanah Bumbu",
        districtCode: "63.10.09",
        districtName: "Angsana",
        latitude: -3.7294,
        longitude: 115.6562,
        timezoneCode: "WITA",
        temperatureC: 30.2,
        humidityPct: 78,
        condition: "Warm Tropical Breeze",
        windSpeedKmh: 14,
        rainfallMm: 4.8,
        uvIndex: 8,
        source: "sample-telemetry",
        isSampleData: true,
        forecast: [
          { dayLabel: "Thu", dateISO: daysAhead(1).toISOString().slice(0, 10), condition: "Light Rain", tempHighC: 31, tempLowC: 24, humidityPct: 82, rainfallMm: 7.4 },
          { dayLabel: "Fri", dateISO: daysAhead(2).toISOString().slice(0, 10), condition: "Partly Cloudy", tempHighC: 32, tempLowC: 24, humidityPct: 75, rainfallMm: 1 },
          { dayLabel: "Sat", dateISO: daysAhead(3).toISOString().slice(0, 10), condition: "Sunny", tempHighC: 33, tempLowC: 25, humidityPct: 70, rainfallMm: 0 },
          { dayLabel: "Sun", dateISO: daysAhead(4).toISOString().slice(0, 10), condition: "Light Showers", tempHighC: 30, tempLowC: 24, humidityPct: 81, rainfallMm: 6.2 },
          { dayLabel: "Mon", dateISO: daysAhead(5).toISOString().slice(0, 10), condition: "Partly Cloudy", tempHighC: 31, tempLowC: 24, humidityPct: 76, rainfallMm: 1.5 }
        ]
      },
      {
        locationKey: "regency:34.04",
        region: "Kabupaten Sleman, DI Yogyakarta",
        provinceCode: "34",
        provinceName: "DI Yogyakarta",
        regencyCode: "34.04",
        regencyName: "Kabupaten Sleman",
        latitude: -7.7161,
        longitude: 110.3556,
        timezoneCode: "WIB",
        temperatureC: 28.4,
        humidityPct: 70,
        condition: "Sunny Intervals",
        windSpeedKmh: 11,
        rainfallMm: 0.5,
        uvIndex: 7,
        source: "sample-telemetry",
        isSampleData: true,
        forecast: [
          { dayLabel: "Thu", dateISO: daysAhead(1).toISOString().slice(0, 10), condition: "Sunny", tempHighC: 30, tempLowC: 22, humidityPct: 65, rainfallMm: 0 },
          { dayLabel: "Fri", dateISO: daysAhead(2).toISOString().slice(0, 10), condition: "Partly Cloudy", tempHighC: 29, tempLowC: 22, humidityPct: 72, rainfallMm: 2 },
          { dayLabel: "Sat", dateISO: daysAhead(3).toISOString().slice(0, 10), condition: "Light Rain", tempHighC: 28, tempLowC: 21, humidityPct: 79, rainfallMm: 8.1 },
          { dayLabel: "Sun", dateISO: daysAhead(4).toISOString().slice(0, 10), condition: "Partly Cloudy", tempHighC: 29, tempLowC: 22, humidityPct: 70, rainfallMm: 0.5 },
          { dayLabel: "Mon", dateISO: daysAhead(5).toISOString().slice(0, 10), condition: "Clear", tempHighC: 31, tempLowC: 22, humidityPct: 63, rainfallMm: 0 }
        ]
      },
      {
        locationKey: "regency:73.71",
        region: "Kota Makassar, Sulawesi Selatan",
        provinceCode: "73",
        provinceName: "Sulawesi Selatan",
        regencyCode: "73.71",
        regencyName: "Kota Makassar",
        latitude: -5.1477,
        longitude: 119.4327,
        timezoneCode: "WITA",
        temperatureC: 31,
        humidityPct: 74,
        condition: "Coastal Breeze",
        windSpeedKmh: 16,
        rainfallMm: 1,
        uvIndex: 8,
        source: "sample-telemetry",
        isSampleData: true,
        forecast: [
          { dayLabel: "Thu", dateISO: daysAhead(1).toISOString().slice(0, 10), condition: "Sunny", tempHighC: 32, tempLowC: 25, humidityPct: 71, rainfallMm: 0 },
          { dayLabel: "Fri", dateISO: daysAhead(2).toISOString().slice(0, 10), condition: "Partly Cloudy", tempHighC: 31, tempLowC: 25, humidityPct: 74, rainfallMm: 1.2 },
          { dayLabel: "Sat", dateISO: daysAhead(3).toISOString().slice(0, 10), condition: "Light Rain", tempHighC: 29, tempLowC: 24, humidityPct: 80, rainfallMm: 6.4 },
          { dayLabel: "Sun", dateISO: daysAhead(4).toISOString().slice(0, 10), condition: "Partly Cloudy", tempHighC: 31, tempLowC: 25, humidityPct: 73, rainfallMm: 0 },
          { dayLabel: "Mon", dateISO: daysAhead(5).toISOString().slice(0, 10), condition: "Sunny", tempHighC: 32, tempLowC: 25, humidityPct: 69, rainfallMm: 0 }
        ]
      }
    ]);
  }
  const legacyUsers = await User.find({
    $or: [
      { username: { $exists: false } },
      { username: "" },
      { password: { $exists: false } },
      { password: "" },
      { role: { $exists: false } },
      { role: null },
      { role: { $nin: ["admin", "farmer", "user"] } },
      { permissions: { $exists: false } },
      { permissions: { $size: 0 } },
      { isActive: { $exists: false } },
      { "preferences.language": { $exists: false } }
    ]
  }).select("+password");
  for (const legacy of legacyUsers) {
    const updates = {};
    if (!legacy.username) {
      const baseUsername = (legacy.email || "user").split("@")[0].replace(/[^a-z0-9._-]/gi, "").toLowerCase() || "user";
      updates.username = `${baseUsername}_${legacy._id.toString().slice(-4)}`;
    }
    const rawDoc = legacy;
    if (!legacy.password && rawDoc.passwordHash) {
      updates.password = rawDoc.passwordHash;
    }
    const normalizedRole = normalizeUserRole(rawDoc.role) || "user";
    if (rawDoc.role !== normalizedRole) {
      updates.role = normalizedRole;
    }
    if (typeof rawDoc.isActive !== "boolean") {
      updates.isActive = true;
    }
    if (!legacy.preferences?.language) {
      updates["preferences.language"] = "en";
    }
    if (legacy.region === "Salinas Valley" || legacy.region === "Central Valley") {
      updates.region = "Kota Bandung, Jawa Barat";
    }
    const derivedPerms = deriveUserPermissions({
      role: normalizedRole,
      permissions: legacy.permissions,
      isConsultant: legacy.isConsultant,
      consultantStatus: legacy.consultantStatus,
      consultantSuspended: legacy.consultantSuspended
    });
    if (!Array.isArray(legacy.permissions) || legacy.permissions.length === 0 || JSON.stringify(legacy.permissions) !== JSON.stringify(derivedPerms)) {
      updates.permissions = derivedPerms;
    }
    if (normalizedRole === "farmer" && (!legacy.farmerStatus || legacy.farmerStatus === "not_applied")) {
      updates.farmerStatus = "approved";
    }
    if (Object.keys(updates).length > 0) {
      await User.updateOne({ _id: legacy._id }, { $set: updates });
    }
  }
  await User.updateMany(
    { region: { $in: [...LEGACY_NON_ID_WEATHER, "Salinas Valley, CA", "Central Valley, CA"] } },
    {
      $set: {
        region: "Kota Bandung, Jawa Barat",
        regionLocation: {
          country: "Indonesia",
          provinceCode: "32",
          provinceName: "Jawa Barat",
          regencyCode: "32.73",
          regencyName: "Kota Bandung",
          districtCode: "",
          districtName: "",
          villageCode: "",
          villageName: "",
          postalCode: "40111",
          detailAddress: "Jl. Asia Afrika No. 8"
        }
      }
    }
  );
  await Farm.updateMany(
    { "location.region": { $in: [...LEGACY_NON_ID_WEATHER, "Salinas Valley, CA", "Central Valley, CA"] } },
    {
      $set: {
        "location.country": "Indonesia",
        "location.region": "Kec. Lembang, Kabupaten Bandung Barat, Jawa Barat",
        "location.provinceCode": "32",
        "location.provinceName": "Jawa Barat",
        "location.regencyCode": "32.17",
        "location.regencyName": "Kabupaten Bandung Barat",
        "location.districtCode": "32.17.01",
        "location.districtName": "Lembang",
        "location.postalCode": "40391",
        "location.address": "Jl. Raya Tangkuban Parahu No. 48, Lembang"
      }
    }
  );
  const legacyProductMigrations = [
    {
      legacyNames: ["Vine-Ripened Heirloom Roma Tomatoes"],
      name: "Tomat Roma Organik Lembang",
      nameEn: "Lembang Organic Roma Tomatoes",
      nameId: "Tomat Roma Organik Lembang",
      descriptionEn: "Greenhouse-grown San Marzano heirloom tomatoes harvested at peak ripeness in Lembang. Packed in breathable 5 kg harvest crates.",
      descriptionId: "Tomat Roma organik budidaya rumah kaca yang dipanen pada tingkat kematangan optimal di Lembang. Dikemas dalam peti panen 5 kg berventilasi.",
      price: 85e3,
      unit: "5 kg crate",
      farmLocation: "Kabupaten Bandung Barat, Jawa Barat"
    },
    {
      legacyNames: ["Heritage Red Fife Organic Wheat Grain", "Organic Durum Wheat Grain Sack"],
      name: "Beras Organik Inpari Angsana 25 kg",
      nameEn: "Angsana Organic Inpari Rice 25 kg",
      nameId: "Beras Organik Inpari Angsana 25 kg",
      descriptionEn: "Sun-cured, premium organic Inpari 32 rice grain cleaned and bagged in 25 kg woven sacks from Tanah Bumbu.",
      descriptionId: "Beras organik unggulan Inpari 32 hasil jemur alami yang dibersihkan dan dikemas dalam karung anyam 25 kg dari Tanah Bumbu.",
      price: 345e3,
      unit: "25 kg sack",
      farmLocation: "Angsana, Kab. Tanah Bumbu, Kalimantan Selatan"
    },
    {
      legacyNames: ["Creamy Hass Avocado Harvest Crate", "Premium Hass Avocado Farm Crate"],
      name: "Alpukat Hass & Mentega Sleman",
      nameEn: "Sleman Hass & Mentega Avocados",
      nameId: "Alpukat Hass & Mentega Sleman",
      descriptionEn: "Tree-ripened avocados hand-graded in Sleman for rich oil content and blemish-free skins.",
      descriptionId: "Alpukat matang pohon hasil sortir manual di Sleman dengan kandungan minyak alami tinggi dan kulit mulus tanpa cacat.",
      price: 195e3,
      unit: "10 kg crate",
      farmLocation: "Kabupaten Sleman, DI Yogyakarta"
    },
    {
      legacyNames: ["Bio-Enriched Humic & Kelp Compost 20 lb", "Bio-Compost & Mineral Soil Blend"],
      name: "Pupuk Kompos Hayati & Mineral 20 kg",
      nameEn: "Bio-Compost & Mineral Fertilizer 20 kg",
      nameId: "Pupuk Kompos Hayati & Mineral 20 kg",
      descriptionEn: "Balanced microbial compost enriched with rock phosphate and potassium sulfate to improve tropical soil retention.",
      descriptionId: "Kompos hayati berimbang yang diperkaya fosfat alam dan kalium sulfat untuk meningkatkan daya ikat hara tanah tropis.",
      price: 145e3,
      unit: "20 kg sack",
      farmLocation: "Angsana, Kab. Tanah Bumbu, Kalimantan Selatan"
    },
    {
      legacyNames: [
        "Precision Drip Irrigation & Moisture Probe Kit",
        "Precision Drip Irrigation & Probe Kit"
      ],
      name: "Kit Irigasi Tetes Presisi & Sensor Tanah",
      nameEn: "Precision Drip Irrigation & Soil Sensor Kit",
      nameId: "Kit Irigasi Tetes Presisi & Sensor Tanah",
      descriptionEn: "Field-ready 100 m pressure-compensating drip line kit paired with a stainless soil moisture sensor probe.",
      descriptionId: "Paket selang irigasi tetes kompensasi tekanan 100 m siap pasang lengkap dengan sensor kelembapan tanah baja tahan karat.",
      price: 145e4,
      unit: "complete kit",
      farmLocation: "Kabupaten Tanah Bumbu, Kalimantan Selatan"
    }
  ];
  for (const m of legacyProductMigrations) {
    await Product.updateMany(
      { $or: [{ name: { $in: m.legacyNames } }, { name: m.name, price: { $lt: 500 } }] },
      {
        $set: {
          name: m.name,
          nameEn: m.nameEn,
          nameId: m.nameId,
          descriptionEn: m.descriptionEn,
          descriptionId: m.descriptionId,
          price: m.price,
          unit: m.unit,
          "sellerInfo.farmLocation": m.farmLocation
        }
      }
    );
    await Product.updateMany(
      {
        name: m.name,
        $or: [
          { nameEn: { $exists: false } },
          { nameEn: "" },
          { descriptionId: { $exists: false } },
          { descriptionId: "" }
        ]
      },
      {
        $set: {
          nameEn: m.nameEn,
          nameId: m.nameId,
          descriptionEn: m.descriptionEn,
          descriptionId: m.descriptionId
        }
      }
    );
  }
  const remainingLowPriceProducts = await Product.find({ price: { $gt: 0, $lt: 500 } });
  for (const prod of remainingLowPriceProducts) {
    prod.price = Math.max(5e3, Math.round(prod.price * 15500 / 500) * 500);
    await prod.save();
  }
  await Product.updateMany(
    { "sellerInfo.farmLocation": { $in: ["Salinas Valley, CA", "Central Valley, CA", ...LEGACY_NON_ID_WEATHER] } },
    { $set: { "sellerInfo.farmLocation": "Kota Bandung, Jawa Barat" } }
  );
  await Order.updateMany(
    { "shippingAddress.region": { $in: [...LEGACY_NON_ID_WEATHER, "Salinas Valley, CA", "Central Valley, CA", "California"] } },
    {
      $set: {
        "shippingAddress.country": "Indonesia",
        "shippingAddress.provinceCode": "32",
        "shippingAddress.provinceName": "Jawa Barat",
        "shippingAddress.regencyCode": "32.73",
        "shippingAddress.regencyName": "Kota Bandung",
        "shippingAddress.city": "Kota Bandung",
        "shippingAddress.region": "Kota Bandung, Jawa Barat",
        "shippingAddress.postalCode": "40111"
      }
    }
  );
  const legacyUsdOrders = await Order.find({ totalAmount: { $lt: 500 } });
  for (const ord of legacyUsdOrders) {
    let newTotal = 0;
    for (const item of ord.items) {
      if (item.unitPrice < 500) {
        item.unitPrice = Math.round(item.unitPrice * 15500);
        item.subtotal = item.unitPrice * item.quantity;
      }
      newTotal += item.subtotal;
    }
    ord.totalAmount = newTotal;
    await ord.save();
  }
  await ForumPost.updateMany(
    { authorRegion: { $in: [...LEGACY_NON_ID_WEATHER, "Salinas Valley, CA", "Central Valley, CA"] } },
    { $set: { authorRegion: "Kota Bandung, Jawa Barat" } }
  );
  await ForumPost.updateOne(
    {
      title: "Penyeimbangan tekanan irigasi tetes pada lahan terasering Lembang",
      content: "We switched our upper terraces in Lembang to 1.6 L/hour pressure-compensating emitters last month and noticed moisture uniformity improved across steep beds. Happy to share pressure regulator notes.",
      $or: [{ titleEn: { $exists: false } }, { contentId: { $exists: false } }]
    },
    {
      $set: {
        titleEn: "Balancing drip irrigation pressure on terraced plots in Lembang",
        titleId: "Penyeimbangan tekanan irigasi tetes pada lahan terasering Lembang",
        contentEn: "We switched our upper terraces in Lembang to 1.6 L/hour pressure-compensating emitters last month and noticed moisture uniformity improved across steep beds. Happy to share pressure regulator notes.",
        contentId: "Kami mengganti emitter pada teras atas di Lembang ke tipe kompensasi tekanan 1,6 L/jam bulan lalu dan keseragaman kelembapan di bedengan miring meningkat pesat. Dengan senang hati berbagi catatan pengatur tekanannya."
      }
    }
  );
  await ForumPost.updateOne(
    {
      "comments.body": "Did you place inline flush valves at the bottom manifold or mid-row?",
      "comments.bodyId": { $exists: false }
    },
    {
      $set: {
        "comments.$[c].bodyEn": "Did you place inline flush valves at the bottom manifold or mid-row?",
        "comments.$[c].bodyId": "Apakah Anda memasang katup pembilas (flush valve) inline di manifold bawah atau di tengah jalur?"
      }
    },
    {
      arrayFilters: [
        {
          "c.body": "Did you place inline flush valves at the bottom manifold or mid-row?"
        }
      ]
    }
  );
  await ForumPost.updateOne(
    {
      title: "Pengelolaan jerami pasca-panen untuk kesuburan sawah Tanah Bumbu",
      content: "Incorporating composted rice straw with bio-decomposer two weeks before transplanting improved soil moisture stability across our Angsana paddy plots.",
      $or: [{ titleEn: { $exists: false } }, { contentId: { $exists: false } }]
    },
    {
      $set: {
        titleEn: "Post-harvest straw management for Tanah Bumbu paddy soil fertility",
        titleId: "Pengelolaan jerami pasca-panen untuk kesuburan sawah Tanah Bumbu",
        contentEn: "Incorporating composted rice straw with bio-decomposer two weeks before transplanting improved soil moisture stability across our Angsana paddy plots.",
        contentId: "Mengolah kompos jerami padi dengan biodekomposer dua minggu sebelum tanam pindah membantu menstabilkan kelembapan tanah di seluruh petak sawah kami di Angsana."
      }
    }
  );
  const farmerCount = await User.countDocuments({ role: "farmer" });
  if (farmerCount === 0) {
    const randomHashA = await bcrypt.hash(crypto.randomBytes(24).toString("hex"), 10);
    const randomHashB = await bcrypt.hash(crypto.randomBytes(24).toString("hex"), 10);
    const sariFarmer = await User.create({
      name: "Sari Wulandari",
      email: "sari.wulandari@lembangtani.id",
      username: "sari.wulandari",
      password: randomHashA,
      role: "farmer",
      phone: "+62 812-2240-1890",
      region: "Kec. Lembang, Kabupaten Bandung Barat, Jawa Barat",
      regionLocation: {
        country: "Indonesia",
        provinceCode: "32",
        provinceName: "Jawa Barat",
        regencyCode: "32.17",
        regencyName: "Kabupaten Bandung Barat",
        districtCode: "32.17.01",
        districtName: "Lembang",
        villageCode: "",
        villageName: "",
        postalCode: "40391",
        detailAddress: "Jl. Raya Tangkuban Parahu No. 48"
      },
      organization: "Lembang Agro Organik",
      isActive: true,
      preferences: { emailAlerts: true, weatherAlerts: true, orderAlerts: true, language: "en" },
      lastLoginAt: daysAgo(1)
    });
    const rahmatFarmer = await User.create({
      name: "Rahmat Hidayat",
      email: "rahmat.hidayat@tanahbumbufarm.id",
      username: "rahmat.hidayat",
      password: randomHashB,
      role: "farmer",
      phone: "+62 813-4812-9034",
      region: "Kec. Angsana, Kabupaten Tanah Bumbu, Kalimantan Selatan",
      regionLocation: {
        country: "Indonesia",
        provinceCode: "63",
        provinceName: "Kalimantan Selatan",
        regencyCode: "63.10",
        regencyName: "Kabupaten Tanah Bumbu",
        districtCode: "63.10.09",
        districtName: "Angsana",
        villageCode: "63.10.09.2005",
        villageName: "Angsana",
        postalCode: "72276",
        detailAddress: "Jl. Poros Angsana KM 4"
      },
      organization: "Koperasi Tani Angsana Makmur",
      isActive: true,
      preferences: { emailAlerts: true, weatherAlerts: true, orderAlerts: true, language: "en" },
      lastLoginAt: daysAgo(2)
    });
    const [lembangTerrace, slemanOrchard, greenhouseB] = await Farm.insertMany([
      {
        ownerId: sariFarmer._id,
        name: "Blok Teras Lembang",
        location: {
          country: "Indonesia",
          region: "Kec. Lembang, Kabupaten Bandung Barat, Jawa Barat",
          provinceCode: "32",
          provinceName: "Jawa Barat",
          regencyCode: "32.17",
          regencyName: "Kabupaten Bandung Barat",
          districtCode: "32.17.01",
          districtName: "Lembang",
          postalCode: "40391",
          address: "Jl. Raya Tangkuban Parahu No. 48, Lembang",
          coordinates: { latitude: -6.8117, longitude: 107.6177 }
        },
        areaHectares: 12.5,
        soilType: "Loamy",
        irrigationMethod: "Drip",
        notes: "High-value highland horticulture on terraced volcanic loam with soil moisture probes."
      },
      {
        ownerId: sariFarmer._id,
        name: "Kebun Hortikultura Sleman",
        location: {
          country: "Indonesia",
          region: "Kabupaten Sleman, DI Yogyakarta",
          provinceCode: "34",
          provinceName: "DI Yogyakarta",
          regencyCode: "34.04",
          regencyName: "Kabupaten Sleman",
          districtCode: "34.04.12",
          districtName: "Pakem",
          postalCode: "55582",
          address: "Jl. Kaliurang KM 17, Pakem, Sleman",
          coordinates: { latitude: -7.6696, longitude: 110.4193 }
        },
        areaHectares: 18,
        soilType: "Silty",
        irrigationMethod: "Sprinkler",
        notes: "Volcanic alluvial orchard blocks with perennial cover-crop interrows."
      },
      {
        ownerId: sariFarmer._id,
        name: "Greenhouse Sektor B",
        location: {
          country: "Indonesia",
          region: "Kota Bandung, Jawa Barat",
          provinceCode: "32",
          provinceName: "Jawa Barat",
          regencyCode: "32.73",
          regencyName: "Kota Bandung",
          postalCode: "40135",
          address: "Jl. Setiabudi No. 210, Kota Bandung",
          coordinates: { latitude: -6.8626, longitude: 107.5944 }
        },
        areaHectares: 2.5,
        soilType: "Loamy",
        irrigationMethod: "Drip",
        notes: "Climate-controlled greenhouse bays for heirloom tomatoes and chili."
      }
    ]);
    const angsanaFarm = await Farm.create({
      ownerId: rahmatFarmer._id,
      name: "Lahan Padi & Palawija Angsana",
      location: {
        country: "Indonesia",
        region: "Kec. Angsana, Kabupaten Tanah Bumbu, Kalimantan Selatan",
        provinceCode: "63",
        provinceName: "Kalimantan Selatan",
        regencyCode: "63.10",
        regencyName: "Kabupaten Tanah Bumbu",
        districtCode: "63.10.09",
        districtName: "Angsana",
        villageCode: "63.10.09.2005",
        villageName: "Angsana",
        postalCode: "72276",
        address: "Jl. Poros Angsana KM 4, Tanah Bumbu",
        coordinates: { latitude: -3.7294, longitude: 115.6562 }
      },
      areaHectares: 42,
      soilType: "Clay",
      irrigationMethod: "Surface",
      notes: "Irrigated lowland paddy and tropical maize rotation in Tanah Bumbu."
    });
    const [romaTomato, organicPaddy, hassAvocado, bellPepper] = await Crop.insertMany([
      {
        ownerId: sariFarmer._id,
        farmId: greenhouseB._id,
        name: "Tomat Ceri & Roma Organik",
        variety: "San Marzano Nusantara",
        plantingDate: daysAgo(52),
        expectedHarvestDate: daysAhead(24),
        areaAllocatedHectares: 1.8,
        growthStatus: "Flowering",
        latestHealthState: "Healthy",
        expectedYieldKg: 9400,
        notes: "Trellised double-leader rows with automated drip fertigation."
      },
      {
        ownerId: sariFarmer._id,
        farmId: lembangTerrace._id,
        name: "Kentang Granola Lembang",
        variety: "Granola G2",
        plantingDate: daysAgo(75),
        expectedHarvestDate: daysAhead(25),
        areaAllocatedHectares: 8,
        growthStatus: "Maturing",
        latestHealthState: "Healthy",
        expectedYieldKg: 38e3,
        notes: "Tuber bulking progressing cleanly on terraced beds."
      },
      {
        ownerId: sariFarmer._id,
        farmId: slemanOrchard._id,
        name: "Alpukat Aligator & Hass",
        variety: "Hass Nusantara",
        plantingDate: daysAgo(210),
        expectedHarvestDate: daysAhead(45),
        areaAllocatedHectares: 12.5,
        growthStatus: "Maturing",
        latestHealthState: "Attention",
        expectedYieldKg: 24500,
        notes: "Monitor lower quadrant leaves for mild moisture deficit."
      },
      {
        ownerId: sariFarmer._id,
        farmId: lembangTerrace._id,
        name: "Paprika & Cabai Besar",
        variety: "Cabai Merah Hibrida",
        plantingDate: daysAgo(28),
        expectedHarvestDate: daysAhead(54),
        areaAllocatedHectares: 3.5,
        growthStatus: "Vegetative",
        latestHealthState: "Healthy",
        expectedYieldKg: 14800,
        notes: "Mulched beds maintaining steady root-zone temperature."
      },
      {
        ownerId: sariFarmer._id,
        farmId: greenhouseB._id,
        name: "Bayam Hijau Hidroponik",
        variety: "Maestro F1",
        plantingDate: daysAgo(38),
        expectedHarvestDate: daysAgo(2),
        areaAllocatedHectares: 0.7,
        growthStatus: "Harvested",
        latestHealthState: "Healthy",
        expectedYieldKg: 3200,
        notes: "First harvest completed cleanly; bed sanitized for next cycle."
      }
    ]);
    await Crop.create({
      ownerId: rahmatFarmer._id,
      farmId: angsanaFarm._id,
      name: "Padi Inpari 32",
      variety: "Inpari 32 HDB",
      plantingDate: daysAgo(78),
      expectedHarvestDate: daysAhead(32),
      areaAllocatedHectares: 36,
      growthStatus: "Maturing",
      latestHealthState: "Healthy",
      expectedYieldKg: 198e3
    });
    await CropMonitoring.insertMany([
      {
        ownerId: sariFarmer._id,
        farmId: greenhouseB._id,
        cropId: romaTomato._id,
        growthStatus: "Flowering",
        healthCondition: "Healthy",
        leafColorIndex: 88,
        pestPressure: "None",
        observations: "Uniform blossom clusters across bays 1–4 with strong stem caliper.",
        notes: "Greenhouse vents calibrated at 25°C setpoint.",
        recommendations: "Maintain calcium nitrate fertigation at current EC.",
        monitoringDate: daysAgo(1)
      },
      {
        ownerId: sariFarmer._id,
        farmId: slemanOrchard._id,
        cropId: hassAvocado._id,
        growthStatus: "Maturing",
        healthCondition: "Attention",
        leafColorIndex: 71,
        pestPressure: "Low",
        observations: "Slight marginal leaf scorching observed along west perimeter trees.",
        notes: "Soil moisture dipped ahead of irrigation cycle.",
        recommendations: "Run deep morning irrigation pass and inspect emitter flow rates.",
        monitoringDate: daysAgo(2)
      },
      {
        ownerId: sariFarmer._id,
        farmId: lembangTerrace._id,
        cropId: organicPaddy._id,
        growthStatus: "Maturing",
        healthCondition: "Healthy",
        leafColorIndex: 84,
        pestPressure: "None",
        observations: "Healthy canopy closure with zero late blight lesions.",
        notes: "Preparing harvest logistics in 3 weeks.",
        recommendations: "Inspect sorting crates prior to harvest window.",
        monitoringDate: daysAgo(3)
      },
      {
        ownerId: sariFarmer._id,
        farmId: lembangTerrace._id,
        cropId: bellPepper._id,
        growthStatus: "Vegetative",
        healthCondition: "Healthy",
        leafColorIndex: 86,
        pestPressure: "Low",
        observations: "Vigorous branching; yellow sticky traps clean.",
        notes: "Compost side-dressing applied along drip tape.",
        recommendations: "Continue weekly sticky-card pest counts.",
        monitoringDate: daysAgo(5)
      }
    ]);
    await SoilMonitoring.insertMany([
      {
        ownerId: sariFarmer._id,
        farmId: lembangTerrace._id,
        soilPh: 6.5,
        soilMoisture: 48,
        soilTemperature: 20.4,
        fertilityCondition: "Optimal",
        nitrogenPpm: 54,
        phosphorusPpm: 39,
        potassiumPpm: 190,
        notes: "Balanced volcanic loam moisture retention after morning drip cycle.",
        monitoringDate: daysAgo(1)
      },
      {
        ownerId: sariFarmer._id,
        farmId: slemanOrchard._id,
        soilPh: 6.9,
        soilMoisture: 28,
        soilTemperature: 24.8,
        fertilityCondition: "Moderate",
        nitrogenPpm: 34,
        phosphorusPpm: 27,
        potassiumPpm: 150,
        notes: "Moisture trending low in west Sleman orchard block.",
        monitoringDate: daysAgo(2)
      },
      {
        ownerId: sariFarmer._id,
        farmId: greenhouseB._id,
        soilPh: 6.4,
        soilMoisture: 54,
        soilTemperature: 22.1,
        fertilityCondition: "Optimal",
        nitrogenPpm: 61,
        phosphorusPpm: 44,
        potassiumPpm: 210,
        notes: "Substrate EC and moisture aligned for fruiting.",
        monitoringDate: daysAgo(3)
      }
    ]);
    await Recommendation.insertMany([
      {
        ownerId: sariFarmer._id,
        farmId: slemanOrchard._id,
        cropId: hassAvocado._id,
        category: "Watering",
        priority: "High",
        title: "Increase irrigation frequency on Kebun Hortikultura Sleman",
        guidance: "Recorded soil moisture is 28%, below the general 35% threshold. Schedule an early morning irrigation pass and inspect west perimeter sprinklers.",
        triggerRule: "Rule: Soil moisture < 32% (28% recorded)",
        isAcknowledged: false,
        generatedAt: daysAgo(1)
      },
      {
        ownerId: sariFarmer._id,
        farmId: greenhouseB._id,
        cropId: romaTomato._id,
        category: "Fertilizer",
        priority: "Medium",
        title: "Support flowering stage on Tomat Ceri & Roma Organik",
        guidance: "Crop is actively flowering. Maintain steady root-zone moisture without overhead wetting and emphasize potassium-phosphorus support for fruit set.",
        triggerRule: "Rule: Growth stage equals Flowering",
        isAcknowledged: false,
        generatedAt: daysAgo(1)
      }
    ]);
    const [tomatoProduct, , avocadoProduct, fertilizerProduct, dripKitProduct] = await Product.insertMany([
      {
        sellerId: sariFarmer._id,
        name: "Tomat Roma Organik Lembang",
        nameEn: "Lembang Organic Roma Tomatoes",
        nameId: "Tomat Roma Organik Lembang",
        category: "Fresh Produce",
        description: "Greenhouse-grown San Marzano heirloom tomatoes harvested at peak ripeness in Lembang. Packed in breathable 5 kg harvest crates.",
        descriptionEn: "Greenhouse-grown San Marzano heirloom tomatoes harvested at peak ripeness in Lembang. Packed in breathable 5 kg harvest crates.",
        descriptionId: "Tomat Roma organik budidaya rumah kaca yang dipanen pada tingkat kematangan optimal di Lembang. Dikemas dalam peti panen 5 kg berventilasi.",
        price: 85e3,
        unit: "5 kg crate",
        stockQuantity: 48,
        imageUrl: "/src/assets/images/product_organic_tomatoes_1796353311780.jpg",
        sellerInfo: {
          sellerName: "Sari Wulandari · Lembang Agro Organik",
          farmLocation: "Kabupaten Bandung Barat, Jawa Barat",
          contactEmail: "sari.wulandari@lembangtani.id"
        },
        isAvailable: true
      },
      {
        sellerId: rahmatFarmer._id,
        name: "Beras Organik Inpari Angsana 25 kg",
        nameEn: "Angsana Organic Inpari Rice 25 kg",
        nameId: "Beras Organik Inpari Angsana 25 kg",
        category: "Grains & Seeds",
        description: "Sun-cured, premium organic Inpari 32 rice grain cleaned and bagged in 25 kg woven sacks from Tanah Bumbu.",
        descriptionEn: "Sun-cured, premium organic Inpari 32 rice grain cleaned and bagged in 25 kg woven sacks from Tanah Bumbu.",
        descriptionId: "Beras organik unggulan Inpari 32 hasil jemur alami yang dibersihkan dan dikemas dalam karung anyam 25 kg dari Tanah Bumbu.",
        price: 345e3,
        unit: "25 kg sack",
        stockQuantity: 110,
        imageUrl: "/src/assets/images/product_heirloom_wheat_1796353311277.jpg",
        sellerInfo: {
          sellerName: "Rahmat Hidayat · Koperasi Tani Angsana Makmur",
          farmLocation: "Angsana, Kab. Tanah Bumbu, Kalimantan Selatan",
          contactEmail: "rahmat.hidayat@tanahbumbufarm.id"
        },
        isAvailable: true
      },
      {
        sellerId: sariFarmer._id,
        name: "Alpukat Hass & Mentega Sleman",
        nameEn: "Sleman Hass & Mentega Avocados",
        nameId: "Alpukat Hass & Mentega Sleman",
        category: "Fresh Produce",
        description: "Tree-ripened avocados hand-graded in Sleman for rich oil content and blemish-free skins.",
        descriptionEn: "Tree-ripened avocados hand-graded in Sleman for rich oil content and blemish-free skins.",
        descriptionId: "Alpukat matang pohon hasil sortir manual di Sleman dengan kandungan minyak alami tinggi dan kulit mulus tanpa cacat.",
        price: 195e3,
        unit: "10 kg crate",
        stockQuantity: 32,
        imageUrl: "/src/assets/images/product_avocado_crate_1796353312166.jpg",
        sellerInfo: {
          sellerName: "Sari Wulandari · Lembang Agro Organik",
          farmLocation: "Kabupaten Sleman, DI Yogyakarta",
          contactEmail: "sari.wulandari@lembangtani.id"
        },
        isAvailable: true
      },
      {
        sellerId: rahmatFarmer._id,
        name: "Pupuk Kompos Hayati & Mineral 20 kg",
        nameEn: "Bio-Compost & Mineral Fertilizer 20 kg",
        nameId: "Pupuk Kompos Hayati & Mineral 20 kg",
        category: "Fertilizers & Soil",
        description: "Balanced microbial compost enriched with rock phosphate and potassium sulfate to improve tropical soil retention.",
        descriptionEn: "Balanced microbial compost enriched with rock phosphate and potassium sulfate to improve tropical soil retention.",
        descriptionId: "Kompos hayati berimbang yang diperkaya fosfat alam dan kalium sulfat untuk meningkatkan daya ikat hara tanah tropis.",
        price: 145e3,
        unit: "20 kg sack",
        stockQuantity: 75,
        imageUrl: "/src/assets/images/product_bio_fertilizer_1796353311990.jpg",
        sellerInfo: {
          sellerName: "Rahmat Hidayat · Koperasi Tani Angsana Makmur",
          farmLocation: "Angsana, Kab. Tanah Bumbu, Kalimantan Selatan",
          contactEmail: "rahmat.hidayat@tanahbumbufarm.id"
        },
        isAvailable: true
      },
      {
        sellerId: rahmatFarmer._id,
        name: "Kit Irigasi Tetes Presisi & Sensor Tanah",
        nameEn: "Precision Drip Irrigation & Soil Sensor Kit",
        nameId: "Kit Irigasi Tetes Presisi & Sensor Tanah",
        category: "Irrigation & Tools",
        description: "Field-ready 100 m pressure-compensating drip line kit paired with a stainless soil moisture sensor probe.",
        descriptionEn: "Field-ready 100 m pressure-compensating drip line kit paired with a stainless soil moisture sensor probe.",
        descriptionId: "Paket selang irigasi tetes kompensasi tekanan 100 m siap pasang lengkap dengan sensor kelembapan tanah baja tahan karat.",
        price: 145e4,
        unit: "complete kit",
        stockQuantity: 18,
        imageUrl: "/src/assets/images/product_drip_irrigation_1796353312665.jpg",
        sellerInfo: {
          sellerName: "Rahmat Hidayat · Koperasi Tani Angsana Makmur",
          farmLocation: "Kabupaten Tanah Bumbu, Kalimantan Selatan",
          contactEmail: "rahmat.hidayat@tanahbumbufarm.id"
        },
        isAvailable: true
      }
    ]);
    await Order.insertMany([
      {
        orderNumber: "ORD-2026-1041",
        buyerId: sariFarmer._id,
        buyerName: "Sari Wulandari",
        items: [
          {
            productId: fertilizerProduct._id,
            sellerId: rahmatFarmer._id,
            productName: fertilizerProduct.name,
            unitPrice: fertilizerProduct.price,
            unit: fertilizerProduct.unit,
            quantity: 4,
            subtotal: fertilizerProduct.price * 4
          },
          {
            productId: dripKitProduct._id,
            sellerId: rahmatFarmer._id,
            productName: dripKitProduct.name,
            unitPrice: dripKitProduct.price,
            unit: dripKitProduct.unit,
            quantity: 1,
            subtotal: dripKitProduct.price
          }
        ],
        totalAmount: fertilizerProduct.price * 4 + dripKitProduct.price,
        status: "Confirmed",
        shippingAddress: {
          country: "Indonesia",
          recipientName: "Sari Wulandari",
          street: "Jl. Raya Tangkuban Parahu No. 48",
          city: "Kabupaten Bandung Barat",
          region: "Jawa Barat",
          provinceCode: "32",
          provinceName: "Jawa Barat",
          regencyCode: "32.17",
          regencyName: "Kabupaten Bandung Barat",
          districtCode: "32.17.01",
          districtName: "Lembang",
          postalCode: "40391",
          phone: "+62 812-2240-1890"
        },
        notes: "Antar ke gerbang Greenhouse Sektor B sebelum pukul 10.00 WIB.",
        createdAt: daysAgo(3)
      },
      {
        orderNumber: "ORD-2026-1038",
        buyerId: rahmatFarmer._id,
        buyerName: "Rahmat Hidayat",
        items: [
          {
            productId: tomatoProduct._id,
            sellerId: sariFarmer._id,
            productName: tomatoProduct.name,
            unitPrice: tomatoProduct.price,
            unit: tomatoProduct.unit,
            quantity: 3,
            subtotal: tomatoProduct.price * 3
          },
          {
            productId: avocadoProduct._id,
            sellerId: sariFarmer._id,
            productName: avocadoProduct.name,
            unitPrice: avocadoProduct.price,
            unit: avocadoProduct.unit,
            quantity: 2,
            subtotal: avocadoProduct.price * 2
          }
        ],
        totalAmount: tomatoProduct.price * 3 + avocadoProduct.price * 2,
        status: "Delivered",
        shippingAddress: {
          country: "Indonesia",
          recipientName: "Rahmat Hidayat",
          street: "Jl. Poros Angsana KM 4",
          city: "Kabupaten Tanah Bumbu",
          region: "Kalimantan Selatan",
          provinceCode: "63",
          provinceName: "Kalimantan Selatan",
          regencyCode: "63.10",
          regencyName: "Kabupaten Tanah Bumbu",
          districtCode: "63.10.09",
          districtName: "Angsana",
          postalCode: "72276",
          phone: "+62 813-4812-9034"
        },
        notes: "Pengiriman mingguan koperasi tani regional.",
        createdAt: daysAgo(7)
      }
    ]);
    await ForumPost.insertMany([
      {
        authorId: sariFarmer._id,
        authorName: "Sari Wulandari",
        authorRole: "farmer",
        authorRegion: "Kabupaten Bandung Barat, Jawa Barat",
        title: "Penyeimbangan tekanan irigasi tetes pada lahan terasering Lembang",
        titleEn: "Balancing drip irrigation pressure on terraced plots in Lembang",
        titleId: "Penyeimbangan tekanan irigasi tetes pada lahan terasering Lembang",
        category: "Irrigation & Water",
        content: "We switched our upper terraces in Lembang to 1.6 L/hour pressure-compensating emitters last month and noticed moisture uniformity improved across steep beds. Happy to share pressure regulator notes.",
        contentEn: "We switched our upper terraces in Lembang to 1.6 L/hour pressure-compensating emitters last month and noticed moisture uniformity improved across steep beds. Happy to share pressure regulator notes.",
        contentId: "Kami mengganti emitter pada teras atas di Lembang ke tipe kompensasi tekanan 1,6 L/jam bulan lalu dan keseragaman kelembapan di bedengan miring meningkat pesat. Dengan senang hati berbagi catatan pengatur tekanannya.",
        isPinned: true,
        likes: [rahmatFarmer._id],
        comments: [
          {
            authorId: rahmatFarmer._id,
            authorName: "Rahmat Hidayat",
            authorRole: "farmer",
            body: "Did you place inline flush valves at the bottom manifold or mid-row?",
            bodyEn: "Did you place inline flush valves at the bottom manifold or mid-row?",
            bodyId: "Apakah Anda memasang katup pembilas (flush valve) inline di manifold bawah atau di tengah jalur?",
            createdAt: daysAgo(1)
          }
        ]
      },
      {
        authorId: rahmatFarmer._id,
        authorName: "Rahmat Hidayat",
        authorRole: "farmer",
        authorRegion: "Kec. Angsana, Kabupaten Tanah Bumbu, Kalimantan Selatan",
        title: "Pengelolaan jerami pasca-panen untuk kesuburan sawah Tanah Bumbu",
        titleEn: "Post-harvest straw management for Tanah Bumbu paddy soil fertility",
        titleId: "Pengelolaan jerami pasca-panen untuk kesuburan sawah Tanah Bumbu",
        category: "Soil & Compost",
        content: "Incorporating composted rice straw with bio-decomposer two weeks before transplanting improved soil moisture stability across our Angsana paddy plots.",
        contentEn: "Incorporating composted rice straw with bio-decomposer two weeks before transplanting improved soil moisture stability across our Angsana paddy plots.",
        contentId: "Mengolah kompos jerami padi dengan biodekomposer dua minggu sebelum tanam pindah membantu menstabilkan kelembapan tanah di seluruh petak sawah kami di Angsana.",
        isPinned: false,
        likes: [sariFarmer._id],
        comments: []
      }
    ]);
    await Notification.insertMany([
      {
        userId: sariFarmer._id,
        category: "Recommendation",
        title: "Low soil moisture alert on Kebun Hortikultura Sleman",
        message: "Soil moisture dropped to 28%. Consider running an early morning irrigation cycle.",
        isRead: false
      },
      {
        userId: sariFarmer._id,
        category: "Order",
        title: "Order ORD-2026-1041 confirmed",
        message: "Koperasi Tani Angsana Makmur confirmed your order for Compost and Drip Kit.",
        isRead: false
      }
    ]);
  }
  const userCount = await User.countDocuments({ role: "user" });
  if (userCount === 0) {
    const hashConsultant = await bcrypt.hash(crypto.randomBytes(24).toString("hex"), 10);
    const hashBuyer = await bcrypt.hash(crypto.randomBytes(24).toString("hex"), 10);
    const hashDenpasar = await bcrypt.hash(crypto.randomBytes(24).toString("hex"), 10);
    const drBudi = await User.create({
      name: "Dr. Budi Santoso",
      email: "budi.santoso@agronomi.id",
      username: "budi.santoso",
      password: hashConsultant,
      role: "user",
      permissions: ["buyer", "consultant"],
      phone: "+62 811-2650-4410",
      region: "Kabupaten Sleman, DI Yogyakarta",
      regionLocation: {
        country: "Indonesia",
        provinceCode: "34",
        provinceName: "DI Yogyakarta",
        regencyCode: "34.04",
        regencyName: "Kabupaten Sleman",
        districtCode: "",
        districtName: "",
        villageCode: "",
        villageName: "",
        postalCode: "55281",
        detailAddress: "Jl. Kaliurang KM 7, Sleman"
      },
      organization: "Konsultan Agronomi Nusantara",
      isActive: true,
      farmerStatus: "not_applied",
      consultantStatus: "approved",
      isConsultant: true,
      consultantSuspended: false,
      averageRating: 5,
      totalRatings: 1,
      completedConsultationsCount: 1,
      preferences: { emailAlerts: true, weatherAlerts: true, orderAlerts: true, language: "en" },
      consultantProfile: {
        fullName: "Dr. Budi Santoso",
        expertiseArea: "Soil Science & Drip Irrigation",
        education: "Dr. Ilmu Tanah & Agronomi, UGM Yogyakarta",
        experience: "11 years advising specialty horticulture & tropical paddy operations",
        description: "Specialist in tropical soil pH buffering, organic nitrogen mineralization, and precision drip irrigation scheduling across Indonesia.",
        documentUrl: "https://agritech-docs.example/certificates/ugm-agronomy-santoso",
        appliedAt: daysAgo(14),
        reviewedAt: daysAgo(12),
        rejectionReason: "",
        availability: {
          acceptingRequests: true,
          timezone: "Asia/Jakarta",
          scheduleNote: "Available Mon–Fri 08.30–16.30 WIB for field & greenhouse troubleshooting.",
          weeklySlots: [
            { day: "Monday", startTime: "08:30", endTime: "16:30", enabled: true },
            { day: "Tuesday", startTime: "08:30", endTime: "16:30", enabled: true },
            { day: "Wednesday", startTime: "09:00", endTime: "17:00", enabled: true },
            { day: "Thursday", startTime: "08:30", endTime: "16:30", enabled: true },
            { day: "Friday", startTime: "09:00", endTime: "13:00", enabled: true },
            { day: "Saturday", startTime: "10:00", endTime: "12:00", enabled: false },
            { day: "Sunday", startTime: "10:00", endTime: "12:00", enabled: false }
          ]
        }
      },
      lastLoginAt: daysAgo(1)
    });
    const nadiaBuyer = await User.create({
      name: "Nadia Kusuma",
      email: "nadia.kusuma@pasarsegar.id",
      username: "nadia.kusuma",
      password: hashBuyer,
      role: "user",
      permissions: ["buyer"],
      phone: "+62 818-0922-3105",
      region: "Kota Balikpapan, Kalimantan Timur",
      regionLocation: {
        country: "Indonesia",
        provinceCode: "64",
        provinceName: "Kalimantan Timur",
        regencyCode: "64.71",
        regencyName: "Kota Balikpapan",
        districtCode: "",
        districtName: "",
        villageCode: "",
        villageName: "",
        postalCode: "76114",
        detailAddress: "Jl. Jenderal Sudirman No. 15"
      },
      organization: "Koperasi Pangan Kaltim",
      isActive: true,
      farmerStatus: "not_applied",
      consultantStatus: "pending",
      isConsultant: false,
      preferences: { emailAlerts: true, weatherAlerts: true, orderAlerts: true, language: "en" },
      consultantProfile: {
        fullName: "Nadia Kusuma",
        expertiseArea: "Post-Harvest Cold Chain & Organic Standards",
        education: "M.Si. Agribisnis, IPB University",
        experience: "6 years managing regional produce QA and cold-chain distribution",
        description: "Helping Indonesian growers reduce post-harvest spoilage, package farm-direct produce, and plan retail supply contracts.",
        documentUrl: "https://agritech-docs.example/certificates/ipb-postharvest-kusuma",
        appliedAt: daysAgo(2),
        reviewedAt: null,
        rejectionReason: ""
      },
      lastLoginAt: daysAgo(1)
    });
    const madeBuyer = await User.create({
      name: "Made Wijaya",
      email: "made.wijaya@baligrowers.id",
      username: "made.wijaya",
      password: hashDenpasar,
      role: "user",
      permissions: ["buyer"],
      phone: "+62 819-3304-7712",
      region: "Kota Denpasar, Bali",
      regionLocation: {
        country: "Indonesia",
        provinceCode: "51",
        provinceName: "Bali",
        regencyCode: "51.71",
        regencyName: "Kota Denpasar",
        districtCode: "",
        districtName: "",
        villageCode: "",
        villageName: "",
        postalCode: "80234",
        detailAddress: "Jl. Teuku Umar No. 72"
      },
      organization: "Subak Agro Bali",
      isActive: true,
      farmerStatus: "pending",
      consultantStatus: "not_applied",
      isConsultant: false,
      preferences: { emailAlerts: true, weatherAlerts: true, orderAlerts: true, language: "en" },
      lastLoginAt: daysAgo(1)
    });
    await FarmerApplication.create({
      userId: madeBuyer._id,
      fullName: "Made Wijaya",
      farmName: "Subak Organik Denpasar",
      farmLocation: "Kota Denpasar, Bali",
      regionLocation: {
        country: "Indonesia",
        provinceCode: "51",
        provinceName: "Bali",
        regencyCode: "51.71",
        regencyName: "Kota Denpasar",
        districtCode: "",
        districtName: "",
        villageCode: "",
        villageName: "",
        postalCode: "80234",
        detailAddress: "Jl. Teuku Umar No. 72"
      },
      agriculturalBusinessType: "Organic Horticulture & Subak Rice Production",
      landArea: "8,4 ha",
      businessDescription: "Transitioning 8.4 hectares of certified organic vegetable and subak rice terraces with automated drip fertigation.",
      supportingDocuments: "https://agritech-docs.example/deeds/subak-bali-cert",
      status: "pending"
    });
    await ConsultantApplication.insertMany([
      {
        userId: drBudi._id,
        fullName: "Dr. Budi Santoso",
        email: drBudi.email,
        expertiseArea: "Soil Science & Drip Irrigation",
        education: "Dr. Ilmu Tanah & Agronomi, UGM Yogyakarta",
        experience: "11 years advising specialty horticulture & tropical paddy operations",
        description: "Specialist in tropical soil pH buffering, organic nitrogen mineralization, and precision drip irrigation scheduling across Indonesia.",
        documentUrl: "https://agritech-docs.example/certificates/ugm-agronomy-santoso",
        status: "approved",
        reviewedAt: daysAgo(12)
      },
      {
        userId: nadiaBuyer._id,
        fullName: "Nadia Kusuma",
        email: nadiaBuyer.email,
        expertiseArea: "Post-Harvest Cold Chain & Organic Standards",
        education: "M.Si. Agribisnis, IPB University",
        experience: "6 years managing regional produce QA and cold-chain distribution",
        description: "Helping Indonesian growers reduce post-harvest spoilage, package farm-direct produce, and plan retail supply contracts.",
        documentUrl: "https://agritech-docs.example/certificates/ipb-postharvest-kusuma",
        status: "pending"
      }
    ]);
    const firstFarmer = await User.findOne({ role: "farmer" }).lean();
    const requesterId = firstFarmer ? firstFarmer._id : nadiaBuyer._id;
    const requesterName = firstFarmer ? firstFarmer.name : nadiaBuyer.name;
    const requesterRole = firstFarmer ? "farmer" : "user";
    const completedConsult = await Consultation.create({
      requestCode: "CON-2026-1001",
      requesterId,
      requesterName,
      requesterRole,
      consultantId: drBudi._id,
      consultantName: "Dr. Budi Santoso",
      topic: "Correcting mild leaf-tip burn in Sleman avocado blocks",
      category: "Soil Health",
      cropOrFarmContext: "Alpukat Hass · Silty volcanic soil, moisture 28%",
      question: "Seeing minor marginal leaf scorch on west perimeter avocado trees in Sleman. Should we run a deep morning irrigation pass before adding organic compost tea?",
      requestedSchedule: daysAgo(2),
      scheduledAt: daysAgo(2),
      durationMinutes: 45,
      status: "completed",
      hasReport: true,
      rating: 5,
      review: "Clear irrigation timing plan and soil mineral balance advice helped immediately.",
      reviewedAt: daysAgo(1),
      completedAt: daysAgo(1),
      responses: [
        {
          responderId: drBudi._id,
          responderName: "Dr. Budi Santoso",
          responderRole: "user",
          responderIsConsultant: true,
          message: "Yes — run a 6–8 hour deep morning irrigation cycle first to restore root-zone moisture before applying foliar or root fertigation.",
          recommendations: "1) Verify emitter flow uniformity on west lines. 2) Apply agricultural lime at 1,2 Ton/ha if soil pH drops below 5,8. 3) Re-test moisture after 48 hours.",
          createdAt: daysAgo(1)
        }
      ]
    });
    await ConsultationMessage.create({
      consultationId: completedConsult._id,
      senderId: drBudi._id,
      senderName: "Dr. Budi Santoso",
      senderRole: "user",
      senderIsConsultant: true,
      message: "Yes — run a 6–8 hour deep morning irrigation cycle first to restore root-zone moisture before applying foliar or root fertigation.",
      recommendations: "1) Verify emitter flow uniformity on west lines. 2) Re-test root-zone moisture after 48 hours.",
      createdAt: daysAgo(1)
    });
    await ConsultationSchedule.create({
      consultationId: completedConsult._id,
      consultantId: drBudi._id,
      requesterId,
      consultantName: "Dr. Budi Santoso",
      requesterName,
      title: completedConsult.topic,
      category: completedConsult.category,
      startTime: daysAgo(2),
      endTime: new Date(daysAgo(2).getTime() + 45 * 60 * 1e3),
      timezone: "Asia/Jakarta",
      status: "completed"
    });
    await ConsultationReport.create({
      consultationId: completedConsult._id,
      consultantId: drBudi._id,
      consultantName: "Dr. Budi Santoso",
      requesterId,
      requesterName,
      issueTitle: completedConsult.topic,
      category: completedConsult.category,
      consultationSummary: "Evaluated marginal leaf scorch on perimeter avocado trees in Sleman during low root-zone moisture (28%).",
      identifiedProblem: "Root-zone moisture deficit and mild mineral concentration triggered by dry intervals.",
      analysis: "Silty volcanic blocks showed moisture at 28%, concentrating salts in the upper 45 cm feeder roots.",
      recommendations: "Execute a deep morning irrigation cycle, inspect west-line pressure regulators, and incorporate organic mulch.",
      suggestedTreatment: "Agricultural compost & dolomite top-dress at 1,2 Ton/ha.",
      followUpAdvice: "Re-sample soil moisture and pH 48 hours post-irrigation."
    });
    const pendingConsult = await Consultation.create({
      requestCode: "CON-2026-1002",
      requesterId: nadiaBuyer._id,
      requesterName: nadiaBuyer.name,
      requesterRole: "user",
      consultantId: drBudi._id,
      consultantName: "Dr. Budi Santoso",
      topic: "Pre-season soil pH & compost calibration for raised beds in Balikpapan",
      category: "Soil Health",
      cropOrFarmContext: "Kota Balikpapan, Kalimantan Timur · Loamy beds pH 5,4",
      question: "We tested raised beds at pH 5,4 before transplanting chili and tomatoes. How much dolomitic lime should we incorporate per hectare?",
      requestedSchedule: daysAhead(1),
      status: "pending"
    });
    await Notification.create({
      userId: drBudi._id,
      category: "Consultation",
      title: `New consultation request: ${pendingConsult.topic}`,
      message: `${nadiaBuyer.name} requested soil pH calibration advice.`,
      isRead: false
    });
  }
}
export {
  seedInitialData
};

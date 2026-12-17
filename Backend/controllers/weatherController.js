import { env } from "../config/env.js";
import { Farm } from "../models/Farm.js";
import { Notification } from "../models/Notification.js";
import { User } from "../models/User.js";
import { Weather } from "../models/Weather.js";
import {
  getTimezoneByProvinceCode,
  PROVINCE_CENTERS,
  resolveIndonesiaRegion
} from "../services/indonesiaRegions.js";
import { cleanNumber, cleanString, isValidObjectId } from "../utils/sanitize.js";
const CACHE_TTL_MS = 15 * 60 * 1e3;
function buildWeatherAdvisories(metrics) {
  const advisories = [];
  const rainWindow = metrics.rainfallMm + (metrics.forecastRainTotalMm || 0);
  if (metrics.rainfallMm >= 5 || rainWindow >= 15) {
    advisories.push({
      code: "RAIN_DRAINAGE",
      severity: "High",
      titleEn: "Heavy Rainfall & Drainage Check",
      titleId: "Peringatan Curah Hujan & Drainase Lahan",
      guidanceEn: "Ensure field drainage channels are clear to prevent root waterlogging and postpone foliar spraying before rain.",
      guidanceId: "Pastikan saluran drainase lahan lancar untuk mencegah genangan akar dan tunda penyemprotan daun menjelang hujan."
    });
  } else if (metrics.rainfallMm === 0 && metrics.humidityPct < 55) {
    advisories.push({
      code: "DRY_IRRIGATION",
      severity: "Medium",
      titleEn: "Supplemental Irrigation Window",
      titleId: "Jadwalkan Irigasi Tambahan",
      guidanceEn: "Dry air and zero active rainfall detected. Prioritize early-morning or late-afternoon drip/surface watering.",
      guidanceId: "Udara kering tanpa hujan aktif. Prioritaskan penyiraman pagi hari atau sore hari untuk menekan penguapan."
    });
  }
  if (metrics.humidityPct >= 80) {
    advisories.push({
      code: "HIGH_HUMIDITY_FUNGI",
      severity: "Medium",
      titleEn: "High Canopy Humidity — Fungal Watch",
      titleId: "Kelembapan Tinggi — Waspada Jamur Daun",
      guidanceEn: "Relative humidity exceeds 80%. Inspect lower leaves for blight or mildew and maintain healthy plant spacing.",
      guidanceId: "Kelembapan udara di atas 80%. Periksa daun bagian bawah terhadap bercak jamur dan jaga sirkulasi udara tajuk."
    });
  }
  if (metrics.windSpeedKmh >= 22) {
    advisories.push({
      code: "HIGH_WIND_SPRAY",
      severity: "Medium",
      titleEn: "Elevated Wind — Hold Foliar Spraying",
      titleId: "Angin Kencang — Tunda Penyemprotan",
      guidanceEn: "Wind speed is elevated. Delay fertilizer or pest spraying to prevent chemical drift and verify crop stakes.",
      guidanceId: "Kecepatan angin cukup tinggi. Tunda penyemprotan pupuk daun/pestisida agar tidak terbawa angin dan periksa ajir tanaman."
    });
  }
  if (metrics.temperatureC >= 33) {
    advisories.push({
      code: "HEAT_MULCH",
      severity: "High",
      titleEn: "High Daytime Heat Protection",
      titleId: "Suhu Tinggi — Lindungi Kelembapan Tanah",
      guidanceEn: "High ambient temperature increases evapotranspiration. Apply organic mulch around root zones and avoid midday transplanting.",
      guidanceId: "Suhu udara tinggi meningkatkan penguapan. Gunakan mulsa organik di sekitar perakaran dan hindari pindah tanam siang hari."
    });
  }
  if (advisories.length === 0) {
    advisories.push({
      code: "FAVORABLE_FIELD_WINDOW",
      severity: "Low",
      titleEn: "Favorable Field Operations Window",
      titleId: "Kondisi Cuaca Mendukung Aktivitas Lahan",
      guidanceEn: "Current live meteorological metrics fall within stable agronomic ranges for transplanting, weeding, and balanced fertilization.",
      guidanceId: "Parameter cuaca langsung berada pada rentang stabil untuk penanaman, penyiangan, maupun pemupukan berimbang."
    });
  }
  return advisories;
}
const WEATHER_ALERT_DEDUP_MS = 6 * 60 * 60 * 1e3;
async function emitSevereFarmWeatherAlertsIfNeeded(params) {
  const highAdvisories = params.advisories.filter((a) => a.severity === "High");
  if (highAdvisories.length === 0) return;
  const owner = await User.findById(params.farmOwnerId).select("preferences.weatherAlerts").lean();
  if (!owner || owner.preferences?.weatherAlerts === false) return;
  const cutoff = new Date(Date.now() - WEATHER_ALERT_DEDUP_MS);
  for (const advisory of highAdvisories) {
    const title = `${params.farmName}: ${advisory.titleEn}`.slice(0, 160);
    const recentExists = await Notification.findOne({
      userId: params.farmOwnerId,
      category: "Monitoring",
      title,
      createdAt: { $gte: cutoff }
    }).select("_id").lean();
    if (!recentExists) {
      await Notification.create({
        userId: params.farmOwnerId,
        category: "Monitoring",
        title,
        message: `${advisory.guidanceEn} (${params.targetLabel})`.slice(0, 500)
      });
    }
  }
}
function formatHourlyTimeLabel(dtUnix, ianaTz, tzCode) {
  const date = new Date(dtUnix * 1e3);
  const clock = date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: ianaTz
  });
  return `${clock} ${tzCode}`;
}
function isValidIndonesiaCoord(lat, lon) {
  if (typeof lat !== "number" || typeof lon !== "number") return false;
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return false;
  return lat >= -11.5 && lat <= 6.5 && lon >= 94.5 && lon <= 141.5;
}
function stripRegionPrefixes(name) {
  return name.replace(/\b(Ds\.\/Kel\.|Kel\.|Ds\.|Kec\.|Kabupaten|Kota)\s+/gi, "").replace(/\s+/g, " ").trim();
}
async function geocodeIndonesiaLocation(params) {
  const queries = [];
  const district = params.districtName?.trim() || "";
  const regency = params.regencyName ? stripRegionPrefixes(params.regencyName) : "";
  const province = params.provinceName?.trim() || "";
  if (district && regency && province) {
    queries.push(`${district}, ${regency}, ${province}, Indonesia`);
  }
  if (regency && province) {
    queries.push(`${regency}, ${province}, Indonesia`);
  }
  if (province) {
    queries.push(`${province}, Indonesia`);
  }
  if (params.fallbackText && queries.length === 0) {
    queries.push(`${stripRegionPrefixes(params.fallbackText)}, Indonesia`);
  }
  if (env.openWeatherApiKey) {
    for (const q of queries) {
      try {
        const owmGeoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(q)}&limit=1&appid=${encodeURIComponent(env.openWeatherApiKey)}`;
        const resp = await fetch(owmGeoUrl);
        if (resp.ok) {
          const items = await resp.json();
          const hit = items.find((item) => isValidIndonesiaCoord(item.lat, item.lon)) || items[0];
          if (hit && Number.isFinite(hit.lat) && Number.isFinite(hit.lon)) {
            return { lat: hit.lat, lon: hit.lon, resolvedBy: "openweathermap-geocoding" };
          }
        }
      } catch {
      }
    }
  }
  for (const q of queries.slice(0, 2)) {
    try {
      const nominatimUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&countrycodes=id&format=json&limit=1`;
      const resp = await fetch(nominatimUrl, {
        headers: {
          "User-Agent": "AgriTech-Indonesia-Platform/1.0",
          Accept: "application/json"
        }
      });
      if (resp.ok) {
        const items = await resp.json();
        if (items[0]) {
          const lat = Number(items[0].lat);
          const lon = Number(items[0].lon);
          if (isValidIndonesiaCoord(lat, lon)) {
            return { lat, lon, resolvedBy: "nominatim-geocoding" };
          }
        }
      }
    } catch {
    }
  }
  if (params.provinceCode && PROVINCE_CENTERS[params.provinceCode]) {
    const center = PROVINCE_CENTERS[params.provinceCode];
    return { lat: center.lat, lon: center.lon, resolvedBy: "province-center" };
  }
  return null;
}
async function listRegions(req, res) {
  const [records, farms] = await Promise.all([
    Weather.find({ source: "live-api", isSampleData: false }).sort({ region: 1 }).lean(),
    req.user && (req.user.role === "farmer" || req.user.role === "admin") ? Farm.find(req.user.role === "admin" ? {} : { ownerId: req.user.id }).select("name location areaHectares").sort({ createdAt: -1 }).lean() : Promise.resolve([])
  ]);
  res.json({
    regions: records.map((r) => r.region),
    weatherList: records,
    farms: farms.map((f) => ({
      _id: f._id.toString(),
      name: f.name,
      location: f.location,
      hasValidCoordinates: isValidIndonesiaCoord(
        f.location?.coordinates?.latitude,
        f.location?.coordinates?.longitude
      )
    })),
    serviceConfigured: Boolean(env.openWeatherApiKey)
  });
}
async function getWeatherByRegion(req, res) {
  const farmId = cleanString(req.query.farmId, 40);
  const provinceCode = cleanString(req.query.provinceCode, 10);
  const regencyCode = cleanString(req.query.regencyCode, 15);
  const districtCode = cleanString(req.query.districtCode, 20);
  const rawRegion = cleanString(req.query.region, 140);
  const refresh = req.query.refresh === "true";
  const queryLat = req.query.lat !== void 0 ? cleanNumber(req.query.lat, -90, 90) : null;
  const queryLon = req.query.lon !== void 0 ? cleanNumber(req.query.lon, -180, 180) : null;
  let resolvedRegion = null;
  let targetLabel = rawRegion || req.user?.region || "Kota Bandung, Jawa Barat";
  let locationKey = "";
  let lat = isValidIndonesiaCoord(queryLat, queryLon) ? queryLat : null;
  let lon = isValidIndonesiaCoord(queryLat, queryLon) ? queryLon : null;
  let farmName = "";
  let farmOwnerId = "";
  if (farmId) {
    if (!isValidObjectId(farmId)) {
      res.status(400).json({ message: "Invalid farmId parameter." });
      return;
    }
    const farm = await Farm.findById(farmId).lean();
    if (!farm) {
      res.status(404).json({ message: "Farm plot not found." });
      return;
    }
    if (req.user.role !== "admin" && farm.ownerId.toString() !== req.user.id) {
      res.status(403).json({ message: "You do not have access to this farm plot weather." });
      return;
    }
    farmName = farm.name;
    farmOwnerId = farm.ownerId.toString();
    const loc = farm.location;
    if (loc?.provinceCode) {
      resolvedRegion = await resolveIndonesiaRegion({
        provinceCode: loc.provinceCode,
        regencyCode: loc.regencyCode,
        districtCode: loc.districtCode,
        villageCode: loc.villageCode
      });
    }
    targetLabel = resolvedRegion?.displayLabel || loc?.region || farm.name;
    locationKey = `farm:${farm._id.toString()}`;
    if (isValidIndonesiaCoord(loc?.coordinates?.latitude, loc?.coordinates?.longitude)) {
      lat = loc.coordinates.latitude;
      lon = loc.coordinates.longitude;
    } else if (!resolvedRegion && !loc?.region) {
      res.json({
        weather: null,
        farmName,
        missingCoordinates: true,
        serviceConfigured: Boolean(env.openWeatherApiKey),
        errorCode: "FARM_COORDINATES_MISSING",
        notice: "This farm plot does not have valid Indonesian coordinates or region hierarchy yet. Please select a location manually."
      });
      return;
    }
  } else if (provinceCode || regencyCode || districtCode) {
    resolvedRegion = await resolveIndonesiaRegion({
      provinceCode,
      regencyCode,
      districtCode
    });
    if (!resolvedRegion) {
      res.status(404).json({ message: "Selected Indonesian location was not found." });
      return;
    }
    targetLabel = resolvedRegion.displayLabel;
    locationKey = resolvedRegion.districtCode ? `district:${resolvedRegion.districtCode}` : resolvedRegion.regencyCode ? `regency:${resolvedRegion.regencyCode}` : `province:${resolvedRegion.provinceCode}`;
  } else {
    locationKey = `region:${targetLabel.toLowerCase()}`;
  }
  const timezoneInfo = resolvedRegion ? resolvedRegion.timezone : getTimezoneByProvinceCode("", targetLabel);
  const cachedRecord = await Weather.findOne({
    locationKey,
    source: "live-api",
    isSampleData: false
  }).lean();
  const hasHourly = Array.isArray(cachedRecord?.hourlyForecast) && cachedRecord.hourlyForecast.length > 0;
  const isFreshLiveCache = cachedRecord && !refresh && hasHourly && Date.now() - new Date(cachedRecord.recordedAt).getTime() < CACHE_TTL_MS;
  if (isFreshLiveCache) {
    const forecastRainTotalMm = (cachedRecord.forecast || []).slice(0, 2).reduce((sum, d) => sum + (d.rainfallMm || 0), 0);
    const agriculturalAdvisories = buildWeatherAdvisories({
      temperatureC: cachedRecord.temperatureC,
      humidityPct: cachedRecord.humidityPct,
      windSpeedKmh: cachedRecord.windSpeedKmh,
      rainfallMm: cachedRecord.rainfallMm,
      forecastRainTotalMm
    });
    if (farmOwnerId && farmName) {
      await emitSevereFarmWeatherAlertsIfNeeded({
        farmOwnerId,
        farmName,
        targetLabel,
        advisories: agriculturalAdvisories
      });
    }
    res.json({
      weather: cachedRecord,
      agriculturalAdvisories,
      resolvedLocation: resolvedRegion,
      farmName: farmName || void 0,
      timezone: timezoneInfo,
      serviceConfigured: Boolean(env.openWeatherApiKey),
      cached: true,
      notice: "Cached OpenWeatherMap regional forecast (updated within 15 minutes)."
    });
    return;
  }
  if (!env.openWeatherApiKey) {
    res.json({
      weather: null,
      resolvedLocation: resolvedRegion,
      farmName: farmName || void 0,
      timezone: timezoneInfo,
      serviceConfigured: false,
      apiUnavailable: true,
      errorCode: "WEATHER_API_NOT_CONFIGURED",
      notice: "OpenWeatherMap API key (OPENWEATHER_API_KEY) is not configured on the server. Live weather data is currently unavailable."
    });
    return;
  }
  if (lat === null || lon === null) {
    const geocoded = await geocodeIndonesiaLocation({
      districtName: resolvedRegion?.districtName,
      regencyName: resolvedRegion?.regencyName,
      provinceName: resolvedRegion?.provinceName,
      provinceCode: resolvedRegion?.provinceCode,
      fallbackText: targetLabel
    });
    if (!geocoded) {
      res.json({
        weather: cachedRecord || null,
        resolvedLocation: resolvedRegion,
        farmName: farmName || void 0,
        timezone: timezoneInfo,
        serviceConfigured: true,
        apiUnavailable: true,
        errorCode: "GEOCODING_FAILED",
        notice: "Unable to determine geographic coordinates for the selected Indonesian location."
      });
      return;
    }
    lat = geocoded.lat;
    lon = geocoded.lon;
  }
  try {
    const currentUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${encodeURIComponent(env.openWeatherApiKey)}`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${encodeURIComponent(env.openWeatherApiKey)}`;
    const [currentResp, forecastResp] = await Promise.all([fetch(currentUrl), fetch(forecastUrl)]);
    if (!currentResp.ok || !forecastResp.ok) {
      const errStatus = !currentResp.ok ? currentResp.status : forecastResp.status;
      res.json({
        weather: cachedRecord || null,
        resolvedLocation: resolvedRegion,
        farmName: farmName || void 0,
        timezone: timezoneInfo,
        serviceConfigured: true,
        apiUnavailable: true,
        errorCode: "OPENWEATHER_UPSTREAM_ERROR",
        notice: `OpenWeatherMap API returned status ${errStatus}. Live weather data is temporarily unavailable.`
      });
      return;
    }
    const currentJson = await currentResp.json();
    const forecastJson = await forecastResp.json();
    const hourlyForecast = (forecastJson.list || []).slice(0, 8).map((slot) => ({
      timeLabel: formatHourlyTimeLabel(slot.dt, timezoneInfo.iana, timezoneInfo.code),
      dtISO: new Date(slot.dt * 1e3).toISOString(),
      condition: slot.weather?.[0]?.description || slot.weather?.[0]?.main || "Clear",
      tempC: Math.round(slot.main.temp * 10) / 10,
      humidityPct: slot.main.humidity,
      windSpeedKmh: Math.round((slot.wind?.speed || 0) * 3.6),
      rainfallMm: Math.round((slot.rain?.["3h"] ?? 0) * 10) / 10
    }));
    const dailyMap = /* @__PURE__ */ new Map();
    for (const slot of forecastJson.list || []) {
      const dateISO = slot.dt_txt.slice(0, 10);
      const existing = dailyMap.get(dateISO);
      const rainMm = slot.rain?.["3h"] ?? 0;
      if (!existing) {
        dailyMap.set(dateISO, {
          dateISO,
          tempHighC: Math.round(slot.main.temp_max * 10) / 10,
          tempLowC: Math.round(slot.main.temp_min * 10) / 10,
          humidityPct: slot.main.humidity,
          rainfallMm: Math.round(rainMm * 10) / 10,
          condition: slot.weather?.[0]?.main || "Clear"
        });
      } else {
        existing.tempHighC = Math.max(
          existing.tempHighC,
          Math.round(slot.main.temp_max * 10) / 10
        );
        existing.tempLowC = Math.min(
          existing.tempLowC,
          Math.round(slot.main.temp_min * 10) / 10
        );
        existing.rainfallMm = Math.round((existing.rainfallMm + rainMm) * 10) / 10;
      }
    }
    const forecast = Array.from(dailyMap.values()).slice(0, 5).map((d) => ({
      ...d,
      dayLabel: (/* @__PURE__ */ new Date(`${d.dateISO}T12:00:00Z`)).toLocaleDateString("id-ID", {
        weekday: "short"
      })
    }));
    const cloudPct = currentJson.clouds?.all ?? 40;
    const estimatedUv = Math.max(1, Math.round(11 * (100 - cloudPct * 0.65) / 100));
    const currentTemp = Math.round(currentJson.main.temp * 10) / 10;
    const currentHumidity = currentJson.main.humidity;
    const currentWind = Math.round((currentJson.wind?.speed || 0) * 3.6);
    const currentRain = currentJson.rain?.["1h"] ?? currentJson.rain?.["3h"] ?? 0;
    await Weather.collection.dropIndex("region_1").catch(() => {
    });
    const updated = await Weather.findOneAndUpdate(
      { locationKey },
      {
        $set: {
          locationKey,
          region: targetLabel,
          provinceCode: resolvedRegion?.provinceCode || "",
          provinceName: resolvedRegion?.provinceName || "",
          regencyCode: resolvedRegion?.regencyCode || "",
          regencyName: resolvedRegion?.regencyName || "",
          districtCode: resolvedRegion?.districtCode || "",
          districtName: resolvedRegion?.districtName || "",
          latitude: lat,
          longitude: lon,
          timezoneCode: timezoneInfo.code,
          temperatureC: currentTemp,
          humidityPct: currentHumidity,
          condition: currentJson.weather?.[0]?.description || currentJson.weather?.[0]?.main || "Clear",
          windSpeedKmh: currentWind,
          rainfallMm: currentRain,
          uvIndex: estimatedUv,
          source: "live-api",
          isSampleData: false,
          forecast,
          hourlyForecast,
          recordedAt: /* @__PURE__ */ new Date()
        }
      },
      { new: true, upsert: true }
    ).lean();
    const forecastRainTotalMm = forecast.slice(0, 2).reduce((sum, d) => sum + (d.rainfallMm || 0), 0);
    const agriculturalAdvisories = buildWeatherAdvisories({
      temperatureC: currentTemp,
      humidityPct: currentHumidity,
      windSpeedKmh: currentWind,
      rainfallMm: currentRain,
      forecastRainTotalMm
    });
    if (farmOwnerId && farmName) {
      await emitSevereFarmWeatherAlertsIfNeeded({
        farmOwnerId,
        farmName,
        targetLabel,
        advisories: agriculturalAdvisories
      });
    }
    res.json({
      weather: updated,
      agriculturalAdvisories,
      resolvedLocation: resolvedRegion,
      farmName: farmName || void 0,
      timezone: timezoneInfo,
      serviceConfigured: true,
      cached: false,
      notice: "Live OpenWeatherMap telemetry synchronized."
    });
  } catch (err) {
    res.json({
      weather: cachedRecord || null,
      resolvedLocation: resolvedRegion,
      farmName: farmName || void 0,
      timezone: timezoneInfo,
      serviceConfigured: true,
      apiUnavailable: true,
      errorCode: "OPENWEATHER_NETWORK_ERROR",
      notice: err instanceof Error ? `Unable to reach OpenWeatherMap API: ${err.message}` : "Unable to reach OpenWeatherMap API."
    });
  }
}
export {
  getWeatherByRegion,
  listRegions
};

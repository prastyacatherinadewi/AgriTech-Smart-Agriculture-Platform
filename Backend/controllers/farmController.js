import { formatIndonesiaRegionLabel } from "../models/commonAddress.js";
import { Crop } from "../models/Crop.js";
import { CropMonitoring } from "../models/CropMonitoring.js";
import { Farm } from "../models/Farm.js";
import { Recommendation } from "../models/Recommendation.js";
import { SoilMonitoring } from "../models/SoilMonitoring.js";
import { PROVINCE_CENTERS, resolveIndonesiaRegion } from "../services/indonesiaRegions.js";
import { cleanNumber, cleanString } from "../utils/sanitize.js";
const VALID_SOIL_TYPES = ["Loamy", "Clay", "Sandy", "Silty", "Peaty", "Chalky"];
const VALID_IRRIGATION = ["Drip", "Sprinkler", "Surface", "Rainfed"];
async function listFarms(req, res) {
  const filter = req.user.role === "admin" ? {} : { ownerId: req.user.id };
  const farms = await Farm.find(filter).populate("ownerId", "name email username organization").sort({ createdAt: -1 }).lean();
  res.json({ farms });
}
async function getFarm(req, res) {
  const { id } = req.params;
  const farm = await Farm.findById(id).populate("ownerId", "name email username organization").lean();
  if (!farm) {
    res.status(404).json({ message: "Farm not found." });
    return;
  }
  const [crops, soilLogs] = await Promise.all([
    Crop.find({ farmId: id }).sort({ createdAt: -1 }).lean(),
    SoilMonitoring.find({ farmId: id }).sort({ monitoringDate: -1 }).limit(5).lean()
  ]);
  res.json({ farm, crops, soilLogs });
}
async function createFarm(req, res) {
  const name = cleanString(req.body.name, 120);
  const rawLoc = req.body.regionLocation && typeof req.body.regionLocation === "object" ? req.body.regionLocation : req.body.location && typeof req.body.location === "object" ? req.body.location : {};
  const provinceCode = cleanString(rawLoc.provinceCode || req.body.provinceCode, 10);
  const regencyCode = cleanString(rawLoc.regencyCode || req.body.regencyCode, 15);
  const districtCode = cleanString(rawLoc.districtCode || req.body.districtCode, 20);
  const villageCode = cleanString(rawLoc.villageCode || req.body.villageCode, 25);
  const postalCode = cleanString(rawLoc.postalCode || req.body.postalCode, 10);
  const resolved = provinceCode ? await resolveIndonesiaRegion({ provinceCode, regencyCode, districtCode, villageCode }) : null;
  const region = (resolved ? formatIndonesiaRegionLabel(resolved) || resolved.displayLabel : "") || cleanString(req.body.region || req.body.location?.region, 160);
  const address = cleanString(req.body.address || req.body.location?.address, 250);
  const areaHectares = cleanNumber(req.body.areaHectares, 0.1, 1e5);
  const soilType = cleanString(req.body.soilType, 30);
  const irrigationMethod = cleanString(req.body.irrigationMethod, 30) || "Drip";
  const notes = cleanString(req.body.notes, 500);
  const defaultCenter = resolved?.provinceCode ? PROVINCE_CENTERS[resolved.provinceCode] || { lat: -6.9175, lon: 107.6191 } : { lat: -6.9175, lon: 107.6191 };
  const latitude = cleanNumber(
    req.body.latitude ?? req.body.location?.coordinates?.latitude ?? defaultCenter.lat,
    -90,
    90
  );
  const longitude = cleanNumber(
    req.body.longitude ?? req.body.location?.coordinates?.longitude ?? defaultCenter.lon,
    -180,
    180
  );
  if (!name || name.length < 2) {
    res.status(400).json({ message: "Farm name must be at least 2 characters." });
    return;
  }
  if (!region || !address) {
    res.status(400).json({ message: "Indonesian region and street address are required." });
    return;
  }
  if (areaHectares === null) {
    res.status(400).json({ message: "Valid farm area in hectares (0.1 - 100,000) is required." });
    return;
  }
  if (!VALID_SOIL_TYPES.includes(soilType)) {
    res.status(400).json({ message: "Please select a valid soil type." });
    return;
  }
  if (!VALID_IRRIGATION.includes(irrigationMethod)) {
    res.status(400).json({ message: "Please select a valid irrigation method." });
    return;
  }
  const typedIrrigation = irrigationMethod;
  const farm = await Farm.create({
    ownerId: req.user.id,
    name,
    location: {
      country: "Indonesia",
      region,
      provinceCode: resolved?.provinceCode || "",
      provinceName: resolved?.provinceName || "",
      regencyCode: resolved?.regencyCode || "",
      regencyName: resolved?.regencyName || "",
      districtCode: resolved?.districtCode || "",
      districtName: resolved?.districtName || "",
      villageCode: resolved?.villageCode || "",
      villageName: resolved?.villageName || "",
      postalCode,
      address,
      coordinates: {
        latitude: latitude ?? defaultCenter.lat,
        longitude: longitude ?? defaultCenter.lon
      }
    },
    areaHectares,
    soilType,
    irrigationMethod: typedIrrigation,
    notes
  });
  res.status(201).json({ farm });
}
async function updateFarm(req, res) {
  const { id } = req.params;
  const updateSet = { "location.country": "Indonesia" };
  const name = cleanString(req.body.name, 120);
  if (name) updateSet.name = name;
  const rawLoc = req.body.regionLocation && typeof req.body.regionLocation === "object" ? req.body.regionLocation : req.body.location && typeof req.body.location === "object" ? req.body.location : {};
  const provinceCode = cleanString(rawLoc.provinceCode || req.body.provinceCode, 10);
  if (provinceCode) {
    const resolved = await resolveIndonesiaRegion({
      provinceCode,
      regencyCode: cleanString(rawLoc.regencyCode || req.body.regencyCode, 15),
      districtCode: cleanString(rawLoc.districtCode || req.body.districtCode, 20),
      villageCode: cleanString(rawLoc.villageCode || req.body.villageCode, 25)
    });
    if (!resolved) {
      res.status(400).json({ message: "Invalid Indonesian administrative region." });
      return;
    }
    updateSet["location.provinceCode"] = resolved.provinceCode;
    updateSet["location.provinceName"] = resolved.provinceName;
    updateSet["location.regencyCode"] = resolved.regencyCode;
    updateSet["location.regencyName"] = resolved.regencyName;
    updateSet["location.districtCode"] = resolved.districtCode;
    updateSet["location.districtName"] = resolved.districtName;
    updateSet["location.villageCode"] = resolved.villageCode;
    updateSet["location.villageName"] = resolved.villageName;
    updateSet["location.region"] = formatIndonesiaRegionLabel(resolved) || resolved.displayLabel;
    if (rawLoc.postalCode !== void 0 || req.body.postalCode !== void 0) {
      updateSet["location.postalCode"] = cleanString(
        rawLoc.postalCode ?? req.body.postalCode,
        10
      );
    }
    const center = PROVINCE_CENTERS[resolved.provinceCode];
    if (center && req.body.latitude === void 0 && req.body.longitude === void 0) {
      updateSet["location.coordinates.latitude"] = center.lat;
      updateSet["location.coordinates.longitude"] = center.lon;
    }
  } else {
    const region = cleanString(req.body.region || req.body.location?.region, 160);
    if (region) updateSet["location.region"] = region;
  }
  const address = cleanString(req.body.address || req.body.location?.address, 250);
  if (address) updateSet["location.address"] = address;
  if (req.body.latitude !== void 0 && req.body.longitude !== void 0) {
    const lat = cleanNumber(req.body.latitude, -90, 90);
    const lon = cleanNumber(req.body.longitude, -180, 180);
    if (lat !== null && lon !== null) {
      updateSet["location.coordinates.latitude"] = lat;
      updateSet["location.coordinates.longitude"] = lon;
    }
  }
  if (req.body.areaHectares !== void 0) {
    const area = cleanNumber(req.body.areaHectares, 0.1, 1e5);
    if (area === null) {
      res.status(400).json({ message: "Invalid farm area in hectares." });
      return;
    }
    updateSet.areaHectares = area;
  }
  if (req.body.soilType !== void 0) {
    const soilType = cleanString(req.body.soilType, 30);
    if (!VALID_SOIL_TYPES.includes(soilType)) {
      res.status(400).json({ message: "Invalid soil type." });
      return;
    }
    updateSet.soilType = soilType;
  }
  if (req.body.irrigationMethod !== void 0) {
    const method = cleanString(req.body.irrigationMethod, 30);
    if (!VALID_IRRIGATION.includes(method)) {
      res.status(400).json({ message: "Invalid irrigation method." });
      return;
    }
    updateSet.irrigationMethod = method;
  }
  if (req.body.notes !== void 0) {
    updateSet.notes = cleanString(req.body.notes, 500);
  }
  const updated = await Farm.findByIdAndUpdate(
    id,
    { $set: updateSet },
    { new: true, runValidators: true }
  ).populate("ownerId", "name email username organization").lean();
  res.json({ farm: updated });
}
async function deleteFarm(req, res) {
  const { id } = req.params;
  await Promise.all([
    Crop.deleteMany({ farmId: id }),
    CropMonitoring.deleteMany({ farmId: id }),
    SoilMonitoring.deleteMany({ farmId: id }),
    Recommendation.deleteMany({ farmId: id }),
    Farm.deleteOne({ _id: id })
  ]);
  res.json({ message: "Farm and associated plot records deleted." });
}
export {
  createFarm,
  deleteFarm,
  getFarm,
  listFarms,
  updateFarm
};

import { Crop } from "../models/Crop.js";
import { CropMonitoring } from "../models/CropMonitoring.js";
import { Farm } from "../models/Farm.js";
import { Notification } from "../models/Notification.js";
import { Recommendation } from "../models/Recommendation.js";
import { SoilMonitoring } from "../models/SoilMonitoring.js";
async function generateRuleBasedRecommendations(ownerId) {
  const [farms, crops, latestSoils, latestCropLogs] = await Promise.all([
    Farm.find({ ownerId }).lean(),
    Crop.find({ ownerId, growthStatus: { $ne: "Harvested" } }).lean(),
    SoilMonitoring.find({ ownerId }).sort({ monitoringDate: -1 }).limit(20).lean(),
    CropMonitoring.find({ ownerId }).sort({ monitoringDate: -1 }).limit(20).lean()
  ]);
  const candidates = [];
  const farmMap = new Map(farms.map((f) => [f._id.toString(), f]));
  const latestSoilByFarm = /* @__PURE__ */ new Map();
  for (const log of latestSoils) {
    const key = log.farmId.toString();
    if (!latestSoilByFarm.has(key)) {
      latestSoilByFarm.set(key, log);
    }
  }
  const latestCropLogByCrop = /* @__PURE__ */ new Map();
  for (const log of latestCropLogs) {
    const key = log.cropId.toString();
    if (!latestCropLogByCrop.has(key)) {
      latestCropLogByCrop.set(key, log);
    }
  }
  for (const [farmIdStr, soil] of latestSoilByFarm.entries()) {
    const farm = farmMap.get(farmIdStr);
    const farmLabel = farm?.name || "Farm Plot";
    if (soil.soilMoisture < 32) {
      candidates.push({
        farmId: soil.farmId,
        category: "Watering",
        priority: "High",
        title: `Increase irrigation frequency on ${farmLabel}`,
        guidance: `Recorded soil moisture is ${soil.soilMoisture}%, below the general 35% threshold. Schedule an early morning irrigation cycle and inspect drip line pressure.`,
        triggerRule: `Rule: Soil moisture < 32% (${soil.soilMoisture}% recorded)`
      });
    } else if (soil.soilMoisture > 78) {
      candidates.push({
        farmId: soil.farmId,
        category: "Watering",
        priority: "Medium",
        title: `Pause irrigation and verify drainage on ${farmLabel}`,
        guidance: `Soil moisture reached ${soil.soilMoisture}%. Delay scheduled watering for 24–48 hours and check bed drainage to prevent root hypoxia.`,
        triggerRule: `Rule: Soil moisture > 78% (${soil.soilMoisture}% recorded)`
      });
    }
    if (soil.soilPh < 5.8) {
      candidates.push({
        farmId: soil.farmId,
        category: "Soil Improvement",
        priority: "High",
        title: `Buffer acidic soil pH on ${farmLabel}`,
        guidance: `Soil pH measured ${soil.soilPh}. General rule-based practice suggests applying agricultural lime gradually prior to the next feeding cycle.`,
        triggerRule: `Rule: Soil pH < 5.8 (${soil.soilPh} measured)`
      });
    } else if (soil.soilPh > 7.6) {
      candidates.push({
        farmId: soil.farmId,
        category: "Soil Improvement",
        priority: "Medium",
        title: `Reduce alkaline soil pH on ${farmLabel}`,
        guidance: `Soil pH measured ${soil.soilPh}. Incorporate elemental sulfur or acidifying organic compost to support micronutrient uptake.`,
        triggerRule: `Rule: Soil pH > 7.6 (${soil.soilPh} measured)`
      });
    }
    if (soil.fertilityCondition === "Low" || soil.fertilityCondition === "Depleted" || soil.nitrogenPpm < 30) {
      candidates.push({
        farmId: soil.farmId,
        category: "Fertilizer",
        priority: "High",
        title: `Replenish nitrogen and organic matter on ${farmLabel}`,
        guidance: `Fertility status is ${soil.fertilityCondition} with Nitrogen at ${soil.nitrogenPpm} ppm. Apply balanced composted manure or slow-release NPK top-dressing.`,
        triggerRule: `Rule: Fertility ${soil.fertilityCondition} / Nitrogen ${soil.nitrogenPpm} ppm`
      });
    }
  }
  for (const crop of crops) {
    const farm = farmMap.get(crop.farmId.toString());
    const cropLog = latestCropLogByCrop.get(crop._id.toString());
    if (cropLog && (cropLog.healthCondition === "Attention" || cropLog.healthCondition === "Critical")) {
      candidates.push({
        farmId: crop.farmId,
        cropId: crop._id,
        category: "Crop Maintenance",
        priority: cropLog.healthCondition === "Critical" ? "High" : "Medium",
        title: `Inspect ${crop.name} (${crop.variety}) for stress`,
        guidance: `Latest monitoring status is ${cropLog.healthCondition} with pest pressure rated ${cropLog.pestPressure}. Conduct a targeted canopy inspection and remove affected foliage.`,
        triggerRule: `Rule: Crop health ${cropLog.healthCondition} & pest pressure ${cropLog.pestPressure}`
      });
    }
    if (crop.growthStatus === "Flowering") {
      candidates.push({
        farmId: crop.farmId,
        cropId: crop._id,
        category: "Fertilizer",
        priority: "Medium",
        title: `Support flowering stage on ${crop.name} (${farm?.name || "Plot"})`,
        guidance: `${crop.name} is in the Flowering phase. Maintain steady root-zone moisture without overhead wetting and consider a potassium-phosphorus boost.`,
        triggerRule: `Rule: Growth stage equals Flowering`
      });
    }
  }
  if (candidates.length === 0 && farms.length > 0) {
    candidates.push({
      farmId: farms[0]._id,
      category: "Crop Maintenance",
      priority: "Low",
      title: `Maintain routine scouting schedule on ${farms[0].name}`,
      guidance: `Current soil and crop telemetry fall within standard rule-based bounds. Continue weekly moisture checks and canopy walks.`,
      triggerRule: `Rule: Baseline routine inspection cadence`
    });
  }
  let createdCount = 0;
  for (const candidate of candidates) {
    const existing = await Recommendation.findOne({
      ownerId,
      title: candidate.title,
      isAcknowledged: false
    }).lean();
    if (!existing) {
      await Recommendation.create({
        ownerId,
        ...candidate,
        generatedAt: /* @__PURE__ */ new Date()
      });
      await Notification.create({
        userId: ownerId,
        category: "Recommendation",
        title: candidate.title,
        message: `${candidate.category} (${candidate.priority} priority): ${candidate.triggerRule}`
      });
      createdCount += 1;
    }
  }
  return createdCount;
}
export {
  generateRuleBasedRecommendations
};

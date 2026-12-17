import { Crop } from "../models/Crop.js";
import { CropMonitoring } from "../models/CropMonitoring.js";
import { Farm } from "../models/Farm.js";
import { SoilMonitoring } from "../models/SoilMonitoring.js";
import { generateRuleBasedRecommendations } from "../utils/recommendationEngine.js";
import { cleanNumber, cleanString, isValidObjectId } from "../utils/sanitize.js";
async function listCropMonitoring(req, res) {
  const filter = req.user.role === "admin" ? {} : { ownerId: req.user.id };
  const cropId = cleanString(req.query.cropId, 40);
  if (cropId && isValidObjectId(cropId)) {
    filter.cropId = cropId;
  }
  const logs = await CropMonitoring.find(filter).populate("cropId", "name variety").populate("farmId", "name location.region").sort({ monitoringDate: -1 }).lean();
  res.json({ logs });
}
async function createCropMonitoring(req, res) {
  const cropId = cleanString(req.body.cropId, 40);
  const growthStatus = cleanString(req.body.growthStatus, 30);
  const healthCondition = cleanString(req.body.healthCondition, 30);
  const pestPressure = cleanString(req.body.pestPressure, 30) || "None";
  const leafColorIndex = cleanNumber(req.body.leafColorIndex ?? 80, 1, 100);
  const observations = cleanString(req.body.observations, 600);
  const notes = cleanString(req.body.notes, 600);
  const recommendations = cleanString(req.body.recommendations, 600);
  const monitoringDate = req.body.monitoringDate ? new Date(String(req.body.monitoringDate)) : /* @__PURE__ */ new Date();
  if (!isValidObjectId(cropId)) {
    res.status(400).json({ message: "Please select a valid crop." });
    return;
  }
  const crop = await Crop.findById(cropId);
  if (!crop) {
    res.status(404).json({ message: "Crop not found." });
    return;
  }
  if (req.user.role !== "admin" && crop.ownerId.toString() !== req.user.id) {
    res.status(403).json({ message: "Access denied to log monitoring for another farmer crop." });
    return;
  }
  if (!["Seedling", "Vegetative", "Flowering", "Maturing", "Harvested"].includes(growthStatus)) {
    res.status(400).json({ message: "Invalid crop growth status." });
    return;
  }
  if (!["Healthy", "Attention", "Critical"].includes(healthCondition)) {
    res.status(400).json({ message: "Invalid plant health condition." });
    return;
  }
  if (!["None", "Low", "Moderate", "High"].includes(pestPressure)) {
    res.status(400).json({ message: "Invalid pest pressure rating." });
    return;
  }
  if (!observations) {
    res.status(400).json({ message: "Growth observations are required." });
    return;
  }
  if (Number.isNaN(monitoringDate.getTime())) {
    res.status(400).json({ message: "Invalid monitoring date." });
    return;
  }
  const typedGrowthStatus = growthStatus;
  const typedHealthCondition = healthCondition;
  const typedPestPressure = pestPressure;
  const log = await CropMonitoring.create({
    ownerId: crop.ownerId,
    farmId: crop.farmId,
    cropId: crop._id,
    growthStatus: typedGrowthStatus,
    healthCondition: typedHealthCondition,
    leafColorIndex: leafColorIndex ?? 80,
    pestPressure: typedPestPressure,
    observations,
    notes,
    recommendations,
    monitoringDate
  });
  await Crop.updateOne(
    { _id: crop._id },
    {
      $set: {
        growthStatus: typedGrowthStatus,
        latestHealthState: typedHealthCondition
      }
    }
  );
  await generateRuleBasedRecommendations(crop.ownerId);
  const populated = await CropMonitoring.findById(log._id).populate("cropId", "name variety").populate("farmId", "name location.region").lean();
  res.status(201).json({ log: populated });
}
async function deleteCropMonitoring(req, res) {
  const { id } = req.params;
  await CropMonitoring.deleteOne({ _id: id });
  res.json({ message: "Crop monitoring log deleted." });
}
async function listSoilMonitoring(req, res) {
  const filter = req.user.role === "admin" ? {} : { ownerId: req.user.id };
  const farmId = cleanString(req.query.farmId, 40);
  if (farmId && isValidObjectId(farmId)) {
    filter.farmId = farmId;
  }
  const logs = await SoilMonitoring.find(filter).populate("farmId", "name location.region soilType").sort({ monitoringDate: -1 }).lean();
  res.json({ logs });
}
async function createSoilMonitoring(req, res) {
  const farmId = cleanString(req.body.farmId, 40);
  const soilPh = cleanNumber(req.body.soilPh, 0, 14);
  const soilMoisture = cleanNumber(req.body.soilMoisture, 0, 100);
  const soilTemperature = cleanNumber(req.body.soilTemperature, -20, 65);
  const fertilityCondition = cleanString(req.body.fertilityCondition, 30);
  const nitrogenPpm = cleanNumber(req.body.nitrogenPpm ?? 45, 0, 1e3);
  const phosphorusPpm = cleanNumber(req.body.phosphorusPpm ?? 32, 0, 1e3);
  const potassiumPpm = cleanNumber(req.body.potassiumPpm ?? 165, 0, 2e3);
  const notes = cleanString(req.body.notes, 500);
  const monitoringDate = req.body.monitoringDate ? new Date(String(req.body.monitoringDate)) : /* @__PURE__ */ new Date();
  if (!isValidObjectId(farmId)) {
    res.status(400).json({ message: "Please select a valid farm." });
    return;
  }
  const farm = await Farm.findById(farmId);
  if (!farm) {
    res.status(404).json({ message: "Farm not found." });
    return;
  }
  if (req.user.role !== "admin" && farm.ownerId.toString() !== req.user.id) {
    res.status(403).json({ message: "Access denied to log soil records for another farmer farm." });
    return;
  }
  if (soilPh === null || soilMoisture === null || soilTemperature === null) {
    res.status(400).json({ message: "Valid soil pH, moisture %, and temperature (°C) are required." });
    return;
  }
  if (!["Optimal", "Moderate", "Low", "Depleted"].includes(fertilityCondition)) {
    res.status(400).json({ message: "Invalid soil fertility condition." });
    return;
  }
  if (Number.isNaN(monitoringDate.getTime())) {
    res.status(400).json({ message: "Invalid monitoring date." });
    return;
  }
  const typedFertility = fertilityCondition;
  const log = await SoilMonitoring.create({
    ownerId: farm.ownerId,
    farmId: farm._id,
    soilPh,
    soilMoisture,
    soilTemperature,
    fertilityCondition: typedFertility,
    nitrogenPpm: nitrogenPpm ?? 45,
    phosphorusPpm: phosphorusPpm ?? 32,
    potassiumPpm: potassiumPpm ?? 165,
    notes,
    monitoringDate
  });
  await generateRuleBasedRecommendations(farm.ownerId);
  const populated = await SoilMonitoring.findById(log._id).populate("farmId", "name location.region soilType").lean();
  res.status(201).json({ log: populated });
}
async function deleteSoilMonitoring(req, res) {
  const { id } = req.params;
  await SoilMonitoring.deleteOne({ _id: id });
  res.json({ message: "Soil monitoring log deleted." });
}
export {
  createCropMonitoring,
  createSoilMonitoring,
  deleteCropMonitoring,
  deleteSoilMonitoring,
  listCropMonitoring,
  listSoilMonitoring
};

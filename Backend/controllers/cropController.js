import mongoose from "mongoose";
import { Crop } from "../models/Crop.js";
import { CropMonitoring } from "../models/CropMonitoring.js";
import { Farm } from "../models/Farm.js";
import { Recommendation } from "../models/Recommendation.js";
import { generateRuleBasedRecommendations } from "../utils/recommendationEngine.js";
import { cleanNumber, cleanString, isValidObjectId } from "../utils/sanitize.js";
const VALID_STATUSES = [
  "Planned",
  "Seedling",
  "Vegetative",
  "Flowering",
  "Maturing",
  "Harvested"
];
async function listCrops(req, res) {
  const filter = req.user.role === "admin" ? {} : { ownerId: req.user.id };
  const statusFilter = cleanString(req.query.status, 30);
  if (statusFilter && VALID_STATUSES.includes(statusFilter)) {
    filter.growthStatus = statusFilter;
  }
  const farmIdFilter = cleanString(req.query.farmId, 40);
  if (farmIdFilter && isValidObjectId(farmIdFilter)) {
    filter.farmId = farmIdFilter;
  }
  const crops = await Crop.find(filter).populate("farmId", "name location.region soilType").populate("ownerId", "name username organization").sort({ createdAt: -1 }).lean();
  res.json({ crops });
}
async function getCrop(req, res) {
  const { id } = req.params;
  const crop = await Crop.findById(id).populate("farmId", "name location.region soilType").lean();
  if (!crop) {
    res.status(404).json({ message: "Crop not found." });
    return;
  }
  const history = await CropMonitoring.find({ cropId: id }).sort({ monitoringDate: -1 }).limit(10).lean();
  res.json({ crop, history });
}
async function createCrop(req, res) {
  const farmId = cleanString(req.body.farmId, 40);
  const name = cleanString(req.body.name, 100);
  const variety = cleanString(req.body.variety, 100);
  const growthStatus = cleanString(req.body.growthStatus, 30) || "Seedling";
  const areaAllocatedHectares = cleanNumber(req.body.areaAllocatedHectares ?? 1, 0.05, 5e4);
  const expectedYieldKg = cleanNumber(req.body.expectedYieldKg ?? 1e3, 0, 5e6);
  const notes = cleanString(req.body.notes, 500);
  if (!isValidObjectId(farmId)) {
    res.status(400).json({ message: "Please select a valid farm." });
    return;
  }
  const farm = await Farm.findById(farmId);
  if (!farm) {
    res.status(404).json({ message: "Selected farm does not exist." });
    return;
  }
  if (req.user.role !== "admin" && farm.ownerId.toString() !== req.user.id) {
    res.status(403).json({ message: "You can only add crops to your own farms." });
    return;
  }
  if (!name || !variety) {
    res.status(400).json({ message: "Crop name and variety are required." });
    return;
  }
  if (!VALID_STATUSES.includes(growthStatus)) {
    res.status(400).json({ message: "Invalid crop growth status." });
    return;
  }
  const plantingDate = new Date(String(req.body.plantingDate || ""));
  const expectedHarvestDate = new Date(String(req.body.expectedHarvestDate || ""));
  if (Number.isNaN(plantingDate.getTime()) || Number.isNaN(expectedHarvestDate.getTime())) {
    res.status(400).json({ message: "Valid planting and expected harvest dates are required." });
    return;
  }
  if (expectedHarvestDate.getTime() < plantingDate.getTime()) {
    res.status(400).json({
      message: "Expected harvest date must be on or after the planting date."
    });
    return;
  }
  const effectiveAllocatedArea = areaAllocatedHectares ?? 1;
  if (effectiveAllocatedArea > farm.areaHectares) {
    res.status(400).json({
      message: "Allocated crop area cannot exceed the selected farm total area."
    });
    return;
  }
  const crop = await Crop.create({
    ownerId: farm.ownerId,
    farmId: farm._id,
    name,
    variety,
    plantingDate,
    expectedHarvestDate,
    areaAllocatedHectares: areaAllocatedHectares ?? 1,
    growthStatus,
    expectedYieldKg: expectedYieldKg ?? 1e3,
    notes
  });
  await generateRuleBasedRecommendations(new mongoose.Types.ObjectId(farm.ownerId.toString()));
  const populated = await Crop.findById(crop._id).populate("farmId", "name location.region soilType").lean();
  res.status(201).json({ crop: populated });
}
async function updateCrop(req, res) {
  const { id } = req.params;
  const existing = await Crop.findById(id);
  if (!existing) {
    res.status(404).json({ message: "Crop not found." });
    return;
  }
  const updateSet = {};
  const name = cleanString(req.body.name, 100);
  if (name) updateSet.name = name;
  const variety = cleanString(req.body.variety, 100);
  if (variety) updateSet.variety = variety;
  const targetFarm = req.body.farmId && isValidObjectId(req.body.farmId) ? await Farm.findById(req.body.farmId) : await Farm.findById(existing.farmId);
  if (req.body.farmId && isValidObjectId(req.body.farmId)) {
    if (!targetFarm) {
      res.status(404).json({ message: "Target farm not found." });
      return;
    }
    if (req.user.role !== "admin" && targetFarm.ownerId.toString() !== req.user.id) {
      res.status(403).json({ message: "Cannot move crop to another farmer plot." });
      return;
    }
    updateSet.farmId = targetFarm._id;
  }
  if (req.body.growthStatus !== void 0) {
    const status = cleanString(req.body.growthStatus, 30);
    if (!VALID_STATUSES.includes(status)) {
      res.status(400).json({ message: "Invalid growth status." });
      return;
    }
    updateSet.growthStatus = status;
  }
  if (req.body.plantingDate) {
    const pd = new Date(String(req.body.plantingDate));
    if (Number.isNaN(pd.getTime())) {
      res.status(400).json({ message: "Invalid planting date." });
      return;
    }
    updateSet.plantingDate = pd;
  }
  if (req.body.expectedHarvestDate) {
    const hd = new Date(String(req.body.expectedHarvestDate));
    if (Number.isNaN(hd.getTime())) {
      res.status(400).json({ message: "Invalid expected harvest date." });
      return;
    }
    updateSet.expectedHarvestDate = hd;
  }
  const effectivePlanting = updateSet.plantingDate || existing.plantingDate;
  const effectiveHarvest = updateSet.expectedHarvestDate || existing.expectedHarvestDate;
  if (effectivePlanting && effectiveHarvest && new Date(effectiveHarvest).getTime() < new Date(effectivePlanting).getTime()) {
    res.status(400).json({
      message: "Expected harvest date must be on or after the planting date."
    });
    return;
  }
  if (req.body.areaAllocatedHectares !== void 0) {
    const area = cleanNumber(req.body.areaAllocatedHectares, 0.05, 5e4);
    if (area === null) {
      res.status(400).json({ message: "Invalid allocated crop area." });
      return;
    }
    updateSet.areaAllocatedHectares = area;
  }
  const effectiveArea = updateSet.areaAllocatedHectares ?? existing.areaAllocatedHectares;
  if (targetFarm && effectiveArea > targetFarm.areaHectares) {
    res.status(400).json({
      message: "Allocated crop area cannot exceed the selected farm total area."
    });
    return;
  }
  if (req.body.expectedYieldKg !== void 0) {
    const yld = cleanNumber(req.body.expectedYieldKg, 0, 5e6);
    if (yld !== null) updateSet.expectedYieldKg = yld;
  }
  if (req.body.notes !== void 0) {
    updateSet.notes = cleanString(req.body.notes, 500);
  }
  const updated = await Crop.findByIdAndUpdate(
    id,
    { $set: updateSet },
    { new: true, runValidators: true }
  ).populate("farmId", "name location.region soilType").lean();
  await generateRuleBasedRecommendations(existing.ownerId);
  res.json({ crop: updated });
}
async function deleteCrop(req, res) {
  const { id } = req.params;
  await Promise.all([
    CropMonitoring.deleteMany({ cropId: id }),
    Recommendation.deleteMany({ cropId: id }),
    Crop.deleteOne({ _id: id })
  ]);
  res.json({ message: "Crop record deleted." });
}
export {
  createCrop,
  deleteCrop,
  getCrop,
  listCrops,
  updateCrop
};

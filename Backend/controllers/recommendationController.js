import mongoose from "mongoose";
import { Recommendation } from "../models/Recommendation.js";
import { generateRuleBasedRecommendations } from "../utils/recommendationEngine.js";
async function listRecommendations(req, res) {
  const filter = req.user.role === "admin" ? {} : { ownerId: req.user.id };
  const recommendations = await Recommendation.find(filter).populate("farmId", "name").populate("cropId", "name variety").sort({ isAcknowledged: 1, priority: 1, generatedAt: -1 }).lean();
  res.json({
    recommendations,
    disclaimer: "Recommendations are generated via simple rule-based thresholds from your logged farm, crop, and soil measurements and are not scientifically validated agronomic prescriptions."
  });
}
async function refreshRecommendations(req, res) {
  const createdCount = await generateRuleBasedRecommendations(
    new mongoose.Types.ObjectId(req.user.id)
  );
  const filter = req.user.role === "admin" ? {} : { ownerId: req.user.id };
  const recommendations = await Recommendation.find(filter).populate("farmId", "name").populate("cropId", "name variety").sort({ isAcknowledged: 1, priority: 1, generatedAt: -1 }).lean();
  res.json({ createdCount, recommendations });
}
async function acknowledgeRecommendation(req, res) {
  const { id } = req.params;
  const nextState = typeof req.body.isAcknowledged === "boolean" ? req.body.isAcknowledged : true;
  const updated = await Recommendation.findByIdAndUpdate(
    id,
    { $set: { isAcknowledged: nextState } },
    { new: true }
  ).populate("farmId", "name").populate("cropId", "name variety").lean();
  res.json({ recommendation: updated });
}
async function deleteRecommendation(req, res) {
  const { id } = req.params;
  await Recommendation.deleteOne({ _id: id });
  res.json({ message: "Recommendation dismissed." });
}
export {
  acknowledgeRecommendation,
  deleteRecommendation,
  listRecommendations,
  refreshRecommendations
};

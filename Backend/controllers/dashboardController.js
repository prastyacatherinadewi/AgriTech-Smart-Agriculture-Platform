import mongoose from "mongoose";
import { ConsultantApplication } from "../models/ConsultantApplication.js";
import { Consultation } from "../models/Consultation.js";
import { ConsultationReport } from "../models/ConsultationReport.js";
import { Crop } from "../models/Crop.js";
import { CropMonitoring } from "../models/CropMonitoring.js";
import { Farm } from "../models/Farm.js";
import { FarmerApplication } from "../models/FarmerApplication.js";
import { ForumPost } from "../models/ForumPost.js";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { Recommendation } from "../models/Recommendation.js";
import { SoilMonitoring } from "../models/SoilMonitoring.js";
import { User } from "../models/User.js";
import { Weather } from "../models/Weather.js";
async function getDashboardStats(req, res) {
  const role = req.user.role;
  const userObjectId = new mongoose.Types.ObjectId(req.user.id);
  const weatherRegion = req.user.region || "Kota Bandung, Jawa Barat";
  const weatherSnapshotPromise = Weather.findOne({
    region: weatherRegion,
    source: "live-api",
    isSampleData: false
  }).lean().then(
    (found) => found || Weather.findOne({ source: "live-api", isSampleData: false }).sort({ recordedAt: -1 }).lean()
  );
  if (role === "user") {
    const [
      latestProducts,
      userOrders,
      userConsultations,
      weatherSnapshot2,
      forumHighlights,
      forumPostsCount2,
      marketplaceActiveCount,
      approvedConsultants,
      userDoc
    ] = await Promise.all([
      Product.find({ moderationStatus: { $ne: "removed" }, isAvailable: true }).sort({ createdAt: -1 }).limit(4).lean(),
      Order.find({ buyerId: userObjectId }).sort({ createdAt: -1 }).lean(),
      Consultation.find(
        req.user.isConsultant ? { $or: [{ requesterId: userObjectId }, { consultantId: userObjectId }] } : { requesterId: userObjectId }
      ).sort({ updatedAt: -1 }).lean(),
      weatherSnapshotPromise,
      ForumPost.find().sort({ isPinned: -1, createdAt: -1 }).limit(3).lean(),
      ForumPost.countDocuments(),
      Product.countDocuments({ moderationStatus: { $ne: "removed" }, isAvailable: true }),
      User.find({
        role: { $in: ["user", "farmer"] },
        isConsultant: true,
        consultantStatus: "approved",
        consultantSuspended: { $ne: true },
        isActive: true
      }).select(
        "name username region organization avatarUrl consultantProfile averageRating totalRatings completedConsultationsCount"
      ).sort({ averageRating: -1, completedConsultationsCount: -1 }).limit(6).lean(),
      User.findById(userObjectId).select("farmerStatus consultantStatus isConsultant consultantSuspended").lean()
    ]);
    const orderSummary = {
      totalOrders: userOrders.length,
      pendingCount: userOrders.filter((o) => o.status === "Pending" || o.status === "Confirmed").length,
      dispatchedCount: userOrders.filter((o) => o.status === "Dispatched").length,
      deliveredCount: userOrders.filter((o) => o.status === "Delivered").length,
      totalSpent: Number(
        userOrders.filter((o) => o.status !== "Cancelled").reduce((sum, o) => sum + (o.totalAmount || 0), 0).toFixed(2)
      ),
      recentOrders: userOrders.slice(0, 4)
    };
    const myRequestedConsultations = userConsultations.filter(
      (c) => c.requesterId.toString() === req.user.id
    );
    const assignedConsultations = userConsultations.filter(
      (c) => c.consultantId && c.consultantId.toString() === req.user.id
    );
    const consultationSummary = {
      totalConsultations: myRequestedConsultations.length,
      activeCount: myRequestedConsultations.filter(
        (c) => ["pending", "accepted", "scheduled", "in_progress", "open", "answered"].includes(c.status)
      ).length,
      openCount: myRequestedConsultations.filter(
        (c) => ["pending", "open"].includes(c.status)
      ).length,
      answeredCount: myRequestedConsultations.filter(
        (c) => ["completed", "answered", "closed"].includes(c.status)
      ).length,
      assignedInboxCount: assignedConsultations.length,
      farmerStatus: userDoc?.farmerStatus || "not_applied",
      consultantStatus: userDoc?.consultantStatus || "not_applied",
      isConsultant: Boolean(
        userDoc?.isConsultant && userDoc?.consultantStatus === "approved" && !userDoc?.consultantSuspended
      ),
      approvedConsultantsCount: approvedConsultants.length,
      recentConsultations: userConsultations.slice(0, 4)
    };
    res.json({
      role: "user",
      summary: {
        totalFarms: 0,
        totalAreaHectares: 0,
        totalCrops: 0,
        activeCrops: 0,
        activeMonitoringCount: 0,
        totalExpectedYieldKg: 0,
        healthCounts: { Healthy: 0, Attention: 0, Critical: 0 },
        pendingRecommendationsCount: 0,
        marketplaceActiveCount,
        myProductsCount: 0,
        myInventoryValue: 0,
        lowStockCount: 0,
        totalOrders: orderSummary.totalOrders,
        pendingOrdersCount: orderSummary.pendingCount + orderSummary.dispatchedCount,
        completedOrdersCount: orderSummary.deliveredCount,
        totalOrderVolume: orderSummary.totalSpent,
        incomingOrdersCount: 0,
        incomingOrderRevenue: 0,
        totalUsersCount: 0,
        activeFarmersCount: 0,
        regularUsersCount: 0,
        verifiedConsultantsCount: approvedConsultants.length,
        pendingConsultantApplicationsCount: 0,
        pendingFarmerApplicationsCount: 0,
        totalConsultationsCount: myRequestedConsultations.length,
        completedConsultationsCount: consultationSummary.answeredCount,
        totalProductsCount: marketplaceActiveCount,
        forumPostsCount: forumPostsCount2
      },
      charts: {
        cropGrowthDistribution: [],
        cropHealthBreakdown: [],
        soilTelemetrySeries: [],
        orderStatusBreakdown: [],
        regionBreakdown: [],
        productCategoryBreakdown: [],
        consultationCategoryBreakdown: []
      },
      recentActivity: {
        cropMonitoring: [],
        soilMonitoring: []
      },
      userDashboard: {
        latestProducts,
        orderSummary,
        consultationSummary,
        recommendedConsultants: approvedConsultants.slice(0, 3).map((c) => ({
          id: c._id.toString(),
          name: c.consultantProfile?.fullName || c.name,
          username: c.username,
          role: "user",
          region: c.region,
          organization: c.organization,
          avatarUrl: c.avatarUrl || "",
          expertiseArea: c.consultantProfile?.expertiseArea || "General Agronomy",
          education: c.consultantProfile?.education || "",
          experience: c.consultantProfile?.experience || "",
          description: c.consultantProfile?.description || "",
          averageRating: Number((c.averageRating || 0).toFixed(2)),
          totalRatings: c.totalRatings || 0,
          completedConsultationsCount: c.completedConsultationsCount || 0,
          availability: c.consultantProfile?.availability
        })),
        weatherSnapshot: weatherSnapshot2,
        forumHighlights
      }
    });
    return;
  }
  const isAdmin = role === "admin";
  const ownerMatch = isAdmin ? {} : { ownerId: userObjectId };
  const [
    farmSummaryAgg,
    cropStatusAgg,
    cropHealthAgg,
    soilTrendAgg,
    productSummaryAgg,
    orderSummaryAgg,
    incomingOrdersAgg,
    recentCropLogs,
    recentSoilLogs,
    cropMonitoringCount,
    soilMonitoringCount,
    pendingRecommendationsCount,
    topRecommendations,
    totalUsersCount,
    activeFarmersCount,
    regularUsersCount,
    verifiedConsultantsCount,
    pendingConsultantApplicationsCount,
    pendingFarmerApplicationsCount,
    totalConsultationsCount,
    completedConsultationsCount,
    totalReportsCount,
    totalProductsCount,
    forumPostsCount,
    regionBreakdownAgg,
    productCategoryAgg,
    consultationCategoryAgg,
    weatherSnapshot,
    recentOrders,
    recentApplications,
    recentFarmerApplications,
    farmerOrderCountsAgg
  ] = await Promise.all([
    Farm.aggregate([
      { $match: ownerMatch },
      {
        $group: {
          _id: null,
          totalFarms: { $sum: 1 },
          totalAreaHectares: { $sum: "$areaHectares" }
        }
      }
    ]),
    Crop.aggregate([
      { $match: ownerMatch },
      {
        $group: {
          _id: "$growthStatus",
          count: { $sum: 1 },
          expectedYieldKg: { $sum: "$expectedYieldKg" }
        }
      },
      { $sort: { count: -1 } }
    ]),
    Crop.aggregate([
      { $match: ownerMatch },
      {
        $group: {
          _id: "$latestHealthState",
          count: { $sum: 1 }
        }
      }
    ]),
    SoilMonitoring.aggregate([
      { $match: ownerMatch },
      { $sort: { monitoringDate: 1 } },
      {
        $project: {
          dateLabel: {
            $dateToString: { format: "%b %d", date: "$monitoringDate" }
          },
          soilPh: 1,
          soilMoisture: 1,
          soilTemperature: 1,
          fertilityCondition: 1
        }
      },
      { $limit: 12 }
    ]),
    Product.aggregate([
      { $match: isAdmin ? {} : { sellerId: userObjectId } },
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          totalStockUnits: { $sum: "$stockQuantity" },
          lowStockCount: {
            $sum: { $cond: [{ $lte: ["$stockQuantity", 10] }, 1, 0] }
          },
          inventoryValue: {
            $sum: { $multiply: ["$price", "$stockQuantity"] }
          }
        }
      }
    ]),
    Order.aggregate([
      {
        $match: isAdmin ? {} : {
          $or: [{ buyerId: userObjectId }, { "items.sellerId": userObjectId }]
        }
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          totalValue: { $sum: "$totalAmount" }
        }
      }
    ]),
    !isAdmin ? Order.aggregate([
      { $match: { "items.sellerId": userObjectId, status: { $ne: "Cancelled" } } },
      { $unwind: "$items" },
      { $match: { "items.sellerId": userObjectId } },
      {
        $group: {
          _id: "$_id",
          sellerSubtotal: { $sum: "$items.subtotal" }
        }
      },
      {
        $group: {
          _id: null,
          incomingOrdersCount: { $sum: 1 },
          incomingOrderRevenue: { $sum: "$sellerSubtotal" }
        }
      }
    ]) : Promise.resolve([]),
    CropMonitoring.find(ownerMatch).populate("cropId", "name variety").populate("farmId", "name").sort({ monitoringDate: -1 }).limit(5).lean(),
    SoilMonitoring.find(ownerMatch).populate("farmId", "name").sort({ monitoringDate: -1 }).limit(5).lean(),
    CropMonitoring.countDocuments(ownerMatch),
    SoilMonitoring.countDocuments(ownerMatch),
    Recommendation.countDocuments({ ...ownerMatch, isAcknowledged: false }),
    !isAdmin ? Recommendation.find({ ownerId: userObjectId, isAcknowledged: false }).populate("farmId", "name").populate("cropId", "name variety").sort({ generatedAt: -1 }).limit(3).lean() : Promise.resolve([]),
    isAdmin ? User.countDocuments() : Promise.resolve(0),
    isAdmin ? User.countDocuments({ role: "farmer", isActive: true }) : Promise.resolve(0),
    isAdmin ? User.countDocuments({ role: "user", isActive: true }) : Promise.resolve(0),
    isAdmin ? User.countDocuments({
      role: { $in: ["user", "farmer"] },
      isConsultant: true,
      consultantStatus: "approved",
      consultantSuspended: { $ne: true }
    }) : Promise.resolve(0),
    isAdmin ? ConsultantApplication.countDocuments({ status: "pending" }) : Promise.resolve(0),
    isAdmin ? FarmerApplication.countDocuments({ status: "pending" }) : Promise.resolve(0),
    isAdmin ? Consultation.countDocuments() : Promise.resolve(0),
    isAdmin ? Consultation.countDocuments({ status: { $in: ["completed", "closed", "answered"] } }) : Promise.resolve(0),
    isAdmin ? ConsultationReport.countDocuments() : Promise.resolve(0),
    Product.countDocuments(),
    ForumPost.countDocuments(),
    isAdmin ? Farm.aggregate([
      {
        $group: {
          _id: "$location.region",
          farms: { $sum: 1 },
          hectares: { $sum: "$areaHectares" }
        }
      },
      { $sort: { hectares: -1 } }
    ]) : Promise.resolve([]),
    isAdmin ? Product.aggregate([
      {
        $group: {
          _id: "$category",
          listings: { $sum: 1 },
          stockUnits: { $sum: "$stockQuantity" }
        }
      },
      { $sort: { listings: -1 } }
    ]) : Promise.resolve([]),
    isAdmin ? Consultation.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]) : Promise.resolve([]),
    weatherSnapshotPromise,
    isAdmin ? Order.find().sort({ createdAt: -1 }).limit(5).lean() : Order.find({ "items.sellerId": userObjectId }).sort({ createdAt: -1 }).limit(4).lean(),
    isAdmin ? ConsultantApplication.find().populate("userId", "name username").sort({ createdAt: -1 }).limit(5).lean() : Promise.resolve([]),
    isAdmin ? FarmerApplication.find().populate("userId", "name username").sort({ createdAt: -1 }).limit(5).lean() : Promise.resolve([]),
    !isAdmin ? Order.aggregate([
      { $match: { "items.sellerId": userObjectId } },
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]) : Promise.resolve([])
  ]);
  const farmStats = farmSummaryAgg[0] || { totalFarms: 0, totalAreaHectares: 0 };
  let totalCrops = 0;
  let activeCrops = 0;
  let totalExpectedYieldKg = 0;
  for (const row of cropStatusAgg) {
    totalCrops += row.count;
    totalExpectedYieldKg += row.expectedYieldKg || 0;
    if (row._id !== "Harvested") {
      activeCrops += row.count;
    }
  }
  const healthCounts = {
    Healthy: 0,
    Attention: 0,
    Critical: 0
  };
  for (const row of cropHealthAgg) {
    const key = row._id;
    if (key === "Healthy" || key === "Attention" || key === "Critical") {
      healthCounts[key] = Number(row.count) || 0;
    }
  }
  const productStats = productSummaryAgg[0] || {
    totalProducts: 0,
    totalStockUnits: 0,
    lowStockCount: 0,
    inventoryValue: 0
  };
  let totalOrders = 0;
  let totalOrderVolume = 0;
  let adminPendingOrders = 0;
  let adminCompletedOrders = 0;
  for (const row of orderSummaryAgg) {
    totalOrders += row.count;
    totalOrderVolume += row.totalValue || 0;
    if (row._id === "Pending" || row._id === "Confirmed" || row._id === "Dispatched") {
      adminPendingOrders += row.count;
    } else if (row._id === "Delivered") {
      adminCompletedOrders += row.count;
    }
  }
  let farmerPendingOrders = 0;
  let farmerCompletedOrders = 0;
  for (const row of farmerOrderCountsAgg) {
    if (row._id === "Pending" || row._id === "Confirmed" || row._id === "Dispatched") {
      farmerPendingOrders += row.count;
    } else if (row._id === "Delivered") {
      farmerCompletedOrders += row.count;
    }
  }
  const incomingAggRow = incomingOrdersAgg[0] || {
    incomingOrdersCount: 0,
    incomingOrderRevenue: 0
  };
  const allMarketplaceCount = await Product.countDocuments({
    isAvailable: true,
    moderationStatus: { $ne: "removed" }
  });
  res.json({
    role,
    summary: {
      totalFarms: farmStats.totalFarms,
      totalAreaHectares: Math.round(farmStats.totalAreaHectares * 10) / 10,
      totalCrops,
      activeCrops,
      activeMonitoringCount: cropMonitoringCount + soilMonitoringCount,
      totalExpectedYieldKg,
      healthCounts,
      pendingRecommendationsCount,
      marketplaceActiveCount: allMarketplaceCount,
      totalProductsCount,
      myProductsCount: productStats.totalProducts,
      myInventoryValue: Math.round(productStats.inventoryValue * 100) / 100,
      lowStockCount: productStats.lowStockCount,
      totalOrders,
      pendingOrdersCount: isAdmin ? adminPendingOrders : farmerPendingOrders,
      completedOrdersCount: isAdmin ? adminCompletedOrders : farmerCompletedOrders,
      totalOrderVolume: Math.round(totalOrderVolume * 100) / 100,
      incomingOrdersCount: isAdmin ? totalOrders : incomingAggRow.incomingOrdersCount,
      incomingOrderRevenue: isAdmin ? Math.round(totalOrderVolume * 100) / 100 : Math.round((incomingAggRow.incomingOrderRevenue || 0) * 100) / 100,
      totalUsersCount,
      activeFarmersCount,
      regularUsersCount,
      verifiedConsultantsCount,
      pendingConsultantApplicationsCount,
      pendingFarmerApplicationsCount,
      totalConsultationsCount,
      completedConsultationsCount,
      totalReportsCount,
      forumPostsCount
    },
    charts: {
      cropGrowthDistribution: cropStatusAgg.map((row) => ({
        stage: row._id,
        crops: row.count,
        expectedYieldKg: row.expectedYieldKg
      })),
      cropHealthBreakdown: [
        { name: "Healthy", value: healthCounts.Healthy },
        { name: "Attention", value: healthCounts.Attention },
        { name: "Critical", value: healthCounts.Critical }
      ],
      soilTelemetrySeries: soilTrendAgg,
      orderStatusBreakdown: orderSummaryAgg.map((row) => ({
        status: row._id,
        count: row.count,
        totalValue: Math.round((row.totalValue || 0) * 100) / 100
      })),
      regionBreakdown: regionBreakdownAgg.map((row) => ({
        region: row._id,
        farms: row.farms,
        hectares: Math.round((row.hectares || 0) * 10) / 10
      })),
      productCategoryBreakdown: productCategoryAgg.map((row) => ({
        category: row._id,
        listings: row.listings,
        stockUnits: row.stockUnits
      })),
      consultationCategoryBreakdown: consultationCategoryAgg.map((row) => ({
        category: row._id,
        count: row.count
      }))
    },
    recentActivity: {
      cropMonitoring: recentCropLogs,
      soilMonitoring: recentSoilLogs
    },
    farmerExtras: !isAdmin ? {
      weatherSnapshot,
      topRecommendations,
      incomingOrders: recentOrders
    } : void 0,
    adminExtras: isAdmin ? {
      recentOrders,
      recentApplications,
      recentFarmerApplications
    } : void 0
  });
}
export {
  getDashboardStats
};

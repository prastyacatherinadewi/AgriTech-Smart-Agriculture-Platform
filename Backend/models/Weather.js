import mongoose, { Schema } from "mongoose";
const ForecastDaySchema = new Schema(
  {
    dayLabel: { type: String, required: true },
    dateISO: { type: String, required: true },
    condition: { type: String, required: true },
    tempHighC: { type: Number, required: true },
    tempLowC: { type: Number, required: true },
    humidityPct: { type: Number, required: true },
    rainfallMm: { type: Number, required: true }
  },
  { _id: false }
);
const HourlyForecastSchema = new Schema(
  {
    timeLabel: { type: String, required: true },
    dtISO: { type: String, required: true },
    condition: { type: String, required: true },
    tempC: { type: Number, required: true },
    humidityPct: { type: Number, required: true },
    windSpeedKmh: { type: Number, required: true },
    rainfallMm: { type: Number, required: true }
  },
  { _id: false }
);
const WeatherSchema = new Schema(
  {
    locationKey: {
      type: String,
      trim: true,
      unique: true,
      sparse: true
    },
    region: {
      type: String,
      required: true,
      index: true,
      trim: true
    },
    provinceCode: { type: String, trim: true, default: "" },
    provinceName: { type: String, trim: true, default: "" },
    regencyCode: { type: String, trim: true, default: "" },
    regencyName: { type: String, trim: true, default: "" },
    districtCode: { type: String, trim: true, default: "" },
    districtName: { type: String, trim: true, default: "" },
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
    timezoneCode: { type: String, enum: ["WIB", "WITA", "WIT"], default: "WIB" },
    temperatureC: { type: Number, required: true },
    humidityPct: { type: Number, required: true },
    condition: { type: String, required: true },
    windSpeedKmh: { type: Number, default: 12 },
    rainfallMm: { type: Number, default: 0 },
    uvIndex: { type: Number, default: 5 },
    source: {
      type: String,
      enum: ["live-api", "sample-telemetry"],
      default: "sample-telemetry"
    },
    isSampleData: {
      type: Boolean,
      default: true
    },
    forecast: {
      type: [ForecastDaySchema],
      default: []
    },
    hourlyForecast: {
      type: [HourlyForecastSchema],
      default: []
    },
    recordedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true,
    collection: "weather"
  }
);
const Weather = mongoose.model("Weather", WeatherSchema);
export {
  Weather
};

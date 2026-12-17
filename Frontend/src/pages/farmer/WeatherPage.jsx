import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Clock,
  CloudRain,
  Droplets,
  Info,
  Lightbulb,
  MapPin,
  RefreshCw,
  Sun,
  Thermometer,
  Tractor,
  Wind
} from "lucide-react";
import {
  createEmptyIndonesiaRegion,
  IndonesiaRegionPicker
} from "../../components/IndonesiaRegionPicker";
import { Modal } from "../../components/Modal";
import { StatusText } from "../../components/StatusText";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { apiRequest } from "../../services/api";
import {
  formatDateID,
  formatDateTimeID,
  formatIndonesiaRegionText,
  formatNumberID,
  formatPercent,
  formatRainMm,
  formatTempC,
  formatWindKmh,
  getIndonesianTimezone
} from "../../utils/formatters";
import { translateWeatherCondition } from "../../utils/i18nHelpers";
function WeatherPage() {
  const { user } = useAuth();
  const { t, bi, language } = useLanguage();
  const [farms, setFarms] = useState([]);
  const [selectedFarmId, setSelectedFarmId] = useState("");
  const [appliedLocation, setAppliedLocation] = useState(
    () => createEmptyIndonesiaRegion(user?.regionLocation || null)
  );
  const [draftLocation, setDraftLocation] = useState(
    () => createEmptyIndonesiaRegion(user?.regionLocation || null)
  );
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [weather, setWeather] = useState(null);
  const [advisories, setAdvisories] = useState([]);
  const [serviceConfigured, setServiceConfigured] = useState(true);
  const [apiUnavailable, setApiUnavailable] = useState(false);
  const [missingCoordinates, setMissingCoordinates] = useState(false);
  const [errorCode, setErrorCode] = useState("");
  const [notice, setNotice] = useState("");
  const [activeTimezone, setActiveTimezone] = useState("WIB");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    if (user?.role === "farmer" || user?.role === "admin") {
      apiRequest("/farms").then((res) => setFarms(res.farms || [])).catch(() => setFarms([]));
    }
  }, [user?.role]);
  const fetchWeather = useCallback(
    async (opts) => {
      setLoading(true);
      setError("");
      setNotice("");
      setApiUnavailable(false);
      setMissingCoordinates(false);
      setErrorCode("");
      try {
        const params = new URLSearchParams();
        if (opts?.farmId) {
          params.set("farmId", opts.farmId);
        } else if (opts?.loc?.provinceCode) {
          params.set("provinceCode", opts.loc.provinceCode);
          if (opts.loc.regencyCode) params.set("regencyCode", opts.loc.regencyCode);
          if (opts.loc.districtCode) params.set("districtCode", opts.loc.districtCode);
        } else {
          params.set("region", user?.region || "Kota Bandung, Jawa Barat");
        }
        if (opts?.refresh) {
          params.set("refresh", "true");
        }
        const res = await apiRequest(`/weather?${params.toString()}`);
        setWeather(res.weather || null);
        setAdvisories(res.agriculturalAdvisories || []);
        setServiceConfigured(Boolean(res.serviceConfigured));
        setApiUnavailable(Boolean(res.apiUnavailable));
        setMissingCoordinates(Boolean(res.missingCoordinates));
        setErrorCode(res.errorCode || "");
        setNotice(res.notice || res.message || "");
        const tz = res.timezone?.code || res.weather?.timezoneCode || getIndonesianTimezone(opts?.loc?.provinceCode, res.weather?.region || user?.region).code;
        setActiveTimezone(tz);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : bi("Unable to fetch weather information.", "Gagal mengambil data cuaca.")
        );
      } finally {
        setLoading(false);
      }
    },
    [user?.region, bi]
  );
  useEffect(() => {
    void fetchWeather({ loc: appliedLocation });
  }, [fetchWeather, appliedLocation]);
  const handleSelectFarm = (farmId) => {
    setSelectedFarmId(farmId);
    if (farmId) {
      void fetchWeather({ farmId });
    } else {
      void fetchWeather({ loc: appliedLocation });
    }
  };
  const handleApplyLocation = () => {
    setSelectedFarmId("");
    setAppliedLocation(draftLocation);
    setLocationModalOpen(false);
  };
  const activeRegionLabel = weather?.region || (selectedFarmId ? farms.find((f) => f._id === selectedFarmId)?.location?.region || "" : formatIndonesiaRegionText(appliedLocation)) || user?.region || "Kota Bandung, Jawa Barat";
  const tzInfo = getIndonesianTimezone(activeTimezone, activeRegionLabel);
  const hasCoords = typeof weather?.latitude === "number" && typeof weather?.longitude === "number";
  return <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">{t("weather.title")}</h2>
          <p className="text-sm text-slate-600">{t("weather.subtitle")}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {farms.length > 0 ? <div className="flex items-center gap-1.5">
              <Tractor className="h-4 w-4 text-emerald-700" />
              <select
    aria-label={t("weather.myFarmWeather")}
    value={selectedFarmId}
    onChange={(e) => handleSelectFarm(e.target.value)}
    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-emerald-700 focus:outline-none"
  >
                <option value="">
                  {t("weather.myFarmWeather")} — {t("weather.allCustomLocations")}
                </option>
                {farms.map((farm) => <option key={farm._id} value={farm._id}>
                    {farm.name} ({farm.location.region})
                  </option>)}
              </select>
            </div> : null}

          <button
    type="button"
    onClick={() => {
      setDraftLocation(appliedLocation);
      setLocationModalOpen(true);
    }}
    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-900"
  >
            <MapPin className="h-3.5 w-3.5" />
            <span>{t("weather.chooseLocation")}</span>
          </button>

          <button
    type="button"
    disabled={loading}
    onClick={() => void fetchWeather(
      selectedFarmId ? { farmId: selectedFarmId, refresh: true } : { loc: appliedLocation, refresh: true }
    )}
    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-700 disabled:opacity-60"
  >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>{loading ? t("weather.refreshing") : t("weather.refreshForecast")}</span>
          </button>
        </div>
      </div>

      {
    /* Active Region, Coordinates & Timezone Strip */
  }
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
        <div className="flex flex-wrap items-center gap-2 text-slate-700">
          <MapPin className="h-4 w-4 shrink-0 text-emerald-700" />
          <span className="font-semibold text-slate-900">{activeRegionLabel}</span>
          <span className="text-slate-400">·</span>
          <span className="font-medium text-slate-600">{t("common.indonesiaOnly")}</span>
          {hasCoords ? <>
              <span className="text-slate-400">·</span>
              <span className="font-mono text-slate-600">
                {weather.latitude.toFixed(3)}, {weather.longitude.toFixed(3)}
              </span>
            </> : null}
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-slate-600">
          <span>
            {t("region.timezone")}: <strong className="text-emerald-800">{tzInfo.code}</strong>
          </span>
          {weather?.recordedAt ? <span>
              {t("weather.recordedAt")}:{" "}
              <strong className="text-slate-800">
                {formatDateTimeID(weather.recordedAt, tzInfo.code)}
              </strong>
            </span> : null}
        </div>
      </div>

      {
    /* Missing OpenWeatherMap API key or unconfigured/unavailable live service notice */
  }
      {!serviceConfigured || errorCode === "WEATHER_API_NOT_CONFIGURED" ? <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-950">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <div className="font-semibold">{t("weather.missingKeyTitle")}</div>
            <p className="mt-0.5 text-xs text-amber-900">{t("weather.missingKeyBody")}</p>
          </div>
        </div> : apiUnavailable && !missingCoordinates ? <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-950">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <div className="font-semibold">{t("weather.unavailableTitle")}</div>
            <p className="mt-0.5 text-xs text-amber-900">
              {errorCode === "GEOCODING_FAILED" ? bi(
    "Unable to resolve geographic coordinates for this Indonesian location.",
    "Koordinat geografis untuk wilayah Indonesia ini tidak dapat ditemukan."
  ) : errorCode === "OPENWEATHER_UPSTREAM_ERROR" || errorCode === "OPENWEATHER_NETWORK_ERROR" ? t("weather.unavailableBody") : notice || t("weather.unavailableBody")}
            </p>
          </div>
        </div> : null}

      {
    /* Farm plot missing coordinates / location */
  }
      {missingCoordinates ? <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-950">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <div className="font-semibold">{t("weather.missingFarmCoordsTitle")}</div>
            <p className="mt-0.5 text-xs text-amber-900">{t("weather.missingFarmCoordsBody")}</p>
          </div>
        </div> : null}

      {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div> : null}

      {loading ? <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" /> : weather ? <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>{t("weather.temperature")}</span>
                <Thermometer className="h-4 w-4 text-emerald-700" />
              </div>
              <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900">
                {formatTempC(weather.temperatureC)}
              </div>
              <div className="mt-1.5 text-xs text-slate-600">
                {translateWeatherCondition(weather.condition, language)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>{t("weather.humidity")}</span>
                <Droplets className="h-4 w-4 text-sky-700" />
              </div>
              <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900">
                {formatPercent(weather.humidityPct)}
              </div>
              <div className="mt-1.5 text-xs text-slate-600">
                {weather.humidityPct > 75 ? bi("Elevated canopy moisture", "Kelembapan tajuk tinggi") : bi("Normal transpiration range", "Rentang transpirasi normal")}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>{t("weather.rainfall")}</span>
                <CloudRain className="h-4 w-4 text-sky-700" />
              </div>
              <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900">
                {formatRainMm(weather.rainfallMm)}
              </div>
              <div className="mt-1.5 text-xs text-slate-600">
                {weather.rainfallMm > 4 ? bi("Active precipitation window", "Fase hujan aktif") : bi("Dry surface window", "Kondisi permukaan kering")}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>
                  {t("weather.windSpeed")} &amp; {t("weather.uvIndex")}
                </span>
                <Wind className="h-4 w-4 text-emerald-700" />
              </div>
              <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900">
                {formatWindKmh(weather.windSpeedKmh, language)}
              </div>
              <div className="mt-1.5 font-mono text-xs tabular-nums text-slate-600">
                {t("weather.uvIndex")}: {formatNumberID(weather.uvIndex, 1)} ·{" "}
                {weather.isSampleData ? t("weather.referenceSource") : t("weather.liveSource")}
              </div>
            </div>
          </div>

          {
    /* Hourly Forecast (3-hour intervals across next 24h) */
  }
          {weather.hourlyForecast && weather.hourlyForecast.length > 0 ? <section className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="mb-4 flex items-center gap-2">
                <Clock className="h-4 w-4 text-emerald-700" />
                <h3 className="font-display text-base font-semibold text-slate-900">
                  {bi("24-Hour Weather Forecast (3-Hour Intervals)", "Prakiraan Cuaca Per Jam (Interval 3 Jam)")}
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
                {weather.hourlyForecast.map((slot) => <div
    key={slot.dtISO}
    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs"
  >
                    <div className="font-mono font-bold text-emerald-900">{slot.timeLabel}</div>
                    <div className="mt-1.5 font-mono text-lg font-bold tabular-nums text-slate-900">
                      {formatNumberID(slot.tempC, 1)} °C
                    </div>
                    <div className="mt-0.5 truncate text-slate-600">
                      {translateWeatherCondition(slot.condition, language)}
                    </div>
                    <div className="mt-2 space-y-0.5 border-t border-slate-200 pt-1.5 font-mono text-[11px] tabular-nums text-slate-500">
                      <div>
                        {bi("RH", "Kelembapan")}: {formatPercent(slot.humidityPct)}
                      </div>
                      <div>{formatRainMm(slot.rainfallMm)}</div>
                    </div>
                  </div>)}
              </div>
            </section> : null}

          {
    /* Multi-Day Weather Outlook */
  }
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="mb-4 font-display text-base font-semibold text-slate-900">
              {t("weather.forecastTitle")} · {weather.region}
            </h3>
            {weather.forecast.length === 0 ? <p className="text-sm text-slate-500">{t("common.noData")}</p> : <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {weather.forecast.map((day) => {
    const localizedDay = (/* @__PURE__ */ new Date(`${day.dateISO}T12:00:00Z`)).toLocaleDateString(
      language === "id" ? "id-ID" : "en-GB",
      { weekday: "short" }
    );
    return <div
      key={day.dateISO}
      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
    >
                      <div className="flex items-center justify-between">
                        <span className="font-display text-sm font-bold text-slate-900">
                          {localizedDay || day.dayLabel}
                        </span>
                        <span className="font-mono text-xs tabular-nums text-slate-500">
                          {formatDateID(`${day.dateISO}T12:00:00Z`, tzInfo.code)}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-1.5 text-sm font-medium text-emerald-900">
                        <Sun className="h-4 w-4 text-amber-600" />
                        <span>{translateWeatherCondition(day.condition, language)}</span>
                      </div>
                      <div className="mt-3 space-y-1 border-t border-slate-200 pt-2.5 font-mono text-xs tabular-nums text-slate-700">
                        <div className="flex justify-between">
                          <span className="text-slate-500">{bi("High / Low", "Maks / Min")}</span>
                          <span>
                            {formatNumberID(day.tempHighC, 1)}° / {formatNumberID(day.tempLowC, 1)}{" "}
                            °C
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">{t("weather.humidity")}</span>
                          <span>{formatPercent(day.humidityPct)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">{t("weather.rainfall")}</span>
                          <span>{formatRainMm(day.rainfallMm)}</span>
                        </div>
                      </div>
                    </div>;
  })}
              </div>}
          </section>

          {
    /* Weather-Based Agricultural Advisories (computed strictly from live readings) */
  }
          {advisories.length > 0 ? <section className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="mb-4 flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-emerald-700" />
                <h3 className="font-display text-base font-semibold text-slate-900">
                  {bi(
    "Weather-Based Agricultural Recommendations",
    "Rekomendasi Pertanian Berdasarkan Cuaca"
  )}
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {advisories.map((adv) => <div
    key={adv.code}
    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-display text-sm font-bold text-slate-900">
                        {bi(adv.titleEn, adv.titleId)}
                      </div>
                      <StatusText status={adv.severity} />
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {bi(adv.guidanceEn, adv.guidanceId)}
                    </p>
                  </div>)}
              </div>
            </section> : null}
        </> : <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-semibold text-slate-900">{t("weather.emptyStateTitle")}</p>
          <p className="mt-1 text-sm text-slate-500">{t("weather.emptyStateBody")}</p>
        </div>}

      {
    /* Choose Location (Indonesian Cascading Picker Modal) */
  }
      <Modal
    open={locationModalOpen}
    onClose={() => setLocationModalOpen(false)}
    title={t("weather.chooseLocationTitle")}
    subtitle={t("weather.chooseLocationSubtitle")}
    maxWidthClass="max-w-2xl"
  >
        <div className="space-y-5">
          <IndonesiaRegionPicker
    idPrefix="weather-picker"
    value={draftLocation}
    onChange={setDraftLocation}
    includeVillage={false}
    requireDistrict
  />

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
    type="button"
    onClick={() => setLocationModalOpen(false)}
    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
  >
              {t("common.cancel")}
            </button>
            <button
    type="button"
    disabled={!draftLocation.provinceCode}
    onClick={handleApplyLocation}
    className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-50"
  >
              {t("weather.applyLocation")}
            </button>
          </div>
        </div>
      </Modal>
    </div>;
}
export {
  WeatherPage
};

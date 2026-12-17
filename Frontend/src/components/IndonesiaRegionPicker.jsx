import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, MapPin, Search, X } from "lucide-react";
import { useLanguage } from "../hooks/useLanguage";
import { translateForLanguage } from "../i18n/translate";
import { apiRequest } from "../services/api";
import { formatIndonesiaRegionText, getIndonesianTimezone } from "../utils/formatters";
let cachedProvinces = null;
const cachedRegencies = /* @__PURE__ */ new Map();
const cachedDistricts = /* @__PURE__ */ new Map();
const cachedVillages = /* @__PURE__ */ new Map();
function SearchableRegionSelect({
  id,
  label,
  placeholder,
  options,
  valueCode,
  disabled = false,
  loading = false,
  required = false,
  ultraCompact = false,
  languageOverride,
  onChange
}) {
  const { language: globalLanguage } = useLanguage();
  const activeLanguage = languageOverride ?? globalLanguage;
  const t = (key) => translateForLanguage(activeLanguage, key);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);
  const selectedOption = useMemo(
    () => options.find((opt) => opt.code === valueCode) || null,
    [options, valueCode]
  );
  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) => opt.name.toLowerCase().includes(q) || opt.code.toLowerCase().includes(q)
    );
  }, [options, query]);
  useEffect(() => {
    const handleOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);
  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => searchInputRef.current?.focus(), 10);
    }
  }, [open]);
  return <div ref={containerRef} className="relative">
      <label
    htmlFor={id}
    className={`block text-xs font-medium text-slate-700 ${ultraCompact ? "mb-0.5" : "mb-1"}`}
  >
        {label}
        {required ? <span className="ml-0.5 text-red-600">*</span> : null}
      </label>

      <button
    id={id}
    type="button"
    disabled={disabled}
    aria-expanded={open}
    onClick={() => setOpen((prev) => !prev)}
    className={`flex w-full items-center justify-between gap-2 rounded-lg border text-left transition-colors ${ultraCompact ? "px-2.5 py-1.5 text-xs" : "px-3 py-2 text-sm"} ${disabled ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400" : "border-slate-300 bg-white text-slate-900 hover:border-emerald-700 focus:border-emerald-700 focus:outline-none"}`}
  >
        <span className={`truncate ${selectedOption ? "text-slate-900" : "text-slate-400"}`}>
          {loading ? t("region.loadingRegions") : selectedOption ? selectedOption.name : placeholder}
        </span>
        <span className="flex shrink-0 items-center gap-1">
          {selectedOption && !required && !disabled ? <span
    role="button"
    tabIndex={0}
    aria-label={t("common.reset")}
    onClick={(e) => {
      e.stopPropagation();
      onChange(null);
    }}
    onKeyDown={(e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        onChange(null);
      }
    }}
    className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
  >
              <X className="h-3.5 w-3.5" />
            </span> : null}
          <ChevronDown
    className={`h-4 w-4 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
  />
        </span>
      </button>

      {open && !disabled ? <div className="absolute left-0 right-0 z-50 mt-1 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
          <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2">
            <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <input
    ref={searchInputRef}
    type="text"
    value={query}
    onChange={(e) => setQuery(e.target.value)}
    placeholder={t("region.searchPlaceholder")}
    className="w-full text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none"
  />
          </div>
          <div className={`${ultraCompact ? "max-h-40" : "max-h-56"} overflow-y-auto p-1`}>
            {loading ? <div className="px-3 py-2 text-xs text-slate-500">{t("region.loadingRegions")}</div> : filteredOptions.length === 0 ? <div className="px-3 py-2 text-xs text-slate-500">{t("region.noMatch")}</div> : filteredOptions.map((opt) => {
    const isSelected = opt.code === valueCode;
    return <button
      key={opt.code}
      type="button"
      onClick={() => {
        onChange(opt);
        setOpen(false);
      }}
      className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors ${isSelected ? "bg-emerald-50 font-semibold text-emerald-900" : "text-slate-700 hover:bg-slate-50"}`}
    >
                    <span className="truncate">{opt.name}</span>
                    {isSelected ? <Check className="h-3.5 w-3.5 shrink-0 text-emerald-700" /> : null}
                  </button>;
  })}
          </div>
        </div> : null}
    </div>;
}
function createEmptyIndonesiaRegion(overrides) {
  return {
    country: "Indonesia",
    provinceCode: overrides?.provinceCode || "",
    provinceName: overrides?.provinceName || "",
    regencyCode: overrides?.regencyCode || "",
    regencyName: overrides?.regencyName || "",
    districtCode: overrides?.districtCode || "",
    districtName: overrides?.districtName || "",
    villageCode: overrides?.villageCode || "",
    villageName: overrides?.villageName || "",
    postalCode: overrides?.postalCode || "",
    detailAddress: overrides?.detailAddress || ""
  };
}
function IndonesiaRegionPicker({
  value,
  onChange,
  includeVillage = true,
  showAddressDetails = false,
  requireDistrict = false,
  requireAddressDetails = false,
  compact = false,
  ultraCompact = false,
  languageOverride,
  idPrefix = "id-region"
}) {
  const { language: globalLanguage } = useLanguage();
  const activeLanguage = languageOverride ?? globalLanguage;
  const t = (key) => translateForLanguage(activeLanguage, key);
  const [provinces, setProvinces] = useState(cachedProvinces || []);
  const [regencies, setRegencies] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [villages, setVillages] = useState([]);
  const [loadingProvinces, setLoadingProvinces] = useState(false);
  const [loadingRegencies, setLoadingRegencies] = useState(false);
  const [loadingDistricts, setLoadingDistricts] = useState(false);
  const [loadingVillages, setLoadingVillages] = useState(false);
  useEffect(() => {
    if (cachedProvinces) {
      setProvinces(cachedProvinces);
      return;
    }
    let mounted = true;
    setLoadingProvinces(true);
    apiRequest("/regions/provinces").then((res) => {
      cachedProvinces = res.provinces || [];
      if (mounted) setProvinces(cachedProvinces);
    }).catch(() => {
      if (mounted) setProvinces([]);
    }).finally(() => {
      if (mounted) setLoadingProvinces(false);
    });
    return () => {
      mounted = false;
    };
  }, []);
  useEffect(() => {
    const code = value.provinceCode;
    if (!code) {
      setRegencies([]);
      return;
    }
    const cached = cachedRegencies.get(code);
    if (cached) {
      setRegencies(cached);
      return;
    }
    let mounted = true;
    setLoadingRegencies(true);
    apiRequest(
      `/regions/regencies?provinceCode=${encodeURIComponent(code)}`
    ).then((res) => {
      const list = res.regencies || [];
      cachedRegencies.set(code, list);
      if (mounted) setRegencies(list);
    }).catch(() => {
      if (mounted) setRegencies([]);
    }).finally(() => {
      if (mounted) setLoadingRegencies(false);
    });
    return () => {
      mounted = false;
    };
  }, [value.provinceCode]);
  useEffect(() => {
    const code = value.regencyCode;
    if (!code) {
      setDistricts([]);
      return;
    }
    const cached = cachedDistricts.get(code);
    if (cached) {
      setDistricts(cached);
      return;
    }
    let mounted = true;
    setLoadingDistricts(true);
    apiRequest(
      `/regions/districts?regencyCode=${encodeURIComponent(code)}`
    ).then((res) => {
      const list = res.districts || [];
      cachedDistricts.set(code, list);
      if (mounted) setDistricts(list);
    }).catch(() => {
      if (mounted) setDistricts([]);
    }).finally(() => {
      if (mounted) setLoadingDistricts(false);
    });
    return () => {
      mounted = false;
    };
  }, [value.regencyCode]);
  useEffect(() => {
    if (!includeVillage) {
      setVillages([]);
      return;
    }
    const code = value.districtCode;
    if (!code) {
      setVillages([]);
      return;
    }
    const cached = cachedVillages.get(code);
    if (cached) {
      setVillages(cached);
      return;
    }
    let mounted = true;
    setLoadingVillages(true);
    apiRequest(
      `/regions/villages?districtCode=${encodeURIComponent(code)}`
    ).then((res) => {
      const list = res.villages || [];
      cachedVillages.set(code, list);
      if (mounted) setVillages(list);
    }).catch(() => {
      if (mounted) setVillages([]);
    }).finally(() => {
      if (mounted) setLoadingVillages(false);
    });
    return () => {
      mounted = false;
    };
  }, [value.districtCode, includeVillage]);
  const timezone = useMemo(
    () => getIndonesianTimezone(value.provinceCode, value.provinceName),
    [value.provinceCode, value.provinceName]
  );
  const formattedPreview = useMemo(() => formatIndonesiaRegionText(value), [value]);
  return <div className={ultraCompact ? "space-y-2" : compact ? "space-y-3" : "space-y-3.5"}>
      {
    /* Fixed Country Indicator (Indonesia Only) */
  }
      <div
    className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200/80 bg-emerald-50/70 px-3 text-xs ${ultraCompact ? "py-1.5" : "py-2"}`}
  >
        <div className="flex items-center gap-2 font-semibold text-emerald-900">
          <MapPin className="h-3.5 w-3.5 text-emerald-700" />
          <span>
            {t("region.countryLabel")}: {t("region.countryFixed")}
          </span>
        </div>
        {value.provinceCode ? <span className="font-mono text-[11px] font-semibold text-emerald-800">
            {t("region.timezone")}: {timezone.code}
          </span> : null}
      </div>

      <div
    className={`grid grid-cols-1 ${ultraCompact ? "gap-2.5" : "gap-3"} ${includeVillage ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}
  >
        <SearchableRegionSelect
    id={`${idPrefix}-province`}
    label={t("region.province")}
    placeholder={t("region.selectProvince")}
    options={provinces}
    valueCode={value.provinceCode}
    loading={loadingProvinces}
    required={requireDistrict}
    ultraCompact={ultraCompact}
    languageOverride={languageOverride}
    onChange={(opt) => onChange({
      ...value,
      country: "Indonesia",
      provinceCode: opt?.code || "",
      provinceName: opt?.name || "",
      regencyCode: "",
      regencyName: "",
      districtCode: "",
      districtName: "",
      villageCode: "",
      villageName: ""
    })}
  />

        <SearchableRegionSelect
    id={`${idPrefix}-regency`}
    label={t("region.regency")}
    placeholder={t("region.selectRegency")}
    options={regencies}
    valueCode={value.regencyCode}
    disabled={!value.provinceCode}
    loading={loadingRegencies}
    required={requireDistrict}
    ultraCompact={ultraCompact}
    languageOverride={languageOverride}
    onChange={(opt) => onChange({
      ...value,
      country: "Indonesia",
      regencyCode: opt?.code || "",
      regencyName: opt?.name || "",
      districtCode: "",
      districtName: "",
      villageCode: "",
      villageName: ""
    })}
  />

        <SearchableRegionSelect
    id={`${idPrefix}-district`}
    label={t("region.district")}
    placeholder={t("region.selectDistrict")}
    options={districts}
    valueCode={value.districtCode}
    disabled={!value.regencyCode}
    loading={loadingDistricts}
    required={requireDistrict}
    ultraCompact={ultraCompact}
    languageOverride={languageOverride}
    onChange={(opt) => onChange({
      ...value,
      country: "Indonesia",
      districtCode: opt?.code || "",
      districtName: opt?.name || "",
      villageCode: "",
      villageName: ""
    })}
  />

        {includeVillage ? <SearchableRegionSelect
    id={`${idPrefix}-village`}
    label={t("region.village")}
    placeholder={t("region.selectVillage")}
    options={villages}
    valueCode={value.villageCode || ""}
    disabled={!value.districtCode}
    loading={loadingVillages}
    ultraCompact={ultraCompact}
    languageOverride={languageOverride}
    onChange={(opt) => onChange({
      ...value,
      country: "Indonesia",
      villageCode: opt?.code || "",
      villageName: opt?.name || ""
    })}
  /> : null}
      </div>

      {showAddressDetails ? <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label
    htmlFor={`${idPrefix}-detail`}
    className="mb-1 block text-xs font-medium text-slate-700"
  >
              {t("region.detailAddress")}
              {requireAddressDetails ? <span className="ml-0.5 text-red-600">*</span> : null}
            </label>
            <input
    id={`${idPrefix}-detail`}
    type="text"
    required={requireAddressDetails}
    value={value.detailAddress || ""}
    onChange={(e) => onChange({ ...value, detailAddress: e.target.value })}
    placeholder="Jl. Ahmad Yani No. 12, RT 04 / RW 02"
    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
  />
          </div>

          <div>
            <label
    htmlFor={`${idPrefix}-postal`}
    className="mb-1 block text-xs font-medium text-slate-700"
  >
              {t("region.postalCode")}
            </label>
            <input
    id={`${idPrefix}-postal`}
    type="text"
    maxLength={10}
    value={value.postalCode || ""}
    onChange={(e) => onChange({ ...value, postalCode: e.target.value })}
    placeholder="72275"
    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
  />
          </div>
        </div> : null}

      {!ultraCompact && formattedPreview ? <p className="text-xs text-slate-500">
          {t("region.selectedPath")}:{" "}
          <span className="font-medium text-slate-700">{formattedPreview}</span>
        </p> : null}
    </div>;
}
export {
  IndonesiaRegionPicker,
  createEmptyIndonesiaRegion
};

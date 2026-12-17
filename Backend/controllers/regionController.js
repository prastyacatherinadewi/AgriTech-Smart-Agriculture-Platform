import {
  getTimezoneByProvinceCode,
  listAllProvinces,
  listDistrictsByRegency,
  listRegenciesByProvince,
  listVillagesByDistrict,
  resolveIndonesiaRegion
} from "../services/indonesiaRegions.js";
import { cleanString } from "../utils/sanitize.js";
async function getProvincesHandler(req, res) {
  const search = cleanString(req.query.search, 80);
  const provinces = await listAllProvinces(search);
  res.json({ provinces });
}
async function getRegenciesHandler(req, res) {
  const provinceCode = cleanString(req.query.provinceCode, 10);
  if (!provinceCode) {
    res.status(400).json({ message: "provinceCode query parameter is required." });
    return;
  }
  const search = cleanString(req.query.search, 80);
  const regencies = await listRegenciesByProvince(provinceCode, search);
  res.json({ regencies });
}
async function getDistrictsHandler(req, res) {
  const regencyCode = cleanString(req.query.regencyCode, 15);
  if (!regencyCode) {
    res.status(400).json({ message: "regencyCode query parameter is required." });
    return;
  }
  const search = cleanString(req.query.search, 80);
  const districts = await listDistrictsByRegency(regencyCode, search);
  res.json({ districts });
}
async function getVillagesHandler(req, res) {
  const districtCode = cleanString(req.query.districtCode, 20);
  if (!districtCode) {
    res.status(400).json({ message: "districtCode query parameter is required." });
    return;
  }
  const search = cleanString(req.query.search, 80);
  const villages = await listVillagesByDistrict(districtCode, search);
  res.json({ villages });
}
async function resolveRegionHandler(req, res) {
  const provinceCode = cleanString(req.query.provinceCode, 10);
  const regencyCode = cleanString(req.query.regencyCode, 15);
  const districtCode = cleanString(req.query.districtCode, 20);
  const villageCode = cleanString(req.query.villageCode, 25);
  if (!provinceCode && !regencyCode && !districtCode && !villageCode) {
    const fallbackRegion = cleanString(req.query.region, 120);
    res.json({
      resolved: null,
      timezone: getTimezoneByProvinceCode("", fallbackRegion)
    });
    return;
  }
  const resolved = await resolveIndonesiaRegion({
    provinceCode,
    regencyCode,
    districtCode,
    villageCode
  });
  if (!resolved) {
    res.status(404).json({ message: "Indonesian administrative region not found." });
    return;
  }
  res.json({ resolved });
}
export {
  getDistrictsHandler,
  getProvincesHandler,
  getRegenciesHandler,
  getVillagesHandler,
  resolveRegionHandler
};

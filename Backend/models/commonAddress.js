import { Schema } from "mongoose";
const IndonesiaRegionSchema = new Schema(
  {
    country: { type: String, trim: true, default: "Indonesia" },
    provinceCode: { type: String, trim: true, default: "" },
    provinceName: { type: String, trim: true, default: "" },
    regencyCode: { type: String, trim: true, default: "" },
    regencyName: { type: String, trim: true, default: "" },
    districtCode: { type: String, trim: true, default: "" },
    districtName: { type: String, trim: true, default: "" },
    villageCode: { type: String, trim: true, default: "" },
    villageName: { type: String, trim: true, default: "" },
    postalCode: { type: String, trim: true, default: "", maxlength: 10 },
    detailAddress: { type: String, trim: true, default: "", maxlength: 250 }
  },
  { _id: false }
);
const SavedIndonesianAddressSchema = new Schema(
  {
    id: { type: String, required: true, trim: true },
    label: { type: String, trim: true, default: "Utama", maxlength: 60 },
    recipientName: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    country: { type: String, trim: true, default: "Indonesia" },
    provinceCode: { type: String, required: true, trim: true },
    provinceName: { type: String, required: true, trim: true },
    regencyCode: { type: String, required: true, trim: true },
    regencyName: { type: String, required: true, trim: true },
    districtCode: { type: String, required: true, trim: true },
    districtName: { type: String, required: true, trim: true },
    villageCode: { type: String, trim: true, default: "" },
    villageName: { type: String, trim: true, default: "" },
    postalCode: { type: String, trim: true, default: "", maxlength: 10 },
    detailAddress: { type: String, required: true, trim: true, maxlength: 250 },
    isDefault: { type: Boolean, default: false }
  },
  { _id: false }
);
function formatIndonesiaRegionLabel(loc) {
  if (!loc) return "";
  const parts = [
    loc.districtName ? `Kec. ${loc.districtName}` : "",
    loc.regencyName || "",
    loc.provinceName || ""
  ].filter(Boolean);
  return parts.join(", ");
}
export {
  IndonesiaRegionSchema,
  SavedIndonesianAddressSchema,
  formatIndonesiaRegionLabel
};

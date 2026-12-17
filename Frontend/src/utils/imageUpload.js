const ALLOWED_IMAGE_MIME = /* @__PURE__ */ new Set(["image/png", "image/jpeg", "image/webp"]);
const ALLOWED_DOC_MIME = /* @__PURE__ */ new Set(["application/pdf", "image/png", "image/jpeg", "image/webp"]);
async function readCompressedImageFile(file, maxDimension = 900) {
  if (!ALLOWED_IMAGE_MIME.has(file.type)) {
    throw new Error("Please upload a PNG, JPEG, or WEBP image file.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image file must be smaller than 5 MB.");
  }
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const output = canvas.toDataURL("image/jpeg", 0.82);
      resolve(output);
    };
    img.onerror = () => reject(new Error("Unable to process uploaded image."));
    img.src = dataUrl;
  });
}
async function readCertificateFile(file) {
  if (!ALLOWED_DOC_MIME.has(file.type)) {
    throw new Error("Certificate must be a PDF, PNG, JPEG, or WEBP file.");
  }
  if (file.size > 1.8 * 1024 * 1024) {
    throw new Error("Supporting document must be smaller than 1.8 MB.");
  }
  if (file.type.startsWith("image/")) {
    return readCompressedImageFile(file, 1200);
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read supporting document."));
    reader.readAsDataURL(file);
  });
}
export {
  readCertificateFile,
  readCompressedImageFile
};

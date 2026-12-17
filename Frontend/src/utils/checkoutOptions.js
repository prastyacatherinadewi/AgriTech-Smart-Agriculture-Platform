const INDONESIAN_SHIPPING_OPTIONS = [
  {
    code: "agritech_local",
    nameEn: "AgriTech Regional Farm Courier",
    nameId: "Kurir Pertanian Lokal AgriTech",
    etaEn: "1–2 business days (estimated)",
    etaId: "1–2 hari kerja (estimasi)",
    fee: 12e3,
    noteEn: "Estimated flat regional agricultural delivery rate (same/neighboring province).",
    noteId: "Tarif estimasi datar kurir hasil tani regional (antar kota/provinsi terdekat)."
  },
  {
    code: "sicepat_reg",
    nameEn: "SiCepat REG",
    nameId: "SiCepat REG",
    etaEn: "2–4 business days (estimated)",
    etaId: "2–4 hari kerja (estimasi)",
    fee: 16e3,
    noteEn: "Estimated flat national regular rate (non-API simulated tariff).",
    noteId: "Tarif estimasi reguler nasional (bukan tarif live API ekspedisi)."
  },
  {
    code: "jne_reg",
    nameEn: "JNE Reguler",
    nameId: "JNE Reguler",
    etaEn: "2–4 business days (estimated)",
    etaId: "2–4 hari kerja (estimasi)",
    fee: 18e3,
    noteEn: "Estimated flat national regular parcel rate.",
    noteId: "Tarif estimasi pengiriman paket reguler seluruh Indonesia."
  },
  {
    code: "jnt_ez",
    nameEn: "J&T Express EZ",
    nameId: "J&T Express EZ",
    etaEn: "2–3 business days (estimated)",
    etaId: "2–3 hari kerja (estimasi)",
    fee: 2e4,
    noteEn: "Estimated flat express parcel rate for perishable & farm goods.",
    noteId: "Tarif estimasi pengiriman cepat untuk produk segar dan sarana tani."
  },
  {
    code: "pos_kilat",
    nameEn: "Pos Indonesia Kilat Khusus",
    nameId: "Pos Indonesia Kilat Khusus",
    etaEn: "3–5 business days (estimated)",
    etaId: "3–5 hari kerja (estimasi)",
    fee: 15e3,
    noteEn: "Estimated flat rate with broad sub-district (Kecamatan/Desa) reach.",
    noteId: "Tarif estimasi dengan jangkauan hingga kecamatan dan desa di seluruh Indonesia."
  }
];
const INDONESIAN_PAYMENT_OPTIONS = [
  {
    code: "bank_bca_va",
    nameEn: "Bank Transfer / Virtual Account BCA",
    nameId: "Transfer Bank / Virtual Account BCA",
    summaryEn: "Manual / simulated confirmation via BCA Virtual Account",
    summaryId: "Konfirmasi manual / simulasi via Virtual Account BCA",
    instructionEn: "Simulated BCA VA: 3901-0812-0000-4521 (a.n. AgriTech Marketplace Nusantara). Order awaits seller/manual transfer confirmation.",
    instructionId: "Simulasi VA BCA: 3901-0812-0000-4521 (a.n. AgriTech Marketplace Nusantara). Pesanan menunggu konfirmasi transfer manual.",
    badgeEn: "Manual / Simulated",
    badgeId: "Simulasi / Manual"
  },
  {
    code: "bank_bri_va",
    nameEn: "Bank Transfer / Virtual Account BRI",
    nameId: "Transfer Bank / Virtual Account BRI",
    summaryEn: "Manual / simulated confirmation via BRI BRIVA",
    summaryId: "Konfirmasi manual / simulasi via BRI BRIVA",
    instructionEn: "Simulated BRIVA: 8881-0092-1140-7720 (a.n. AgriTech Marketplace Nusantara). Save transfer proof or reference note below.",
    instructionId: "Simulasi BRIVA: 8881-0092-1140-7720 (a.n. AgriTech Marketplace Nusantara). Simpan bukti transfer atau catatan referensi di bawah.",
    badgeEn: "Manual / Simulated",
    badgeId: "Simulasi / Manual"
  },
  {
    code: "bank_mandiri_va",
    nameEn: "Bank Transfer / Virtual Account Mandiri",
    nameId: "Transfer Bank / Virtual Account Mandiri",
    summaryEn: "Manual / simulated confirmation via Mandiri VA",
    summaryId: "Konfirmasi manual / simulasi via Mandiri VA",
    instructionEn: "Simulated Mandiri VA: 8902-2000-5190-3301 (a.n. AgriTech Marketplace Nusantara). Seller confirms order after checking transfer note.",
    instructionId: "Simulasi VA Mandiri: 8902-2000-5190-3301 (a.n. AgriTech Marketplace Nusantara). Penjual mengonfirmasi pesanan setelah cek catatan transfer.",
    badgeEn: "Manual / Simulated",
    badgeId: "Simulasi / Manual"
  },
  {
    code: "ewallet_qris",
    nameEn: "E-Wallet / QRIS Indonesia (GoPay, OVO, DANA, ShopeePay)",
    nameId: "E-Wallet / QRIS Indonesia (GoPay, OVO, DANA, ShopeePay)",
    summaryEn: "Simulated e-wallet / QRIS confirmation (no live payment gateway)",
    summaryId: "Simulasi konfirmasi dompet digital / QRIS (bukan payment gateway live)",
    instructionEn: "Simulated QRIS Merchant ID: ID1020304050607 (AgriTech Indonesia). Payment status is recorded as Awaiting Confirmation.",
    instructionId: "Simulasi ID Merchant QRIS: ID1020304050607 (AgriTech Indonesia). Status pembayaran dicatat sebagai Menunggu Konfirmasi.",
    badgeEn: "Manual / Simulated",
    badgeId: "Simulasi / Manual"
  },
  {
    code: "cod_manual",
    nameEn: "Cash on Delivery (COD / Bayar di Tempat)",
    nameId: "Bayar di Tempat (COD / Tunai saat Terima)",
    summaryEn: "Pay in cash in Rupiah directly to courier upon delivery",
    summaryId: "Bayar tunai dalam Rupiah langsung kepada kurir saat paket tiba",
    instructionEn: "Prepare exact Rupiah cash when the courier arrives at your Indonesian shipping address.",
    instructionId: "Siapkan uang tunai Rupiah sesuai total tagihan saat kurir tiba di alamat pengiriman Anda.",
    badgeEn: "Pay on Delivery",
    badgeId: "Bayar saat Terima"
  }
];
function getShippingOption(code) {
  return INDONESIAN_SHIPPING_OPTIONS.find((opt) => opt.code === code) || INDONESIAN_SHIPPING_OPTIONS[0];
}
function getPaymentOption(code) {
  return INDONESIAN_PAYMENT_OPTIONS.find((opt) => opt.code === code) || INDONESIAN_PAYMENT_OPTIONS[0];
}
export {
  INDONESIAN_PAYMENT_OPTIONS,
  INDONESIAN_SHIPPING_OPTIONS,
  getPaymentOption,
  getShippingOption
};

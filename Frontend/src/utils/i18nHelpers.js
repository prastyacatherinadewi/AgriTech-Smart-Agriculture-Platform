const WEATHER_CONDITION_MAP_ID = {
  clear: "Cerah",
  "clear sky": "Langit Cerah",
  sunny: "Cerah",
  "sunny intervals": "Cerah Berawan",
  "few clouds": "Cerah Berawan",
  "partly cloudy": "Berawan Sebagian",
  "scattered clouds": "Berawan Tersebar",
  "broken clouds": "Berawan Tebal",
  "overcast clouds": "Mendung",
  clouds: "Berawan",
  cloudy: "Berawan",
  "warm tropical breeze": "Angin Tropis Hangat",
  "coastal breeze": "Angin Pesisir Cerah",
  drizzle: "Gerimis",
  "light intensity drizzle": "Gerimis Ringan",
  "heavy intensity drizzle": "Gerimis Lebat",
  "light rain": "Hujan Ringan",
  "light showers": "Hujan Ringan Lokal",
  "moderate rain": "Hujan Sedang",
  "heavy intensity rain": "Hujan Lebat",
  "very heavy rain": "Hujan Sangat Lebat",
  "extreme rain": "Hujan Ekstrem",
  "freezing rain": "Hujan Dingin",
  "light intensity shower rain": "Hujan Rintik",
  "shower rain": "Hujan Deras Singkat",
  "heavy intensity shower rain": "Hujan Deras Lebat",
  rain: "Hujan",
  thunderstorm: "Badai Petir",
  "thunderstorm with light rain": "Badai Petir & Hujan Ringan",
  "thunderstorm with rain": "Badai Petir & Hujan",
  "thunderstorm with heavy rain": "Badai Petir & Hujan Lebat",
  "light thunderstorm": "Badai Petir Ringan",
  "heavy thunderstorm": "Badai Petir Kuat",
  mist: "Berkabut Tipis",
  haze: "Kabut Asap Tipis",
  fog: "Berkabut",
  smoke: "Berasap",
  dust: "Berdebu",
  squalls: "Angin Kencang",
  tornado: "Angin Puting Beliung"
};
const WEATHER_CONDITION_MAP_EN = {
  clear: "Clear",
  "clear sky": "Clear Sky",
  sunny: "Sunny",
  "sunny intervals": "Sunny Intervals",
  "few clouds": "Few Clouds",
  "partly cloudy": "Partly Cloudy",
  "scattered clouds": "Scattered Clouds",
  "broken clouds": "Broken Clouds",
  "overcast clouds": "Overcast Clouds",
  clouds: "Cloudy",
  cloudy: "Cloudy",
  "warm tropical breeze": "Warm Tropical Breeze",
  "coastal breeze": "Coastal Breeze",
  drizzle: "Drizzle",
  "light intensity drizzle": "Light Drizzle",
  "heavy intensity drizzle": "Heavy Drizzle",
  "light rain": "Light Rain",
  "light showers": "Light Showers",
  "moderate rain": "Moderate Rain",
  "heavy intensity rain": "Heavy Rain",
  "very heavy rain": "Very Heavy Rain",
  "extreme rain": "Extreme Rain",
  "freezing rain": "Freezing Rain",
  "light intensity shower rain": "Light Shower Rain",
  "shower rain": "Shower Rain",
  "heavy intensity shower rain": "Heavy Shower Rain",
  rain: "Rain",
  thunderstorm: "Thunderstorm",
  "thunderstorm with light rain": "Thunderstorm & Light Rain",
  "thunderstorm with rain": "Thunderstorm with Rain",
  "thunderstorm with heavy rain": "Thunderstorm & Heavy Rain",
  "light thunderstorm": "Light Thunderstorm",
  "heavy thunderstorm": "Heavy Thunderstorm",
  mist: "Mist",
  haze: "Haze",
  fog: "Fog",
  smoke: "Smoke",
  dust: "Dust",
  squalls: "Squalls",
  tornado: "Tornado"
};
function toTitleCase(input) {
  return input.trim().split(/\s+/).map((word) => word ? word[0].toUpperCase() + word.slice(1).toLowerCase() : "").join(" ");
}
function translateWeatherCondition(condition, lang) {
  const raw = (condition || "").trim();
  if (!raw) return lang === "id" ? "Cerah" : "Clear";
  const normalized = raw.toLowerCase();
  if (lang === "id") {
    return WEATHER_CONDITION_MAP_ID[normalized] || toTitleCase(raw);
  }
  return WEATHER_CONDITION_MAP_EN[normalized] || toTitleCase(raw);
}
const WEEKDAY_MAP = {
  mon: { en: "Mon", id: "Sen" },
  monday: { en: "Mon", id: "Sen" },
  sen: { en: "Mon", id: "Sen" },
  senin: { en: "Mon", id: "Sen" },
  tue: { en: "Tue", id: "Sel" },
  tuesday: { en: "Tue", id: "Sel" },
  sel: { en: "Tue", id: "Sel" },
  selasa: { en: "Tue", id: "Sel" },
  wed: { en: "Wed", id: "Rab" },
  wednesday: { en: "Wed", id: "Rab" },
  rab: { en: "Wed", id: "Rab" },
  rabu: { en: "Wed", id: "Rab" },
  thu: { en: "Thu", id: "Kam" },
  thursday: { en: "Thu", id: "Kam" },
  kam: { en: "Thu", id: "Kam" },
  kamis: { en: "Thu", id: "Kam" },
  fri: { en: "Fri", id: "Jum" },
  friday: { en: "Fri", id: "Jum" },
  jum: { en: "Fri", id: "Jum" },
  jumat: { en: "Fri", id: "Jum" },
  sat: { en: "Sat", id: "Sab" },
  saturday: { en: "Sat", id: "Sab" },
  sab: { en: "Sat", id: "Sab" },
  sabtu: { en: "Sat", id: "Sab" },
  sun: { en: "Sun", id: "Min" },
  sunday: { en: "Sun", id: "Min" },
  min: { en: "Sun", id: "Min" },
  minggu: { en: "Sun", id: "Min" }
};
function translateWeekdayShort(dayLabel, lang) {
  const key = (dayLabel || "").trim().toLowerCase();
  if (!key) return "";
  const hit = WEEKDAY_MAP[key];
  if (hit) return hit[lang];
  const prefix = key.slice(0, 3);
  if (WEEKDAY_MAP[prefix]) return WEEKDAY_MAP[prefix][lang];
  return (dayLabel || "").slice(0, 3);
}
const EXACT_SERVER_MESSAGES_ID = {
  "Invalid credentials.": "Email/nama pengguna atau kata sandi tidak valid.",
  "Email or username and password are required.": "Email atau nama pengguna dan kata sandi wajib diisi.",
  "Please provide a valid email address.": "Silakan masukkan alamat email yang valid.",
  "Password must be at least 6 characters.": "Kata sandi minimal 6 karakter.",
  "Username must be at least 3 characters (letters, numbers, dot, underscore, or hyphen).": "Nama pengguna minimal 3 karakter (huruf, angka, titik, garis bawah, atau tanda hubung).",
  "An account with this email or username already exists.": "Akun dengan email atau nama pengguna tersebut sudah terdaftar.",
  "This account has been deactivated by an administrator.": "Akun ini telah dinonaktifkan oleh administrator.",
  "Authentication required.": "Autentikasi diperlukan. Silakan masuk terlebih dahulu.",
  "Authentication token is required.": "Token autentikasi diperlukan. Silakan masuk kembali.",
  "Invalid authentication token.": "Token autentikasi tidak valid. Silakan masuk kembali.",
  "Your session has expired. Please log in again.": "Sesi Anda telah berakhir. Silakan masuk kembali.",
  "Your session expired. Please sign in again.": "Sesi Anda telah berakhir. Silakan masuk kembali.",
  "Authentication failed or session expired.": "Autentikasi gagal atau sesi telah berakhir.",
  "Access forbidden: insufficient role permissions.": "Akses ditolak: peran akun Anda tidak memiliki izin untuk aksi ini.",
  "Access forbidden: required permission not granted.": "Akses ditolak: izin yang diperlukan tidak tersedia.",
  "Access forbidden: you do not have permission to access another user record.": "Akses ditolak: Anda tidak memiliki izin mengakses data pengguna lain.",
  "You do not have permission to perform this action.": "Anda tidak memiliki izin untuk melakukan tindakan ini.",
  "Cross-site request validation failed.": "Validasi permintaan lintas situs gagal.",
  "Invalid request payload format.": "Format data permintaan tidak valid.",
  "Invalid resource identifier.": "Identitas data tidak valid.",
  "Requested resource not found.": "Data yang diminta tidak ditemukan.",
  "Database connection is unavailable. Please try again in a moment.": "Koneksi database sedang tidak tersedia. Silakan coba beberapa saat lagi.",
  "Database service is unavailable. Please verify your MongoDB connection.": "Layanan database tidak tersedia. Periksa koneksi MongoDB Anda.",
  "Database initialization failed. Please check MongoDB configuration.": "Inisialisasi database gagal. Periksa konfigurasi MongoDB Anda.",
  "Server returned an unexpected response format instead of JSON. Please verify the API connection.": "Server mengembalikan format respons yang tidak diharapkan. Periksa koneksi API.",
  "Request timed out while contacting the server. Please try again.": "Permintaan habis waktu saat menghubungi server. Silakan coba lagi.",
  "Unable to reach the AgriTech backend server. Please check your connection.": "Tidak dapat menghubungi server backend AgriTech. Periksa koneksi Anda.",
  "A server error occurred. Please try again shortly.": "Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.",
  "Request failed.": "Permintaan gagal diproses.",
  "Only verified agricultural consultants can access this workspace.": "Hanya konsultan pertanian terverifikasi yang dapat mengakses ruang kerja ini.",
  "Your consultant privileges have been suspended by an administrator.": "Hak akses konsultan Anda sedang ditangguhkan oleh administrator.",
  "Post title must be at least 3 characters.": "Judul diskusi minimal 3 karakter.",
  "Post content must be at least 5 characters.": "Isi diskusi minimal 5 karakter.",
  "Please select a valid forum category.": "Silakan pilih kategori forum yang valid.",
  "Invalid post ID.": "ID diskusi tidak valid.",
  "Comment text is required.": "Teks komentar wajib diisi.",
  "Forum post not found.": "Topik diskusi tidak ditemukan.",
  "Forum post deleted.": "Topik diskusi berhasil dihapus.",
  "Cart is empty.": "Keranjang belanja kosong.",
  "Invalid shipping address.": "Alamat pengiriman tidak valid.",
  "Please select Province, Regency/City, and District in Indonesia.": "Silakan pilih Provinsi, Kabupaten/Kota, dan Kecamatan di Indonesia.",
  "Selected Indonesian location was not found.": "Wilayah Indonesia yang dipilih tidak ditemukan.",
  "Invalid farmId parameter.": "Parameter ID lahan tidak valid.",
  "Farm plot not found.": "Data lahan tidak ditemukan.",
  "You do not have access to this farm plot weather.": "Anda tidak memiliki akses ke cuaca lahan ini.",
  "Notification not found.": "Notifikasi tidak ditemukan.",
  "Notification deleted.": "Notifikasi dihapus.",
  "User account not found.": "Akun pengguna tidak ditemukan.",
  "Initial admin already exists. Public admin provisioning is locked.": "Administrator awal sudah ada. Penyediaan admin publik telah dikunci.",
  "Invalid initial admin bootstrap passcode.": "Kode pengaman penyediaan admin tidak valid.",
  "A valid full name is required.": "Nama lengkap yang valid wajib diisi.",
  "You are already a verified Farmer.": "Akun Anda sudah terverifikasi sebagai Petani.",
  "You already have a pending farmer application under review.": "Anda sudah memiliki pengajuan petani yang sedang ditinjau.",
  "Farmer application not found.": "Pengajuan petani tidak ditemukan.",
  "This farmer application has already been processed.": "Pengajuan petani ini sudah diproses sebelumnya.",
  "Please provide a reason for rejection or revision.": "Silakan isi alasan penolakan atau permintaan revisi.",
  "Consultation not found.": "Data konsultasi tidak ditemukan.",
  "Please select a verified consultant.": "Silakan pilih konsultan terverifikasi.",
  "Selected consultant is not currently available.": "Konsultan yang dipilih sedang tidak tersedia.",
  "Topic and question are required.": "Topik dan pertanyaan wajib diisi.",
  "Message text or image attachment is required.": "Isi pesan atau lampiran gambar wajib diisi.",
  "Rating must be between 1 and 5.": "Penilaian harus bernilai antara 1 hingga 5.",
  "Current password is required to set a new password.": "Kata sandi saat ini wajib diisi untuk mengganti kata sandi.",
  "Current password is incorrect.": "Kata sandi saat ini tidak sesuai.",
  "Expected harvest date must be on or after the planting date.": "Perkiraan tanggal panen harus sama dengan atau setelah tanggal tanam.",
  "Allocated crop area cannot exceed the selected farm total area.": "Luas alokasi tanaman tidak boleh melebihi total luas lahan yang dipilih.",
  "Invalid planting date.": "Tanggal tanam tidak valid.",
  "Invalid expected harvest date.": "Perkiraan tanggal panen tidak valid.",
  "Invalid allocated crop area.": "Luas alokasi tanaman tidak valid.",
  "Cancelled orders cannot be reopened.": "Pesanan yang telah dibatalkan tidak dapat dibuka kembali.",
  "Delivered orders cannot be modified or cancelled.": "Pesanan yang sudah selesai dikirim tidak dapat diubah atau dibatalkan."
};
function translateServerMessage(message, lang) {
  const trimmed = (message || "").trim();
  if (!trimmed || lang === "en") return trimmed;
  if (EXACT_SERVER_MESSAGES_ID[trimmed]) {
    return EXACT_SERVER_MESSAGES_ID[trimmed];
  }
  const insufficientStockMatch = /^Insufficient stock for (.+?)\.?$/i.exec(trimmed);
  if (insufficientStockMatch) {
    return `Stok tidak mencukupi untuk produk "${insufficientStockMatch[1]}".`;
  }
  const productNotFoundMatch = /^Product (.+?) not found\.?$/i.exec(trimmed);
  if (productNotFoundMatch) {
    return `Produk "${productNotFoundMatch[1]}" tidak ditemukan.`;
  }
  if (/^Account no longer exists\.?$/i.test(trimmed)) {
    return "Akun tidak ditemukan lagi di sistem.";
  }
  if (/^Your session expired/i.test(trimmed) || /TokenExpiredError/i.test(trimmed)) {
    return "Sesi Anda telah berakhir. Silakan masuk kembali.";
  }
  if (/^Invalid (request|ID|parameter)/i.test(trimmed)) {
    return "Data atau parameter permintaan tidak valid.";
  }
  if (/must be at least (\d+) characters/i.test(trimmed)) {
    const minChars = /(\d+)/.exec(trimmed)?.[1] || "";
    return `Input harus memiliki minimal ${minChars} karakter.`;
  }
  if (/is required\.?$/i.test(trimmed)) {
    return "Semua bidang wajib harus diisi dengan lengkap.";
  }
  if (/not found\.?$/i.test(trimmed)) {
    return "Data yang diminta tidak ditemukan.";
  }
  if (/already exists\.?$/i.test(trimmed)) {
    return "Data yang dimasukkan sudah terdaftar.";
  }
  return trimmed;
}
export {
  translateServerMessage,
  translateWeatherCondition,
  translateWeekdayShort
};

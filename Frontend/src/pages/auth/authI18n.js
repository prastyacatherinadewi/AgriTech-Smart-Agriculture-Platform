function pickMessage(msg, lang) {
  if (!msg) return "";
  return lang === "id" ? msg.id : msg.en;
}
function mapAuthServerError(rawMessage, fallback) {
  const msg = (rawMessage || "").trim();
  if (!msg) return fallback;
  const lower = msg.toLowerCase();
  if (lower.includes("invalid credentials") || lower.includes("invalid email or password") || lower.includes("incorrect password") || lower.includes("user not found")) {
    return {
      en: "Invalid email/username or password.",
      id: "Email/nama pengguna atau kata sandi salah."
    };
  }
  if (lower.includes("suspended") || lower.includes("inactive") || lower.includes("deactivated")) {
    return {
      en: "Your account is currently suspended or inactive.",
      id: "Akun Anda saat ini ditangguhkan atau tidak aktif."
    };
  }
  if (lower.includes("username is already taken") || lower.includes("username already")) {
    return {
      en: "Username is already taken. Please choose another.",
      id: "Nama pengguna sudah digunakan. Silakan pilih yang lain."
    };
  }
  if (lower.includes("already registered") || lower.includes("email is already") || lower.includes("duplicate")) {
    return {
      en: "Email or username is already registered.",
      id: "Email atau nama pengguna sudah terdaftar."
    };
  }
  if (lower.includes("do not match") || lower.includes("mismatch")) {
    return {
      en: "Password and confirmation password do not match.",
      id: "Kata sandi dan konfirmasi kata sandi tidak cocok."
    };
  }
  if (lower.includes("at least 8")) {
    return {
      en: "Password must be at least 8 characters.",
      id: "Kata sandi minimal 8 karakter."
    };
  }
  if (lower.includes("valid email")) {
    return {
      en: "Please enter a valid email address.",
      id: "Masukkan alamat email yang valid."
    };
  }
  if (lower.includes("passcode")) {
    return {
      en: "Invalid bootstrap passcode.",
      id: "Kode pengaman awal tidak valid."
    };
  }
  if (lower.includes("already claimed") || lower.includes("admin already")) {
    return {
      en: "Initial administrator has already been provisioned.",
      id: "Administrator awal sudah pernah dibuat."
    };
  }
  if (lower.includes("database") || lower.includes("mongodb") || lower.includes("unavailable") || lower.includes("network") || lower.includes("failed to fetch")) {
    return {
      en: "Database or server connection unavailable. Please try again.",
      id: "Koneksi server atau database tidak tersedia. Silakan coba lagi."
    };
  }
  if (lower.includes("session expired")) {
    return {
      en: "Your session expired. Please sign in again.",
      id: "Sesi Anda telah berakhir. Silakan masuk kembali."
    };
  }
  return { en: msg, id: msg };
}
export {
  mapAuthServerError,
  pickMessage
};

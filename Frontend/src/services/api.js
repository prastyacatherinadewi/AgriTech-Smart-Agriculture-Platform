import axios from "axios";
import { translateServerMessage } from "../utils/i18nHelpers";
let memoryAuthToken = null;
let unauthorizedHandler = null;
let activeApiLanguage = (() => {
  try {
    return window.localStorage.getItem("agritech_language") === "id" ? "id" : "en";
  } catch {
    return "en";
  }
})();
function setActiveApiLanguage(lang) {
  activeApiLanguage = lang;
}
function setInMemoryToken(token) {
  memoryAuthToken = token;
}
function getInMemoryToken() {
  return memoryAuthToken;
}
function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}
const rawBaseUrl = import.meta.env.VITE_API_URL?.trim() || "/api";
const normalizedBaseUrl = rawBaseUrl.endsWith("/") ? rawBaseUrl.slice(0, -1) : rawBaseUrl;
const apiClient = axios.create({
  baseURL: normalizedBaseUrl,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    "X-Requested-With": "XMLHttpRequest"
  },
  timeout: 15e3
});
apiClient.interceptors.request.use((config) => {
  if (memoryAuthToken) {
    config.headers.Authorization = `Bearer ${memoryAuthToken}`;
  }
  return config;
});
apiClient.interceptors.response.use(
  (response) => {
    if (response.data === null || typeof response.data !== "object" || Array.isArray(response.data)) {
      return Promise.reject(
        new Error(
          translateServerMessage(
            "Server returned an unexpected response format instead of JSON. Please verify the API connection.",
            activeApiLanguage
          )
        )
      );
    }
    return response;
  },
  (error) => {
    const status = error?.response?.status;
    const config = error?.config || {};
    const url = String(config.url || "");
    const serverMessage = error?.response?.data?.message;
    if (status === 401 && !config.silentUnauthorized && !url.includes("/auth/login") && !url.includes("/auth/register") && !url.includes("/auth/setup-admin")) {
      setInMemoryToken(null);
      if (unauthorizedHandler) {
        unauthorizedHandler(
          translateServerMessage(
            serverMessage || "Your session expired. Please sign in again.",
            activeApiLanguage
          )
        );
      }
    }
    if (!error?.response) {
      const isTimeout = error?.code === "ECONNABORTED";
      return Promise.reject(
        new Error(
          translateServerMessage(
            isTimeout ? "Request timed out while contacting the server. Please try again." : "Unable to reach the AgriTech backend server. Please check your connection.",
            activeApiLanguage
          )
        )
      );
    }
    let message = "Request failed.";
    if (typeof serverMessage === "string" && serverMessage.trim()) {
      message = serverMessage;
    } else if (status === 503) {
      message = "Database service is unavailable. Please verify your MongoDB connection.";
    } else if (status && status >= 500) {
      message = "A server error occurred. Please try again shortly.";
    } else if (status === 401) {
      message = "Authentication failed or session expired.";
    } else if (status === 403) {
      message = "You do not have permission to perform this action.";
    }
    return Promise.reject(new Error(translateServerMessage(message, activeApiLanguage)));
  }
);
async function apiRequest(path, options = {}) {
  const config = {
    url: path,
    method: options.method || "GET",
    headers: options.headers,
    silentUnauthorized: options.silentUnauthorized
  };
  if (options.body !== void 0) {
    config.data = typeof options.body === "string" ? JSON.parse(options.body) : options.body;
  }
  const response = await apiClient.request(config);
  return response.data;
}
export {
  apiClient,
  apiRequest,
  getInMemoryToken,
  setActiveApiLanguage,
  setInMemoryToken,
  setUnauthorizedHandler
};

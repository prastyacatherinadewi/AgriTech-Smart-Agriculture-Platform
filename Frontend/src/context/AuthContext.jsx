import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react";
import {
  apiRequest,
  setInMemoryToken,
  setUnauthorizedHandler
} from "../services/api";
const VALID_ROLES = ["admin", "farmer", "user"];
function validateAndNormalizeUser(rawUser) {
  if (!rawUser || typeof rawUser !== "object" || Array.isArray(rawUser)) {
    throw new Error("Authentication response is missing valid user account details.");
  }
  const candidate = rawUser;
  const resolvedId = typeof candidate.id === "string" && candidate.id.trim() ? candidate.id.trim() : typeof candidate._id === "string" && candidate._id.trim() ? candidate._id.trim() : "";
  const rawRole = typeof candidate.role === "string" ? candidate.role.trim().toLowerCase() : "";
  if (!VALID_ROLES.includes(rawRole)) {
    throw new Error("Account role is missing or invalid. Please contact an administrator.");
  }
  if (!resolvedId || typeof candidate.email !== "string" || !candidate.email.trim()) {
    throw new Error("User profile returned by the server is incomplete.");
  }
  const normalizedRole = rawRole;
  const fallbackPerm = normalizedRole === "admin" ? "admin" : normalizedRole === "farmer" ? "farmer" : "buyer";
  const permissions = Array.isArray(candidate.permissions) && candidate.permissions.length > 0 ? candidate.permissions.filter((p) => typeof p === "string") : [fallbackPerm];
  return {
    ...candidate,
    id: resolvedId,
    name: typeof candidate.name === "string" && candidate.name.trim() ? candidate.name : "AgriTech Member",
    email: candidate.email.trim(),
    username: typeof candidate.username === "string" && candidate.username.trim() ? candidate.username.trim() : candidate.email.split("@")[0],
    role: normalizedRole,
    permissions,
    isActive: candidate.isActive ?? true,
    farmerStatus: candidate.farmerStatus || (normalizedRole === "farmer" ? "approved" : "not_applied"),
    consultantStatus: candidate.consultantStatus || "not_applied",
    isConsultant: Boolean(candidate.isConsultant)
  };
}
function parseAuthResponse(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error("Invalid login response format received from the server.");
  }
  const payload = raw;
  const rawToken = payload.data?.token ?? payload.token;
  const rawUser = payload.data?.user ?? payload.user;
  if (typeof rawToken !== "string" || !rawToken.trim()) {
    throw new Error("Authentication response did not include a valid access token.");
  }
  const user = validateAndNormalizeUser(rawUser);
  return { token: rawToken.trim(), user };
}
function parseProfileResponse(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error("Invalid profile response received from the server.");
  }
  const payload = raw;
  const rawUser = payload.data?.user ?? payload.user;
  return validateAndNormalizeUser(rawUser);
}
const AuthContext = createContext(null);
function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authInitializing, setAuthInitializing] = useState(true);
  const [sessionNotice, setSessionNotice] = useState("");
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [notificationSyncTick, setNotificationSyncTick] = useState(0);
  const [cart, setCart] = useState([]);
  const applySession = useCallback((token, nextUser) => {
    if (token) {
      setInMemoryToken(token);
    }
    setUser(nextUser);
    setSessionNotice("");
  }, []);
  const refreshUnreadCount = useCallback(async () => {
    try {
      const res = await apiRequest("/notifications");
      setUnreadNotifications(res.unreadCount || 0);
    } catch {
    }
  }, []);
  useEffect(() => {
    setUnauthorizedHandler((reason) => {
      setInMemoryToken(null);
      setUser(null);
      setCart([]);
      setUnreadNotifications(0);
      setSessionNotice(reason || "Your session expired. Please sign in again.");
    });
    return () => setUnauthorizedHandler(null);
  }, []);
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiRequest("/auth/me", {
          silentUnauthorized: true
        });
        if (!active) return;
        const restoredUser = parseProfileResponse(res);
        setUser(restoredUser);
      } catch {
        if (!active) return;
        setInMemoryToken(null);
        setUser(null);
      } finally {
        if (active) {
          setAuthInitializing(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!user) return;
    void refreshUnreadCount();
    const triggerSync = () => {
      void refreshUnreadCount();
      setNotificationSyncTick((prev) => prev + 1);
    };
    let eventSource = null;
    if (typeof window !== "undefined" && "EventSource" in window) {
      try {
        const rawBaseUrl = import.meta.env.VITE_API_URL?.trim() || "/api";
        const baseUrl = rawBaseUrl.endsWith("/") ? rawBaseUrl.slice(0, -1) : rawBaseUrl;
        eventSource = new EventSource(`${baseUrl}/notifications/stream`, {
          withCredentials: true
        });
        eventSource.addEventListener("connected", (event) => {
          try {
            const parsed = JSON.parse(event.data || "{}");
            if (typeof parsed.unreadCount === "number") {
              setUnreadNotifications(parsed.unreadCount);
            }
          } catch {
          }
        });
        eventSource.addEventListener("created", () => {
          triggerSync();
        });
        eventSource.addEventListener("sync", () => {
          triggerSync();
        });
      } catch {
      }
    }
    const pollInterval = window.setInterval(() => {
      triggerSync();
    }, 25e3);
    const handleFocus = () => {
      triggerSync();
    };
    window.addEventListener("focus", handleFocus);
    return () => {
      if (eventSource) {
        eventSource.close();
      }
      window.clearInterval(pollInterval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [user, refreshUnreadCount]);
  const clearSessionNotice = useCallback(() => {
    setSessionNotice("");
  }, []);
  const login = useCallback(
    async (identifier, password) => {
      const raw = await apiRequest("/auth/login", {
        method: "POST",
        body: { identifier, password }
      });
      const { token, user: validUser } = parseAuthResponse(raw);
      applySession(token, validUser);
      return validUser;
    },
    [applySession]
  );
  const register = useCallback(
    async (payload) => {
      const raw = await apiRequest("/auth/register", {
        method: "POST",
        body: payload
      });
      const { token, user: validUser } = parseAuthResponse(raw);
      applySession(token, validUser);
      return validUser;
    },
    [applySession]
  );
  const setupAdmin = useCallback(
    async (payload) => {
      const raw = await apiRequest("/auth/setup-admin", {
        method: "POST",
        body: payload
      });
      const { token, user: validUser } = parseAuthResponse(raw);
      applySession(token, validUser);
      return validUser;
    },
    [applySession]
  );
  const refreshProfile = useCallback(async () => {
    const raw = await apiRequest("/auth/me");
    const validUser = parseProfileResponse(raw);
    setUser(validUser);
  }, []);
  const updateUserLocal = useCallback((nextUser) => {
    const validUser = validateAndNormalizeUser(nextUser);
    setUser(validUser);
  }, []);
  const logout = useCallback(async () => {
    try {
      await apiRequest("/auth/logout", { method: "POST", silentUnauthorized: true });
    } catch {
    }
    setInMemoryToken(null);
    setUser(null);
    setCart([]);
    setUnreadNotifications(0);
    setSessionNotice("");
  }, []);
  const addToCart = useCallback((product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product._id === product._id);
      if (existing) {
        const nextQty = Math.min(product.stockQuantity, existing.quantity + quantity);
        return prev.map(
          (item) => item.product._id === product._id ? { ...item, product, quantity: nextQty } : item
        );
      }
      return [...prev, { product, quantity: Math.min(product.stockQuantity, quantity) }];
    });
  }, []);
  const updateCartQuantity = useCallback((productId, quantity) => {
    setCart(
      (prev) => prev.map(
        (item) => item.product._id === productId ? { ...item, quantity: Math.max(0, Math.min(item.product.stockQuantity, quantity)) } : item
      ).filter((item) => item.quantity > 0)
    );
  }, []);
  const removeFromCart = useCallback((productId) => {
    setCart((prev) => prev.filter((item) => item.product._id !== productId));
  }, []);
  const removeItemsFromCart = useCallback((productIds) => {
    const idSet = new Set(productIds);
    setCart((prev) => prev.filter((item) => !idSet.has(item.product._id)));
  }, []);
  const clearCart = useCallback(() => {
    setCart([]);
  }, []);
  const authValue = useMemo(
    () => ({
      user,
      authInitializing,
      sessionNotice,
      unreadNotifications,
      notificationSyncTick,
      cart,
      clearSessionNotice,
      login,
      register,
      setupAdmin,
      refreshProfile,
      refreshUnreadCount,
      updateUserLocal,
      logout,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      removeItemsFromCart,
      clearCart
    }),
    [
      user,
      authInitializing,
      sessionNotice,
      unreadNotifications,
      notificationSyncTick,
      cart,
      clearSessionNotice,
      login,
      register,
      setupAdmin,
      refreshProfile,
      refreshUnreadCount,
      updateUserLocal,
      logout,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      removeItemsFromCart,
      clearCart
    ]
  );
  return <AuthContext.Provider value={authValue}>{children}</AuthContext.Provider>;
}
export {
  AuthContext,
  AuthProvider
};

import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowLeftRight,
  Award,
  BarChart3,
  Bell,
  CalendarClock,
  ChevronDown,
  ClipboardCheck,
  CloudSun,
  FileBarChart2,
  FileCheck2,
  FlaskConical,
  History,
  Inbox,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  MapPinned,
  Menu,
  MessageSquare,
  MessagesSquare,
  Package,
  Settings,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sprout,
  Stethoscope,
  Store,
  Tractor,
  User as UserIcon,
  UserCheck,
  Users,
  X
} from "lucide-react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { CartDrawer } from "./CartDrawer";
import { LanguageDropdown } from "./LanguageDropdown";
import { useAuth } from "../hooks/useAuth";
import { useLanguage } from "../hooks/useLanguage";
function getInitials(name) {
  if (!name) return "AG";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
function LayoutShell() {
  const { user, cart, unreadNotifications, logout } = useAuth();
  const { t, bi } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileDropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const role = user?.role || "user";
  const isActiveConsultant = Boolean(
    user?.isConsultant && user?.consultantStatus === "approved" && !user?.consultantSuspended && user?.permissions?.includes("consultant")
  );
  const isConsultantWorkspace = isActiveConsultant && location.pathname.startsWith("/consultant");
  const workspaceBasePrefix = isConsultantWorkspace ? "/consultant" : role === "admin" ? "/admin" : role === "farmer" ? "/farmer" : "/user";
  useEffect(() => {
    const handleOutside = (event) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);
  const consultantSections = [
    {
      title: t("nav.sections.mainMenu"),
      items: [{ to: "/consultant/dashboard", label: t("nav.items.dashboard"), icon: LayoutDashboard }]
    },
    {
      title: t("nav.sections.consultantCenter"),
      items: [
        { to: "/consultant/profile", label: t("nav.items.consultantProfile"), icon: Award },
        { to: "/consultant/requests", label: t("nav.items.consultationRequests"), icon: Inbox },
        { to: "/consultant/schedule", label: t("nav.items.mySchedule"), icon: CalendarClock },
        { to: "/consultant/active", label: t("nav.items.activeConsultations"), icon: MessagesSquare },
        { to: "/consultant/messages", label: t("nav.items.consultantMessages"), icon: MessageSquare },
        { to: "/consultant/history", label: t("nav.items.consultationHistory"), icon: History },
        { to: "/consultant/reports", label: t("nav.items.consultationReports"), icon: FileCheck2 }
      ]
    },
    {
      title: t("nav.sections.community"),
      items: [
        { to: "/consultant/community", label: t("nav.items.communityForum"), icon: MessageSquare }
      ]
    },
    {
      title: t("nav.sections.userFeatures"),
      items: [
        { to: "/consultant/marketplace", label: t("nav.items.marketplace"), icon: ShoppingBag },
        { to: "/consultant/cart", label: t("nav.items.myCart"), icon: ShoppingCart },
        { to: "/consultant/orders", label: t("nav.items.myOrders"), icon: Package }
      ]
    }
  ];
  const userSections = [
    {
      title: t("nav.sections.mainMenu"),
      items: [{ to: "/user/dashboard", label: t("nav.items.dashboard"), icon: LayoutDashboard }]
    },
    {
      title: t("nav.sections.shopping"),
      items: [
        { to: "/user/marketplace", label: t("nav.items.marketplace"), icon: ShoppingBag },
        { to: "/user/cart", label: t("nav.items.myCart"), icon: ShoppingCart },
        { to: "/user/orders", label: t("nav.items.myOrders"), icon: Package },
        { to: "/user/order-history", label: t("nav.items.orderHistory"), icon: History }
      ]
    },
    {
      title: t("nav.sections.consultation"),
      items: [
        { to: "/user/consultations", label: t("nav.items.consultation"), icon: Stethoscope },
        ...isActiveConsultant ? [{ to: "/consultant/dashboard", label: t("nav.items.consultantCenter"), icon: Award }] : []
      ]
    },
    {
      title: t("nav.sections.community"),
      items: [
        { to: "/user/community", label: t("nav.items.communityForum"), icon: MessageSquare }
      ]
    },
    {
      title: t("nav.sections.account"),
      items: [
        { to: "/user/applications", label: t("nav.items.myApplications"), icon: ClipboardCheck }
      ]
    }
  ];
  const farmerSections = [
    {
      title: t("nav.sections.mainMenu"),
      items: [{ to: "/farmer/dashboard", label: t("nav.items.dashboard"), icon: LayoutDashboard }]
    },
    {
      title: t("nav.sections.farmManagement"),
      items: [
        { to: "/farmer/farms", label: t("nav.items.farms"), icon: MapPinned },
        { to: "/farmer/crops", label: t("nav.items.crops"), icon: Sprout },
        { to: "/farmer/crop-monitoring", label: t("nav.items.cropMonitoring"), icon: Activity },
        { to: "/farmer/soil-monitoring", label: t("nav.items.soilMonitoring"), icon: FlaskConical },
        { to: "/farmer/weather", label: t("nav.items.weather"), icon: CloudSun },
        { to: "/farmer/recommendations", label: t("nav.items.recommendations"), icon: Lightbulb }
      ]
    },
    {
      title: t("nav.sections.marketplace"),
      items: [
        { to: "/farmer/marketplace", label: t("nav.items.marketplace"), icon: ShoppingBag },
        { to: "/farmer/cart", label: t("nav.items.myCart"), icon: ShoppingCart },
        { to: "/farmer/my-products", label: t("nav.items.myProducts"), icon: Store },
        { to: "/farmer/orders", label: t("nav.items.myOrders"), icon: Package },
        { to: "/farmer/sales-history", label: t("nav.items.salesHistory"), icon: History }
      ]
    },
    {
      title: t("nav.sections.consultation"),
      items: [
        { to: "/farmer/consultations", label: t("nav.items.consultation"), icon: Stethoscope },
        ...isActiveConsultant ? [{ to: "/consultant/dashboard", label: t("nav.items.consultantCenter"), icon: Award }] : []
      ]
    },
    {
      title: t("nav.sections.community"),
      items: [
        { to: "/farmer/community", label: t("nav.items.communityForum"), icon: MessageSquare }
      ]
    },
    {
      title: t("nav.sections.account"),
      items: [
        { to: "/farmer/applications", label: t("nav.items.myApplications"), icon: ClipboardCheck }
      ]
    }
  ];
  const adminSections = [
    {
      title: t("nav.sections.mainMenu"),
      items: [{ to: "/admin/dashboard", label: t("nav.items.dashboard"), icon: LayoutDashboard }]
    },
    {
      title: t("nav.sections.userManagement"),
      items: [
        { to: "/admin/users", label: t("nav.items.userManagement"), icon: Users },
        { to: "/admin/farmers", label: t("nav.items.farmerManagement"), icon: Tractor },
        { to: "/admin/farmer-verification", label: t("nav.items.farmerVerification"), icon: UserCheck },
        { to: "/admin/consultants", label: t("nav.items.consultantVerification"), icon: Award },
        {
          to: "/admin/consultant-management",
          label: t("nav.items.consultantManagement"),
          icon: ShieldCheck
        }
      ]
    },
    {
      title: t("nav.sections.platformManagement"),
      items: [
        { to: "/admin/marketplace", label: t("nav.items.marketplaceManagement"), icon: ShoppingBag },
        { to: "/admin/orders", label: t("nav.items.orderManagement"), icon: Package },
        { to: "/admin/consultations", label: t("nav.items.consultationManagement"), icon: Stethoscope },
        { to: "/admin/community", label: t("nav.items.communityManagement"), icon: MessageSquare }
      ]
    },
    {
      title: t("nav.sections.reportsAnalytics"),
      items: [
        { to: "/admin/analytics", label: t("nav.items.platformAnalytics"), icon: BarChart3 },
        { to: "/admin/sales-reports", label: t("nav.items.salesReports"), icon: FileBarChart2 },
        { to: "/admin/activity-reports", label: t("nav.items.userActivityReports"), icon: Activity },
        {
          to: "/admin/consultation-reports",
          label: t("nav.items.consultationReports"),
          icon: FileCheck2
        }
      ]
    }
  ];
  const sections = isConsultantWorkspace ? consultantSections : role === "admin" ? adminSections : role === "farmer" ? farmerSections : userSections;
  const allItems = sections.flatMap((s) => s.items);
  const extraTitles = {
    [`${workspaceBasePrefix}/profile`]: t("nav.items.myProfile"),
    [`${workspaceBasePrefix}/settings`]: t("nav.items.accountSettings"),
    [`${workspaceBasePrefix}/notifications`]: t("nav.items.notifications"),
    "/consultant/profile-account": t("nav.items.myProfile"),
    "/consultant/messages": t("nav.items.consultantMessages"),
    "/user/applications": t("nav.items.myApplications"),
    "/user/my-consultations": t("nav.items.consultation"),
    "/farmer/applications": t("nav.items.myApplications"),
    "/farmer/my-consultations": t("nav.items.consultation"),
    "/farmer/cart": t("nav.items.myCart"),
    "/admin/farms": t("nav.items.agriculturalLand"),
    "/admin/crops": t("nav.items.cropsAndYields")
  };
  const currentNav = allItems.find((item) => location.pathname.startsWith(item.to));
  const pageTitle = extraTitles[location.pathname] || currentNav?.label || t("nav.items.dashboard");
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const roleSubtitle = role === "admin" ? t("roles.admin") : role === "farmer" ? isActiveConsultant ? t("roles.farmerConsultant") : t("roles.farmer") : isActiveConsultant ? t("roles.userConsultant") : t("roles.user");
  const handleLogout = async () => {
    setProfileMenuOpen(false);
    await logout();
    navigate("/login", { replace: true });
  };
  const handleWorkspaceSwitch = () => {
    setMobileMenuOpen(false);
    if (isConsultantWorkspace) {
      navigate(role === "farmer" ? "/farmer/dashboard" : "/user/dashboard");
    } else if (isActiveConsultant) {
      navigate("/consultant/dashboard");
    }
  };
  const sidebarContent = <div className="flex h-full flex-col bg-[#0f291e] text-emerald-50">
      <div className="flex items-center justify-between border-b border-emerald-900/70 px-5 py-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Sprout className="h-5 w-5 shrink-0 text-emerald-400" />
            <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
              AgriTech
            </span>
          </div>
          {isActiveConsultant ? <div className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                {isConsultantWorkspace ? t("roles.consultantCenter") : t("common.verifiedConsultant")}
              </span>
            </div> : null}
        </div>
        <button
    type="button"
    onClick={() => setMobileMenuOpen(false)}
    className="rounded-lg p-1.5 text-emerald-200 hover:bg-emerald-900/60 lg:hidden"
    aria-label={t("common.close")}
  >
          <X className="h-5 w-5" />
        </button>
      </div>

      {isActiveConsultant ? <div className="border-b border-emerald-900/60 px-3 py-2.5">
          <button
    type="button"
    onClick={handleWorkspaceSwitch}
    className="flex w-full items-center justify-between gap-2 rounded-lg border border-emerald-800/80 bg-emerald-950/60 px-3 py-2 text-xs font-semibold text-emerald-100 transition-colors hover:bg-emerald-900/80 hover:text-white"
  >
            <span className="truncate">
              {isConsultantWorkspace ? role === "farmer" ? t("roles.switchToFarmer") : t("roles.switchToUser") : t("roles.openConsultantCenter")}
            </span>
            <ArrowLeftRight className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
          </button>
        </div> : null}

      <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-4" aria-label="Primary sidebar">
        {sections.map((section) => <div key={section.title}>
            <div className="mb-1.5 px-3 text-[10px] font-bold tracking-wider text-emerald-300/70 uppercase">
              {section.title}
            </div>
            <div className="space-y-0.5">
              {section.items.map((item) => {
    const Icon = item.icon;
    return <NavLink
      key={item.to}
      to={item.to}
      onClick={() => setMobileMenuOpen(false)}
      className={({ isActive }) => {
        const isConsultationAlias = item.to.endsWith("/consultations") && location.pathname.startsWith(
          item.to.replace("/consultations", "/my-consultations")
        );
        const active = isActive || isConsultationAlias;
        return `flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors whitespace-nowrap ${active ? "bg-emerald-700 text-white" : "text-emerald-100/80 hover:bg-emerald-900/60 hover:text-white"}`;
      }}
    >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.to.endsWith("/notifications") && unreadNotifications > 0 ? <span className="font-mono text-xs font-semibold tabular-nums text-emerald-300">
                        {unreadNotifications}
                      </span> : null}
                    {item.to.endsWith("/cart") && cartCount > 0 ? <span className="font-mono text-xs font-semibold tabular-nums text-emerald-300">
                        {cartCount}
                      </span> : null}
                  </NavLink>;
  })}
            </div>
          </div>)}
      </nav>

      <div className="border-t border-emerald-900/70 p-3">
        <button
    type="button"
    onClick={() => void handleLogout()}
    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium text-emerald-100/85 transition-colors hover:bg-emerald-900/70 hover:text-white"
  >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>{t("nav.items.logout")}</span>
        </button>
      </div>
    </div>;
  return <div className="flex min-h-screen bg-[#f6f8f7] text-slate-900">
      <aside className="hidden w-68 shrink-0 border-r border-emerald-950/20 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {mobileMenuOpen ? <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
    className="fixed inset-0 bg-slate-950/50"
    onClick={() => setMobileMenuOpen(false)}
  />
          <div className="relative z-10 w-72 max-w-[85vw]">{sidebarContent}</div>
        </div> : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
    type="button"
    onClick={() => setMobileMenuOpen(true)}
    aria-label={bi("Open navigation menu", "Buka menu navigasi")}
    className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
  >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden font-medium text-slate-500 sm:inline">
                {isConsultantWorkspace ? t("roles.consultantCenter") : "AgriTech"}
              </span>
              <span className="hidden text-slate-300 sm:inline">/</span>
              <h1 className="truncate font-display text-base font-semibold text-slate-900 sm:text-lg">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {isActiveConsultant ? <button
    type="button"
    onClick={handleWorkspaceSwitch}
    className="hidden items-center gap-1.5 rounded-lg border border-emerald-700/40 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-100 md:inline-flex"
  >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span>
                  {isConsultantWorkspace ? role === "farmer" ? t("roles.farmerMode") : t("roles.userMode") : t("roles.consultantCenter")}
                </span>
              </button> : null}

            <LanguageDropdown />

            <button
    type="button"
    onClick={() => navigate(`${workspaceBasePrefix}/notifications`)}
    aria-label={t("nav.items.notifications")}
    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm font-medium text-slate-700 hover:border-emerald-700 hover:text-emerald-800"
  >
              <Bell className="h-4 w-4" />
              <span className="font-mono text-xs font-semibold tabular-nums">
                {unreadNotifications}
              </span>
            </button>

            {role !== "admin" ? <button
    type="button"
    onClick={() => isConsultantWorkspace ? navigate("/consultant/cart") : role === "user" ? navigate("/user/cart") : navigate("/farmer/cart")}
    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-emerald-700 hover:text-emerald-800 whitespace-nowrap shrink-0"
  >
                <ShoppingCart className="h-4 w-4" />
                <span className="hidden sm:inline">{t("nav.items.cart")}</span>
                <span className="font-mono text-xs font-semibold tabular-nums text-emerald-700">
                  ({cartCount})
                </span>
              </button> : null}

            {
    /* Clickable Top-Right Profile Dropdown */
  }
            <div className="relative" ref={profileDropdownRef}>
              <button
    type="button"
    aria-expanded={profileMenuOpen}
    aria-haspopup="menu"
    onClick={() => setProfileMenuOpen((prev) => !prev)}
    className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-left transition-colors hover:border-emerald-700 hover:bg-slate-50"
  >
                {user?.avatarUrl ? <img
    src={user.avatarUrl}
    alt={user.name}
    referrerPolicy="no-referrer"
    className="h-8 w-8 rounded-full border border-slate-200 object-cover"
  /> : <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-800 text-xs font-bold text-white">
                    {getInitials(user?.name)}
                  </div>}

                <div className="hidden text-left sm:block">
                  <div className="flex items-center gap-1.5 text-sm font-semibold leading-tight text-slate-900">
                    <span>{user?.name}</span>
                    {isActiveConsultant ? <ShieldCheck
    className="h-3.5 w-3.5 text-emerald-700"
    aria-label={t("common.verifiedConsultant")}
  /> : null}
                  </div>
                  <div className="text-[11px] font-medium text-slate-500">{roleSubtitle}</div>
                </div>

                <ChevronDown
    className={`h-4 w-4 text-slate-400 transition-transform ${profileMenuOpen ? "rotate-180" : ""}`}
  />
              </button>

              {profileMenuOpen ? <div
    role="menu"
    aria-label={t("nav.sections.account")}
    className="absolute right-0 z-50 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
  >
                  <div className="border-b border-slate-100 px-3 py-2 sm:hidden">
                    <div className="text-sm font-semibold text-slate-900">{user?.name}</div>
                    <div className="text-xs text-slate-500">{roleSubtitle}</div>
                  </div>
                  <div className="hidden border-b border-slate-100 px-3 py-2 sm:block">
                    <div className="truncate text-xs font-medium text-slate-500">
                      {t("common.signedInAs", { username: user?.username || "" })}
                    </div>
                    {isActiveConsultant ? <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>{t("common.verifiedConsultant")}</span>
                      </div> : null}
                  </div>

                  <button
    type="button"
    role="menuitem"
    onClick={() => {
      setProfileMenuOpen(false);
      navigate(
        isConsultantWorkspace ? "/consultant/profile-account" : `${workspaceBasePrefix}/profile`
      );
    }}
    className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
  >
                    <UserIcon className="h-4 w-4 text-slate-500" />
                    <span>{t("nav.items.myProfile")}</span>
                  </button>

                  <button
    type="button"
    role="menuitem"
    onClick={() => {
      setProfileMenuOpen(false);
      navigate(`${workspaceBasePrefix}/settings`);
    }}
    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
  >
                    <Settings className="h-4 w-4 text-slate-500" />
                    <span>{t("nav.items.accountSettings")}</span>
                  </button>

                  {isActiveConsultant ? <button
    type="button"
    role="menuitem"
    onClick={() => {
      setProfileMenuOpen(false);
      handleWorkspaceSwitch();
    }}
    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-emerald-800 hover:bg-emerald-50"
  >
                      <ArrowLeftRight className="h-4 w-4" />
                      <span>
                        {isConsultantWorkspace ? role === "farmer" ? t("roles.switchToFarmer") : t("roles.switchToUser") : t("roles.openConsultantCenter")}
                      </span>
                    </button> : null}

                  <div className="my-1 border-t border-slate-100" />

                  <button
    type="button"
    role="menuitem"
    onClick={() => void handleLogout()}
    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-700 hover:bg-red-50"
  >
                    <LogOut className="h-4 w-4" />
                    <span>{t("nav.items.logout")}</span>
                  </button>
                </div> : null}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1360px] flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      <CartDrawer
    open={cartOpen}
    onClose={() => setCartOpen(false)}
    onOrderPlaced={() => navigate(`${workspaceBasePrefix}/orders`)}
  />
    </div>;
}
export {
  LayoutShell
};

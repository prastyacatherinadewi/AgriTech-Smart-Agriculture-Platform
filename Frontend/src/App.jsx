import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { LayoutShell } from "./components/LayoutShell";
import { getDefaultHomePath, ProtectedRoute } from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { LanguageProvider } from "./context/LanguageContext";
import { useAuth } from "./hooks/useAuth";
import { AdminAnalyticsPage } from "./pages/admin/AdminAnalyticsPage";
import { AdminConsultantManagePage } from "./pages/admin/AdminConsultantManagePage";
import { AdminConsultantsPage } from "./pages/admin/AdminConsultantsPage";
import { AdminConsultationsPage } from "./pages/admin/AdminConsultationsPage";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminFarmerVerificationPage } from "./pages/admin/AdminFarmerVerificationPage";
import { AdminUsersPage } from "./pages/admin/AdminUsersPage";
import { LoginPage } from "./pages/auth/LoginPage";
import { RegisterPage } from "./pages/auth/RegisterPage";
import { ConsultantActivePage } from "./pages/consultant/ConsultantActivePage";
import { ConsultantDashboardPage } from "./pages/consultant/ConsultantDashboardPage";
import { ConsultantHistoryPage } from "./pages/consultant/ConsultantHistoryPage";
import { ConsultantProfilePage } from "./pages/consultant/ConsultantProfilePage";
import { ConsultantReportsPage } from "./pages/consultant/ConsultantReportsPage";
import { ConsultantRequestsPage } from "./pages/consultant/ConsultantRequestsPage";
import { ConsultantSchedulePage } from "./pages/consultant/ConsultantSchedulePage";
import { CommunityForumPage } from "./pages/farmer/CommunityForumPage";
import { CropMonitoringPage } from "./pages/farmer/CropMonitoringPage";
import { CropsPage } from "./pages/farmer/CropsPage";
import { FarmerDashboardPage } from "./pages/farmer/FarmerDashboardPage";
import { FarmsPage } from "./pages/farmer/FarmsPage";
import { MarketplacePage } from "./pages/farmer/MarketplacePage";
import { NotificationsPage } from "./pages/farmer/NotificationsPage";
import { OrdersPage } from "./pages/farmer/OrdersPage";
import { ProfilePage } from "./pages/farmer/ProfilePage";
import { RecommendationsPage } from "./pages/farmer/RecommendationsPage";
import { SoilMonitoringPage } from "./pages/farmer/SoilMonitoringPage";
import { WeatherPage } from "./pages/farmer/WeatherPage";
import { BecomeFarmerPage } from "./pages/user/BecomeFarmerPage";
import { ConsultationPage } from "./pages/user/ConsultationPage";
import { MyApplicationsPage } from "./pages/user/MyApplicationsPage";
import { MyCartPage } from "./pages/user/MyCartPage";
import { UserDashboardPage } from "./pages/user/UserDashboardPage";
import { AboutPage } from "./pages/public/AboutPage";
import { FeaturesPage } from "./pages/public/FeaturesPage";
import { LandingPage } from "./pages/public/LandingPage";
function PublicOnlyRoute({ children }) {
  const { user } = useAuth();
  if (user && user.role) {
    return <Navigate to={getDefaultHomePath(user)} replace />;
  }
  return children;
}
function App() {
  return <AuthProvider>
      <LanguageProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/features" element={<FeaturesPage />} />

            {
    /* Public Unified Login & Single-Role Sign Up */
  }
            <Route
    path="/login"
    element={<PublicOnlyRoute>
                  <LoginPage />
                </PublicOnlyRoute>}
  />
            <Route
    path="/register"
    element={<PublicOnlyRoute>
                  <RegisterPage />
                </PublicOnlyRoute>}
  />

            {
    /* Admin Role Protected Routes */
  }
            <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
              <Route path="/admin" element={<LayoutShell />}>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboardPage />} />
                <Route path="users" element={<AdminUsersPage mode="users" />} />
                <Route path="farmers" element={<AdminUsersPage mode="farmers" />} />
                <Route path="farmer-verification" element={<AdminFarmerVerificationPage />} />
                <Route path="consultants" element={<AdminConsultantsPage />} />
                <Route path="consultant-management" element={<AdminConsultantManagePage />} />
                <Route path="farms" element={<FarmsPage />} />
                <Route path="crops" element={<CropsPage />} />
                <Route path="marketplace" element={<MarketplacePage mode="browse" />} />
                <Route path="orders" element={<OrdersPage />} />
                <Route path="consultations" element={<AdminConsultationsPage />} />
                <Route path="community" element={<CommunityForumPage />} />
                <Route path="analytics" element={<AdminAnalyticsPage reportMode="analytics" />} />
                <Route path="sales-reports" element={<AdminAnalyticsPage reportMode="sales" />} />
                <Route path="activity-reports" element={<AdminAnalyticsPage reportMode="activity" />} />
                <Route
    path="consultation-reports"
    element={<AdminAnalyticsPage reportMode="consultations" />}
  />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="profile" element={<ProfilePage defaultTab="profile" />} />
                <Route path="settings" element={<ProfilePage defaultTab="settings" />} />
              </Route>
            </Route>

            {
    /* Farmer Role Protected Routes */
  }
            <Route element={<ProtectedRoute allowedRoles={["farmer"]} />}>
              <Route path="/farmer" element={<LayoutShell />}>
                <Route index element={<Navigate to="/farmer/dashboard" replace />} />
                <Route path="dashboard" element={<FarmerDashboardPage />} />
                <Route path="farms" element={<FarmsPage />} />
                <Route path="crops" element={<CropsPage />} />
                <Route path="crop-monitoring" element={<CropMonitoringPage />} />
                <Route path="soil-monitoring" element={<SoilMonitoringPage />} />
                <Route path="weather" element={<WeatherPage />} />
                <Route path="recommendations" element={<RecommendationsPage />} />
                <Route path="marketplace" element={<MarketplacePage mode="browse" />} />
                <Route path="cart" element={<MyCartPage />} />
                <Route path="my-products" element={<MarketplacePage mode="mine" />} />
                <Route
    path="add-product"
    element={<MarketplacePage mode="mine" autoOpenCreate />}
  />
                <Route path="orders" element={<OrdersPage />} />
                <Route
    path="sales-history"
    element={<OrdersPage defaultScope="sales" historyOnly />}
  />
                <Route path="consultations" element={<ConsultationPage initialTab="find" />} />
                <Route path="my-consultations" element={<ConsultationPage initialTab="mine" />} />
                <Route path="applications" element={<MyApplicationsPage />} />
                <Route
    path="become-consultant"
    element={<Navigate to="/farmer/applications?tab=consultant" replace />}
  />
                <Route path="community" element={<CommunityForumPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="profile" element={<ProfilePage defaultTab="profile" />} />
                <Route path="settings" element={<ProfilePage defaultTab="settings" />} />
              </Route>
            </Route>

            {
    /* User Role Protected Routes */
  }
            <Route element={<ProtectedRoute allowedRoles={["user"]} />}>
              <Route path="/user" element={<LayoutShell />}>
                <Route index element={<Navigate to="/user/dashboard" replace />} />
                <Route path="dashboard" element={<UserDashboardPage />} />
                <Route path="marketplace" element={<MarketplacePage mode="browse" />} />
                <Route path="cart" element={<MyCartPage />} />
                <Route path="orders" element={<OrdersPage />} />
                <Route path="order-history" element={<OrdersPage historyOnly />} />
                <Route path="consultations" element={<ConsultationPage initialTab="find" />} />
                <Route path="my-consultations" element={<ConsultationPage initialTab="mine" />} />
                <Route path="applications" element={<MyApplicationsPage />} />
                <Route
    path="become-consultant"
    element={<Navigate to="/user/applications?tab=consultant" replace />}
  />
                <Route
    path="consultant-application"
    element={<Navigate to="/user/applications?tab=consultant" replace />}
  />
                <Route
    path="become-farmer"
    element={<Navigate to="/user/applications?tab=farmer" replace />}
  />
                <Route path="become-farmer-legacy" element={<BecomeFarmerPage />} />
                <Route path="community" element={<CommunityForumPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="profile" element={<ProfilePage defaultTab="profile" />} />
                <Route path="settings" element={<ProfilePage defaultTab="settings" />} />
              </Route>
            </Route>

            {
    /* Verified Consultant Center Routes (User OR Farmer with approved consultant permission) */
  }
            <Route element={<ProtectedRoute requireConsultant />}>
              <Route path="/consultant" element={<LayoutShell />}>
                <Route index element={<Navigate to="/consultant/dashboard" replace />} />
                <Route path="dashboard" element={<ConsultantDashboardPage />} />
                <Route path="profile" element={<ConsultantProfilePage />} />
                <Route path="requests" element={<ConsultantRequestsPage />} />
                <Route path="schedule" element={<ConsultantSchedulePage />} />
                <Route path="active" element={<ConsultantActivePage />} />
                <Route path="active/:id" element={<ConsultantActivePage />} />
                <Route path="messages" element={<ConsultantActivePage />} />
                <Route path="history" element={<ConsultantHistoryPage />} />
                <Route path="reports" element={<ConsultantReportsPage />} />
                <Route path="community" element={<CommunityForumPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="marketplace" element={<MarketplacePage mode="browse" />} />
                <Route path="cart" element={<MyCartPage />} />
                <Route path="orders" element={<OrdersPage />} />
                <Route path="profile-account" element={<ProfilePage defaultTab="profile" />} />
                <Route path="settings" element={<ProfilePage defaultTab="settings" />} />
              </Route>
            </Route>

            {
    /* Fallback */
  }
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </LanguageProvider>
    </AuthProvider>;
}
export {
  App as default
};

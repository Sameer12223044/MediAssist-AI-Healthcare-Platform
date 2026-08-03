import { Routes, Route, useLocation } from "react-router-dom";
import { memo } from "react";
import PageBackground from "./components/PageBackground";

// ── User-facing pages ────────────────────────────────────────
import Home           from "./pages/Home";
import Login          from "./pages/Login";
import Register       from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard      from "./pages/Dashboard";
import Profile        from "./pages/Profile";
import SymptomChecker from "./pages/SymptomChecker";
import Reports        from "./pages/Reports";
import Medicine       from "./pages/Medicine";
import Hospitals      from "./pages/Hospitals";
import Appointments   from "./pages/Appointments";
import Settings       from "./pages/Settings";
import Emergency      from "./pages/Emergency";
import NotFound       from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";

// ── Admin pages ──────────────────────────────────────────────
import AdminLogin         from "./pages/admin/AdminLogin";
import AdminDashboard     from "./pages/admin/AdminDashboard";
import AdminDoctors       from "./pages/admin/AdminDoctors";
import AdminHospitals     from "./pages/admin/AdminHospitals";
import AdminBlogs         from "./pages/admin/AdminBlogs";
import AdminFAQs          from "./pages/admin/AdminFAQs";
import AdminTestimonials  from "./pages/admin/AdminTestimonials";
import AdminContacts      from "./pages/admin/AdminContacts";
import AdminMedia         from "./pages/admin/AdminMedia";
import AdminSettings      from "./pages/admin/AdminSettings";
import AdminUsers         from "./pages/admin/AdminUsers";
import AdminAppointments  from "./pages/admin/AdminAppointments";
import AdminServices      from "./pages/admin/AdminServices";
import AdminAI            from "./pages/admin/AdminAI";
import AdminNotifications from "./pages/admin/AdminNotifications";
import AdminActivity      from "./pages/admin/AdminActivity";
import AdminAnalytics     from "./pages/admin/AdminAnalytics";
import AdminProfile       from "./pages/admin/AdminProfile";
import AdminProtectedRoute from "./components/AdminProtectedRoute";

function App() {
  const { pathname } = useLocation();
  // Admin pages get their background from AdminLayout — don't double-apply
  const isAdminRoute = pathname.startsWith("/admin");

  return (
    <>
      {/* User-facing page background (route-aware, unique per page) */}
      {!isAdminRoute && <PageBackground scope="user" />}

      <Routes>
      {/* ── Public user routes ─────────────────────────────── */}
      <Route path="/"                element={<Home />} />
      <Route path="/login"           element={<Login />} />
      <Route path="/register"        element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* ── Protected user routes ──────────────────────────── */}
      <Route path="/dashboard"       element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/symptom-checker" element={<ProtectedRoute><SymptomChecker /></ProtectedRoute>} />
      <Route path="/medicine"        element={<ProtectedRoute><Medicine /></ProtectedRoute>} />
      <Route path="/reports"         element={<ProtectedRoute><Reports /></ProtectedRoute>} />
      <Route path="/hospitals"       element={<ProtectedRoute><Hospitals /></ProtectedRoute>} />
      <Route path="/appointments"    element={<ProtectedRoute><Appointments /></ProtectedRoute>} />
      <Route path="/profile"         element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/settings"        element={<ProtectedRoute><Settings /></ProtectedRoute>} />
      <Route path="/emergency"       element={<ProtectedRoute><Emergency /></ProtectedRoute>} />

      {/* ── Admin public ───────────────────────────────────── */}
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* ── Admin protected ────────────────────────────────── */}
      <Route path="/admin/dashboard"    element={<AdminProtectedRoute><AdminDashboard /></AdminProtectedRoute>} />
      <Route path="/admin/doctors"      element={<AdminProtectedRoute><AdminDoctors /></AdminProtectedRoute>} />
      <Route path="/admin/hospitals"    element={<AdminProtectedRoute><AdminHospitals /></AdminProtectedRoute>} />
      <Route path="/admin/blogs"        element={<AdminProtectedRoute><AdminBlogs /></AdminProtectedRoute>} />
      <Route path="/admin/faqs"         element={<AdminProtectedRoute><AdminFAQs /></AdminProtectedRoute>} />
      <Route path="/admin/testimonials" element={<AdminProtectedRoute><AdminTestimonials /></AdminProtectedRoute>} />
      <Route path="/admin/contacts"     element={<AdminProtectedRoute><AdminContacts /></AdminProtectedRoute>} />
      <Route path="/admin/media"        element={<AdminProtectedRoute><AdminMedia /></AdminProtectedRoute>} />
      <Route path="/admin/settings"     element={<AdminProtectedRoute><AdminSettings /></AdminProtectedRoute>} />
      <Route path="/admin/users"        element={<AdminProtectedRoute><AdminUsers /></AdminProtectedRoute>} />
      <Route path="/admin/appointments" element={<AdminProtectedRoute><AdminAppointments /></AdminProtectedRoute>} />
      <Route path="/admin/services"     element={<AdminProtectedRoute><AdminServices /></AdminProtectedRoute>} />
      <Route path="/admin/ai"           element={<AdminProtectedRoute><AdminAI /></AdminProtectedRoute>} />
      <Route path="/admin/notifications"element={<AdminProtectedRoute><AdminNotifications /></AdminProtectedRoute>} />
      <Route path="/admin/activity"     element={<AdminProtectedRoute><AdminActivity /></AdminProtectedRoute>} />
      <Route path="/admin/analytics"    element={<AdminProtectedRoute><AdminAnalytics /></AdminProtectedRoute>} />
      <Route path="/admin/profile"      element={<AdminProtectedRoute><AdminProfile /></AdminProtectedRoute>} />

      {/* ── 404 ───────────────────────────────────────────── */}
      <Route path="*" element={<NotFound />} />
    </Routes>
    </>
  );
}

export default App;
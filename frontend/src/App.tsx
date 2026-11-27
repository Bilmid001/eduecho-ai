import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AccessibilityProvider } from "./context/AccessibilityContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Navbar } from "./components/Navbar";
import { Loader2 } from "lucide-react";
import { LoginPage, RegisterPage, ForgotPasswordPage } from "./pages/AuthPages";
import { StudentWorkspace } from "./pages/StudentWorkspace";
import { AdminPortal } from "./pages/AdminPortal";
import { WelcomePage } from "./pages/WelcomePage";

const ProtectedRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({ children, adminOnly }) => {
  const { user, loading } = useAuth();
  if (loading) return <AppLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== "admin") return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

export const AppLoader: React.FC<{ label?: string }> = ({ label = "Loading your learning space" }) => (
  <div className="min-h-[55vh] flex flex-col items-center justify-center gap-4 text-navy-900" role="status" aria-live="polite">
    <img src="/logo.jpeg" alt="EduEcho AI" className="h-16 w-16 rounded-2xl object-cover" />
    <Loader2 className="h-8 w-8 animate-spin text-brandPurple" aria-hidden="true" />
    <p className="font-semibold">{label}…</p>
    <span className="sr-only">Please wait</span>
  </div>
);

export const App: React.FC = () => {
  return (
    <AccessibilityProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col bg-slate-50">
            <Navbar />
            <main id="main-content" className="flex-1" tabIndex={-1}>
              <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/welcome" element={<ProtectedRoute><WelcomePage /></ProtectedRoute>} />
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <StudentWorkspace />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute adminOnly>
                      <AdminPortal />
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </main>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </AccessibilityProvider>
  );
};

export default App;

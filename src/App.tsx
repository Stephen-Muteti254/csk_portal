import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";

import { AuthProvider } from "@/lib/auth";

// Authentication
import LoginPage from "@/pages/login";

// Admin
import AdminLayout from "@/pages/admin";
import HomePage from "@/pages/index";
import DashboardPage from "@/pages/admin.dashboard";
import StudentsPage from "@/pages/admin.students";
import UniversitiesPage from "@/pages/admin.universities";
import ReportsPage from "@/pages/admin.reports";

function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* ---------------- Authentication ---------------- */}

            <Route path="/login" element={<LoginPage />} />

            {/* ---------------- Protected Admin ---------------- */}

            <Route
              path="/"
              element={<HomePage />}
            />

            <Route path="/admin" element={<AdminLayout />}>
              <Route
                index
                element={<Navigate to="dashboard" replace />}
              />

              <Route
                path="dashboard"
                element={<DashboardPage />}
              />

              <Route
                path="students"
                element={<StudentsPage />}
              />

              <Route
                path="universities"
                element={<UniversitiesPage />}
              />

              <Route
                path="reports"
                element={<ReportsPage />}
              />
            </Route>

            {/* ---------------- 404 ---------------- */}

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </HelmetProvider>
  );
}

export default App;
import { Navigate } from "react-router-dom";

import { isAuthenticated } from "@/lib/session";

export default function HomePage() {
  if (isAuthenticated()) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <Navigate to="/login" replace />;
}
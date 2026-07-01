import { Navigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";

export default function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {

    const { user, loading } = useAuth();

    if (loading)
        return null;

    if (!user)
        return <Navigate to="/login" />;

    return children;
}
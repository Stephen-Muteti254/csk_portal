import {
  Link,
  Outlet,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  FileWarning,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  School,
  Users,
} from "lucide-react";

import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

const nav = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/students", label: "Students", icon: Users },
  { to: "/admin/universities", label: "Universities", icon: School },
  { to: "/admin/reports", label: "Reports", icon: FileWarning },
];

export default function AdminLayout() {
  const { user, loading, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  if (loading) {
    return (
        <div className="min-h-screen grid place-items-center">
            Loading...
        </div>
    );
  }

  if (!user) {
      return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen flex bg-muted/40">
      <aside className="hidden md:flex w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground">
        <div className="h-16 flex items-center gap-3 px-5 border-b border-sidebar-border">
          <div className="size-9 rounded-lg brand-gradient flex items-center justify-center text-primary-foreground">
            <GraduationCap className="size-5" />
          </div>
          <div className="leading-tight">
            <p className="text-[10px] uppercase tracking-[0.2em] opacity-70">CSK</p>
            <p className="font-semibold">Admin Portal</p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {nav.map((item) => {
            const active = pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={[
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                  active
                    ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                ].join(" ")}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-sidebar-border">
          <div className="px-2 py-2 mb-2">
            <p className="text-xs text-sidebar-foreground/60">Signed in as</p>
            <p className="text-sm font-medium truncate">{user.email}</p>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            onClick={() => {
              logout();
              navigate({ to: "/login" });
            }}
          >
            <LogOut className="size-4 mr-2" /> Sign out
          </Button>
        </div>
      </aside>

      {/* mobile top bar */}
      <div className="md:hidden fixed inset-x-0 top-0 z-40 bg-sidebar text-sidebar-foreground h-14 flex items-center justify-between px-4 border-b border-sidebar-border">
        <div className="flex items-center gap-2">
          <div className="size-8 rounded-lg brand-gradient flex items-center justify-center text-primary-foreground">
            <GraduationCap className="size-4" />
          </div>
          <span className="font-semibold">CSK Admin</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="text-sidebar-foreground"
          onClick={() => {
            logout();
            navigate({ to: "/login" });
          }}
        >
          <LogOut className="size-4" />
        </Button>
      </div>

      <main className="flex-1 min-w-0 md:p-8 p-4 pt-20 md:pt-8">
        <div className="md:hidden flex gap-1 mb-4 overflow-x-auto">
          {nav.map((item) => {
            const active = pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={[
                  "px-3 py-1.5 rounded-md text-xs whitespace-nowrap",
                  active ? "bg-primary text-primary-foreground" : "bg-card border",
                ].join(" ")}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
        <Outlet />
      </main>
    </div>
  );
}

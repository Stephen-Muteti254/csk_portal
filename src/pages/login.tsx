import { Navigate, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useEffect, useState } from "react";
import { GraduationCap, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { isAuthenticated } from "@/lib/session";

export default function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);

  if (isAuthenticated()) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  useEffect(() => {
    if (user){
      navigate("/admin/dashboard", { replace: true });
    }
  }, [user, navigate]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await login(email, password, remember);
      toast.success("Welcome back");
      navigate("/admin/dashboard", { replace: true });
    } catch (err: any) {
      toast.error(err?.message ?? "Could not sign in");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Helmet>
        <title>Sign In | CSK Admin</title>
        <meta
          name="description"
          content="Secure sign in for the CSK administration portal."
        />
      </Helmet>
      <div className="min-h-screen grid lg:grid-cols-2">
        {/* Brand panel */}
        <div className="relative hidden lg:flex flex-col justify-between p-12 text-primary-foreground brand-gradient">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center">
              <GraduationCap className="size-6" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] opacity-80">Campus Support Kenya</p>
              <p className="text-lg font-semibold">CSK Admin Portal</p>
            </div>
          </div>
          <div className="space-y-4 max-w-md">
            <h1 className="text-4xl font-semibold leading-tight">
              Supporting students across Kenyan campuses — one record at a time.
            </h1>
            <p className="text-base opacity-90">
              Manage student data, universities, and student incident reports in a
              single, secure dashboard.
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm opacity-80">
            <ShieldCheck className="size-4" />
            <span>Internal use only · Restricted access</span>
          </div>
        </div>

        {/* Form panel */}
        <div className="flex items-center justify-center p-6 sm:p-12 bg-background">
          <div className="w-full max-w-md">
            <div className="lg:hidden mb-8 flex items-center gap-3">
              <div className="size-10 rounded-xl brand-gradient flex items-center justify-center text-primary-foreground">
                <GraduationCap className="size-5" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground">CSK</p>
                <p className="font-semibold">Admin Portal</p>
              </div>
            </div>

            <h2 className="text-2xl font-semibold">Sign in to continue</h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Enter your administrator credentials to access the portal.
            </p>

            <form onSubmit={onSubmit} className="mt-8 space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  autoFocus
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="admin@csk.or.ke"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Checkbox
                    checked={remember}
                    onCheckedChange={(v) => setRemember(Boolean(v))}
                  />
                  Keep me signed in
                </label>
              </div>
              <Button
                type="submit"
                disabled={busy}
                className="w-full h-11 text-base font-medium shadow-elegant"
              >
                {busy ? <Loader2 className="size-4 animate-spin" /> : "Sign in"}
              </Button>

              <p className="text-xs text-muted-foreground text-center pt-4">
                Authorized personnel only. All activity may be monitored.
              </p>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

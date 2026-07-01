import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AuthApi } from "@/lib/api/auth";

type AdminUser = { email: string; name: string };

export type AuthCtx = {
  user: AdminUser | null;
  loading: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<void>;
  logout: () => void;
};

const Ctx = createContext<AuthCtx | null>(null);

const TOKEN_KEYS = [
    "access_token",
    "refresh_token",
] as const;
const USER_KEY = "csk.admin.user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    async function loadUser() {

        try {

            const token =
                localStorage.getItem("access_token")
                ||
                sessionStorage.getItem("access_token");

            if (!token) {
                setLoading(false);
                return;
            }

            const response = await AuthApi.me();

            setUser(response.data.data);

        } catch {

            localStorage.removeItem("access_token");
            localStorage.removeItem("refresh_token");
            localStorage.removeItem(USER_KEY);

            sessionStorage.removeItem("access_token");
            sessionStorage.removeItem("refresh_token");
            sessionStorage.removeItem(USER_KEY);

            setUser(null);

        } finally {

            setLoading(false);

        }
    }

    loadUser();

}, []);

  const login = useCallback(
    async (email, password, remember = true) => {

        const response = await AuthApi.login(
            email,
            password
        );

        const data = response.data.data;

        const storage = remember
          ? localStorage
          : sessionStorage;

        storage.setItem(
          "access_token",
          data.access_token
        );

        storage.setItem(
          "refresh_token",
          data.refresh_token
        );

        storage.setItem(
          USER_KEY,
          JSON.stringify(data.user)
        );

        setUser(data.user);
    },
  []
  );

  const logout = useCallback(() => {
    for (const k of TOKEN_KEYS) {
      localStorage.removeItem(k);
      sessionStorage.removeItem(k);
    }
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading, login, logout]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used inside AuthProvider");
  return v;
}

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { authApi } from "@/lib/api";

type Theme = "light" | "dark";

export interface User {
  id?: number;
  name: string;
  email: string;
  role: string;
  initials: string;
  phone?: string;
  address?: string;
  avatar?: string;
  is_blocked?: boolean;
  block_reason?: string;
}

interface AppContextValue {
  theme: Theme;
  toggleTheme: () => void;
  user: User | null;
  loading: boolean;
  isInitialized: boolean;
  login: (username: string, password: string) => Promise<string>;
  logout: () => void;
  signup: (data: { firstName: string; lastName: string; username?: string; email: string; phone?: string; password: string }) => Promise<void>;
  updateUser: (data: Partial<User>) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const buildUser = (raw: any): User => {
  let role = raw.role || "customer";

  // Superuser always wins
  if (raw.is_superuser) {
    role = "super_admin";
  } else if (role === "customer") {
    if (raw.is_staff) role = "admin";
  }

  return {
    id: raw.id,
    name: raw.name || `${raw.first_name || ''} ${raw.last_name || ''}`.trim() || raw.username || raw.email?.split("@")[0] || "User",
    email: raw.email || "",
    role: role,
    initials: (raw.name || raw.username || raw.email || "U").substring(0, 2).toUpperCase(),
    phone: raw.phone || "",
    address: raw.address || "",
    avatar: raw.avatar || "",
    is_blocked: raw.is_blocked || false,
    block_reason: raw.block_reason || "",
  };
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() =>
    (localStorage.getItem("theme") as Theme) || "light"
  );
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Restore session on mount
  useEffect(() => {
    console.log("[Auth] Initialization started...");
    const token = localStorage.getItem("access_token");
    if (token && typeof token === "string" && token.length > 30 && token !== "undefined" && token !== "null") {
      console.log("[Auth] Access token found, fetching user...");
      authApi.me()
        .then(({ data }) => {
          console.log("[Auth] User fetch success:", data.username);
          const u = buildUser(data);
          setUser(u);
          localStorage.setItem("user", JSON.stringify(u));
          // Redirect blocked users away from the app
          if (u.is_blocked && !window.location.pathname.startsWith("/blocked")) {
            window.location.replace("/blocked");
          }
        })
        .catch((err) => {
          console.warn("[Auth] User fetch failed or token expired:", err.response?.status);
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          localStorage.removeItem("user");
          setUser(null);
        })
        .finally(() => {
          console.log("[Auth] Initialization complete (Authenticated)");
          setIsInitialized(true);
        });
    } else {
      console.log("[Auth] No valid token found, initializing as guest.");
      if (token && (token.length < 30 || token === "undefined" || token === "null")) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("user");
      }
      setIsInitialized(true);
    }
  }, []);

  const login = async (username: string, password: string): Promise<string> => {
    setLoading(true);
    try {
      const { data } = await authApi.login(username, password);
      localStorage.setItem("access_token", data.access);
      localStorage.setItem("refresh_token", data.refresh);
      const u = buildUser(data.user);
      setUser(u);
      localStorage.setItem("user", JSON.stringify(u));
      // If blocked, return special role so caller can redirect
      if (u.is_blocked) return "blocked";
      return u.role;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
  };

  const signup = async (formData: { firstName: string; lastName: string; username?: string; email: string; phone?: string; password: string }) => {
    setLoading(true);
    try {
      const username = formData.username || formData.email.split("@")[0];
      await authApi.register({
        username,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        first_name: formData.firstName,
        last_name: formData.lastName,
      } as any);
      await login(username, formData.password);
    } finally {
      setLoading(false);
    }
  };

  const updateUser = (data: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...data };
    setUser(updated);
    localStorage.setItem("user", JSON.stringify(updated));
  };

  return (
    <AppContext.Provider value={{
      theme,
      toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
      user, loading, isInitialized, login, logout, signup, updateUser,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

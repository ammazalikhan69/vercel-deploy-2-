import { useState, useEffect, useCallback } from "react";
import { authApi } from "@/lib/api";

export interface AdminUser {
  username: string;
  token: string;
}

export function useAdmin() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    const username = localStorage.getItem("adminUsername");
    if (token && username) {
      authApi.me()
        .then(() => setUser({ token, username }))
        .catch(() => {
          localStorage.removeItem("adminToken");
          localStorage.removeItem("adminUsername");
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const res = await authApi.login(username, password);
    localStorage.setItem("adminToken", res.token);
    localStorage.setItem("adminUsername", res.username);
    setUser({ token: res.token, username: res.username });
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout().catch(() => {});
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminUsername");
    setUser(null);
  }, []);

  return { user, loading, login, logout, isAuthenticated: !!user };
}

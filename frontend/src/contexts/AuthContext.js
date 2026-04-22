import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api, formatApiError } from "@/lib/api";

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const token = localStorage.getItem("cl_token");
    if (!token) { setUser(null); setLoading(false); return; }
    try {
      const { data } = await api.get("/auth/me");
      setUser(data);
    } catch {
      localStorage.removeItem("cl_token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  async function login(email, password) {
    try {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("cl_token", data.access_token);
      setUser(data.user);
      return { ok: true };
    } catch (e) { return { ok: false, error: formatApiError(e) }; }
  }

  async function register(payload) {
    try {
      const { data } = await api.post("/auth/register", payload);
      localStorage.setItem("cl_token", data.access_token);
      setUser(data.user);
      return { ok: true };
    } catch (e) { return { ok: false, error: formatApiError(e) }; }
  }

  function logout() {
    localStorage.removeItem("cl_token");
    setUser(null);
  }

  return (
    <AuthCtx.Provider value={{ user, loading, login, register, logout, refresh }}>
      {children}
    </AuthCtx.Provider>
  );
}

export function useAuth() { return useContext(AuthCtx); }

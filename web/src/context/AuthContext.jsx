import { createContext, useContext, useEffect, useState } from "react";
import api, { ensureCsrf } from "../lib/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Cek sesi yang masih aktif saat pertama load
  useEffect(() => {
    fetchUser().finally(() => setLoading(false));
  }, []);

  async function fetchUser() {
    try {
      const { data } = await api.get("/api/user");
      setUser(data);
      return data;
    } catch {
      setUser(null);
      return null;
    }
  }

  async function login(email, password) {
    await ensureCsrf();
    await api.post("/login", { email, password });
    return fetchUser();
  }

  async function register(payload) {
    await ensureCsrf();
    await api.post("/register", payload);
    return fetchUser();
  }

  async function logout() {
    await ensureCsrf();
    await api.post("/logout");
    setUser(null);
  }

  const value = { user, loading, login, register, logout, fetchUser };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth harus dipakai di dalam <AuthProvider>");
  return ctx;
}

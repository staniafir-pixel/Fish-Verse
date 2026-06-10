import axios from "axios";

/* Klien HTTP untuk backend Laravel (Sanctum SPA).
   - withCredentials: kirim & terima cookie sesi/CSRF
   - withXSRFToken: axios otomatis kirim header X-XSRF-TOKEN dari cookie */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

/* Ambil cookie CSRF dulu sebelum request yang mengubah data
   (login, register, logout, dan semua POST/PUT/DELETE). */
export async function ensureCsrf() {
  await api.get("/sanctum/csrf-cookie");
}

export default api;

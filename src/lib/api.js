import { getToken } from "./auth";

const API = import.meta.env.VITE_API_BASE; // ex: http://localhost:8000/api

export async function getJSON(path, { auth = false, signal } = {}) {
  const headers = { Accept: "application/json" };
  if (auth) {
    const t = getToken();
    if (t) headers.Authorization = `Bearer ${t}`;
  }
  const res = await fetch(`${API}${path}`, { headers, signal });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || `HTTP ${res.status}`);
  }
  return data;
}

// src/lib/auth.js
const KEY = "sig_auth";

export function saveAuth({ token, user }, remember = true) {
  const payload = { token, user, at: Date.now() };
  const store = remember ? window.localStorage : window.sessionStorage;
  store.setItem(KEY, JSON.stringify(payload));
  // bersihkan store lain biar gak dobel
  (remember ? sessionStorage : localStorage).removeItem(KEY);
}

export function getAuth() {
  const raw = localStorage.getItem(KEY) || sessionStorage.getItem(KEY);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export function clearAuth() {
  localStorage.removeItem(KEY);
  sessionStorage.removeItem(KEY);
}

export function authHeader() {
  const a = getAuth();
  return a?.token ? { Authorization: `Bearer ${a.token}` } : {};
}

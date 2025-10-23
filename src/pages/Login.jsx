import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { saveAuth } from "@/lib/auth";

const API = import.meta.env.VITE_API_BASE; // ex: http://localhost:8000/api

export default function Login() {
  const nav = useNavigate();
  const loc = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      // ✅ jangan double /api — base sudah mengandung /api
      const res = await fetch(`${API}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      // Tangkap JSON dulu utk error message yang rapi
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const msg =
          data?.message ||
          data?.errors?.email?.[0] ||
          data?.errors?.password?.[0] ||
          "Gagal masuk. Periksa email/kata sandi Anda.";
        throw new Error(msg);
      }

      // Expect: { token, user: { roles:[{name:...}] } }
      saveAuth({ token: data.token, user: data.user }, remember);

      // Redirect prioritas: jika ada state.from, kesana; selain itu berdasarkan role
      const to = loc.state?.from?.pathname;
      if (to) return nav(to, { replace: true });

      const role = data.user?.roles?.[0]?.name;
      if (role === "admin")        nav("/admin",    { replace: true });
      else if (role === "operator")nav("/operator", { replace: true });
      else                         nav("/peta",     { replace: true });
    } catch (e) {
      setErr(e.message || "Login error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 720 }}>
        <span className="badge">Akses Internal</span>
        <h1 className="title">Login Pegawai</h1>
        <p className="subtitle">
          Masuk untuk mengelola data dan monitoring Jembatan Titian.
        </p>

        {err && (
          <div className="panel" style={{ borderColor: "#ef4444", background: "#fff" }}>
            <strong>Gagal masuk.</strong>
            <p className="muted" style={{ margin: ".35rem 0 0" }}>{err}</p>
          </div>
        )}

        <form className="form" autoComplete="on" style={{ marginTop: 14 }} onSubmit={onSubmit}>
          <div className="form__row">
            <label htmlFor="email">Email</label>
            <input
              id="email" name="email" type="email" required
              placeholder="nama@disperkimtan.go.id" autoFocus
              value={email} onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </div>

          <div className="form__row">
            <label htmlFor="password">Kata Sandi</label>
            <div className="form__row" style={{ display: "flex", gap: 8 }}>
              <input
                id="password" name="password" type={showPw ? "text" : "password"}
                required placeholder="••••••••" minLength={6}
                value={password} onChange={(e) => setPassword(e.target.value)}
                disabled={loading} style={{ flex: 1 }}
              />
              <button
                type="button" className="btn"
                onClick={() => setShowPw((s) => !s)}
                aria-label={showPw ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              >
                {showPw ? "Sembunyi" : "Tampil"}
              </button>
            </div>
          </div>

          <div className="form__row" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <label style={{ display: "flex", alignItems: "center", gap: ".5rem" }}>
              <input
                type="checkbox" checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                style={{ accentColor: "#2563eb" }} disabled={loading}
              />
              <span>Ingat saya</span>
            </label>
            <span className="muted" aria-disabled="true">Lupa kata sandi?</span>
          </div>

          <button className="btn btn-primary" type="submit" style={{ width: "100%" }} disabled={loading}>
            {loading ? "Memproses..." : "Masuk"}
          </button>

          <p className="muted" style={{ marginTop: ".75rem" }}>
            Butuh akses? Hubungi administrator untuk dibuatkan akun.
          </p>
        </form>
      </div>
    </section>
  );
}

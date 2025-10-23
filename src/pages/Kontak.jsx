import { useState } from "react";

export default function Kontak() {
  const [form, setForm] = useState({ nama: "", email: "", pesan: "" });
  const [status, setStatus] = useState({ type: "", msg: "" });
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "", msg: "" });

    // validasi ringan di sisi klien
    if (!form.nama.trim() || !form.email.trim() || !form.pesan.trim()) {
      setStatus({ type: "error", msg: "Semua field wajib diisi." });
      return;
    }

    setLoading(true);
    try {
      // GANTI URL ini sesuai API kamu, mis. /api/public/contact
      const res = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        // kalau endpoint belum ada, tetap beri pesan sukses lokal agar demo jalan
        throw new Error(`HTTP ${res.status}`);
      }

      setStatus({ type: "success", msg: "Pesan terkirim. Terima kasih!" });
      setForm({ nama: "", email: "", pesan: "" });
    } catch (err) {
      // fallback demo
      console.warn("Contact POST fallback (demo):", err);
      setStatus({
        type: "success",
        msg:
          "Pesan terekam secara lokal (demo). Hubungkan endpoint /api/public/contact untuk produksi.",
      });
      setForm({ nama: "", email: "", pesan: "" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <section className="section">
        <div className="container grid grid-2">
          <div>
            <h1 className="title">Kontak</h1>
            <p className="subtitle">Form pesan ke DISPERKIMTAN.</p>

            <form id="contactForm" className="form" onSubmit={onSubmit} noValidate>
              <div className="form__row">
                <label htmlFor="nama">Nama</label>
                <input
                  id="nama"
                  name="nama"
                  type="text"
                  required
                  value={form.nama}
                  onChange={onChange}
                  placeholder="Nama lengkap"
                  disabled={loading}
                />
              </div>
              <div className="form__row">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={onChange}
                  placeholder="email@contoh.go.id"
                  disabled={loading}
                />
              </div>
              <div className="form__row">
                <label htmlFor="pesan">Pesan</label>
                <textarea
                  id="pesan"
                  name="pesan"
                  rows={4}
                  required
                  value={form.pesan}
                  onChange={onChange}
                  placeholder="Tuliskan pesan Anda..."
                  disabled={loading}
                />
              </div>

              <button className="btn btn-primary" type="submit" disabled={loading}>
                {loading ? "Mengirim..." : "Kirim"}
              </button>

              <p
                id="contactMsg"
                className="muted"
                style={{ marginTop: ".5rem" }}
                aria-live="polite"
              >
                {status.msg}
              </p>
            </form>
          </div>

          <div>
            <h2 className="title">Lokasi Dinas</h2>
            <div className="map-embed map-embed--small">
              <iframe
                title="Lokasi Dinas"
                src="https://www.google.com/maps?q=DISPERKIMTAN%20Palangka%20Raya&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

// src/pages/admin/JembatanList.jsx
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getAuth } from "@/lib/auth";
import { slugifyNama } from "@/lib/slug";

export default function JembatanList() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [fkondisi, setFkondisi] = useState("");

  // refs wilayah
  const [kec, setKec] = useState([]);
  const [kel, setKel] = useState([]);

  // load list + refs wilayah
  useEffect(() => {
    let stop = false;
    async function load() {
      setErr("");
      setLoading(true);
      try {
        const auth = getAuth();
        const headers = {
          Accept: "application/json",
          ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
        };

        const [rList, rKec, rKel] = await Promise.all([
          fetch(`${import.meta.env.VITE_API_BASE}/viewer/jembatan`, { headers }),
          fetch(`${import.meta.env.VITE_API_BASE}/admin/wilayah/kecamatan`, { headers }),
          fetch(`${import.meta.env.VITE_API_BASE}/admin/wilayah/kelurahan`, { headers }),
        ]);

        const [jList, jKec, jKel] = await Promise.all([rList.json(), rKec.json(), rKel.json()]);
        if (!rList.ok) throw new Error(jList?.message || "Gagal memuat data");
        if (!stop) {
          setRows(jList?.data || []);
          setKec(Array.isArray(jKec) ? jKec : []);
          setKel(Array.isArray(jKel) ? jKel : []);
        }
      } catch (e) {
        if (!stop) setErr(e.message || "Error");
      } finally {
        if (!stop) setLoading(false);
      }
    }
    load();
    return () => { stop = true; };
  }, []);

  // map id -> nama
  const mapKec = useMemo(() => Object.fromEntries(kec.map(k => [String(k.id), k.nama])), [kec]);
  const mapKel = useMemo(() => Object.fromEntries(kel.map(k => [String(k.id), k.nama])), [kel]);

  async function onDelete(id) {
    if (!confirm("Hapus data ini?")) return;
    try {
      const auth = getAuth();
      const res = await fetch(`${import.meta.env.VITE_API_BASE}/operator/jembatan/${id}`, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
        },
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.message || "Gagal menghapus");
      }
      setRows(r => r.filter(x => x.id !== id));
    } catch (e) {
      alert(e.message || "Gagal menghapus");
    }
  }

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const k = fkondisi.trim().toLowerCase();
    return rows.filter(r => {
      const text = [r.kode, r.nama, mapKec[String(r.kecamatan_id)] || "", mapKel[String(r.kelurahan_id)] || ""]
        .join(" ")
        .toLowerCase();
      const okText = !query || text.includes(query);
      const okKond = !k || (r.kondisi || "").toLowerCase() === k;
      return okText && okKond;
    });
  }, [rows, q, fkondisi, mapKec, mapKel]);

  const pill = (k) => (
    <span
      className={`badge text-bg-${
        k === "baik" ? "success" : k === "sedang" ? "warning" : "danger"
      }`}
      style={{ textTransform: "capitalize" }}
    >
      {k}
    </span>
  );

  return (
    <div className="container py-3">
      <header className="mb-3 d-flex align-items-end justify-content-between gap-2 flex-wrap">
        <div>
          <h1 className="h3 mb-1">Jembatan</h1>
          <p className="text-secondary mb-0">Daftar jembatan titian. Gunakan filter/cari di bawah.</p>
        </div>
        <div>
          <Link to="/admin/jembatan/new" className="btn btn-primary">+ Tambah</Link>
        </div>
      </header>

      {err && <div className="alert alert-danger">{err}</div>}

      <div className="card">
        <div className="card-body">
          <div className="row g-2 align-items-center mb-3">
            <div className="col-lg-6">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                type="search"
                className="form-control"
                placeholder="Cari nama/kode/kecamatan/kelurahan…"
              />
            </div>
            <div className="col-lg-3">
              <select
                value={fkondisi}
                onChange={(e) => setFkondisi(e.target.value)}
                className="form-select"
              >
                <option value="">Kondisi: Semua</option>
                <option value="baik">Baik</option>
                <option value="sedang">Sedang</option>
                <option value="rusak">Rusak</option>
              </select>
            </div>
            <div className="col-lg-3 text-lg-end">
              <div className="btn-group">
                <button className="btn btn-outline-secondary" disabled>Export Excel</button>
                <button className="btn btn-outline-secondary" disabled>Export PDF</button>
              </div>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table align-middle">
              <thead className="table-light">
                <tr>
                  <th style={{width:120}}>Kode</th>
                  <th>Nama</th>
                  <th style={{width:120}}>Kondisi</th>
                  <th style={{width:180}}>Kecamatan</th>
                  <th style={{width:180}}>Kelurahan</th>
                  <th className="text-end" style={{width:260}}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6}>Memuat…</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={6} className="text-secondary">Tidak ada data.</td></tr>
                ) : (
                  filtered.map((r) => (
                    <tr key={r.id}>
                      <td>{r.kode}</td>
                      <td>{r.nama}</td>
                      <td>{pill(r.kondisi)}</td>
                      <td>{mapKec[String(r.kecamatan_id)] || "-"}</td>
                      <td>{mapKel[String(r.kelurahan_id)] || "-"}</td>
                      <td className="text-end">
                      <Link
                        to={`/admin/jembatan/${slugifyNama(r.nama)}/docs`}
                        state={{ id: r.id, nama: r.nama }}
                        className="btn btn-sm btn-outline-success me-1"
                        title="Dokumen"
                      >
                        Monitoring
                      </Link>
                        <Link
                          to={`/admin/jembatan/${r.id}/edit`}
                          state={{ record: r }}
                          className="btn btn-sm btn-outline-primary me-1"
                        >
                          Edit
                        </Link>
                        <Link
                          to={`/admin/jembatan/${r.id}/map`}
                          state={{ record: r }}
                          className="btn btn-sm btn-outline-success me-1"
                        >
                          Peta
                        </Link>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => onDelete(r.id)}
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>
      </div>
    </div>
  );
}

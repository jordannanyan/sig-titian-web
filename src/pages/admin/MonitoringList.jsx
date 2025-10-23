// src/pages/admin/MonitoringList.jsx
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { getAuth } from "@/lib/auth";

const VIEWER_MONITOR_URL = `${import.meta.env.VITE_API_BASE}/viewer/monitoring`; // ganti kalau endpoint-mu beda

export default function MonitoringList() {
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // filters (sinkron dengan querystring biar bisa di-share)
  const [q, setQ] = useState(sp.get("s") || "");
  const [fkondisi, setFkondisi] = useState(sp.get("kondisi") || "");
  const [page, setPage] = useState(Number(sp.get("page") || 1));

  // pagination meta (Laravel style)
  const [meta, setMeta] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 20,
    total: 0,
  });

  // load list
  useEffect(() => {
    let stop = false;
    async function load() {
      setErr("");
      setLoading(true);
      try {
        const auth = getAuth();
        const url = new URL(VIEWER_MONITOR_URL);
        if (q) url.searchParams.set("s", q);
        if (fkondisi) url.searchParams.set("kondisi", fkondisi);
        url.searchParams.set("page", String(page));

        const res = await fetch(url.toString(), {
          headers: {
            Accept: "application/json",
            ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
          },
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json?.message || "Gagal memuat data monitoring");
        if (stop) return;

        setRows(json?.data || []);
        setMeta({
          current_page: json?.current_page || 1,
          last_page: json?.last_page || 1,
          per_page: json?.per_page || 20,
          total: json?.total || 0,
        });
      } catch (e) {
        if (!stop) setErr(e.message || "Error");
      } finally {
        if (!stop) setLoading(false);
      }
    }
    load();
    return () => { stop = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, fkondisi, page]);

  // sinkron ke querystring
  useEffect(() => {
    const next = new URLSearchParams();
    if (q) next.set("s", q);
    if (fkondisi) next.set("kondisi", fkondisi);
    if (page > 1) next.set("page", String(page));
    setSp(next, { replace: true });
  }, [q, fkondisi, page, setSp]);

  // kecil: formatter tanggal
  function fmtDate(s) {
    if (!s) return "—";
    try {
      const d = new Date(s);
      return d.toLocaleDateString("id-ID", { year: "numeric", month: "short", day: "2-digit" });
    } catch { return s; }
  }

  // badge kondisi
  const pill = (k) => (
    <span
      className={`badge text-bg-${
        k === "baik" ? "success" : k === "sedang" ? "warning" : "danger"
      }`}
      style={{ textTransform: "capitalize" }}
    >
      {k || "—"}
    </span>
  );

  // Pagination UI sederhana
  function Pager() {
    if (meta.last_page <= 1) return null;
    const canPrev = meta.current_page > 1;
    const canNext = meta.current_page < meta.last_page;
    return (
      <div className="d-flex justify-content-between align-items-center mt-3">
        <div className="text-secondary small">
          Menampilkan halaman {meta.current_page} / {meta.last_page} • Total {meta.total}
        </div>
        <div className="btn-group">
          <button className="btn btn-outline-secondary" disabled={!canPrev}
            onClick={() => setPage((p) => Math.max(1, p - 1))}>
            &laquo; Prev
          </button>
          <button className="btn btn-outline-secondary" disabled={!canNext}
            onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}>
            Next &raquo;
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-3">
      <header className="mb-3 d-flex align-items-end justify-content-between gap-2 flex-wrap">
        <div>
          <h1 className="h3 mb-1">Monitoring</h1>
          <p className="text-secondary mb-0">Catatan monitoring jembatan (read-only).</p>
        </div>
      </header>

      {err && <div className="alert alert-danger">{err}</div>}

      <div className="card">
        <div className="card-body">
          {/* Filters */}
          <div className="row g-2 align-items-center mb-3">
            <div className="col-lg-6">
              <input
                value={q}
                onChange={(e) => { setPage(1); setQ(e.target.value); }}
                type="search"
                className="form-control"
                placeholder="Cari jembatan/catatan/petugas…"
              />
            </div>
            <div className="col-lg-3">
              <select
                value={fkondisi}
                onChange={(e) => { setPage(1); setFkondisi(e.target.value); }}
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

          {/* Table */}
          <div className="table-responsive">
            <table className="table align-middle">
              <thead className="table-light">
                <tr>
                  <th style={{width: 120}}>Tanggal</th>
                  <th>Jembatan</th>
                  <th style={{width: 120}}>Kondisi</th>
                  <th>Catatan</th>
                  <th style={{width: 120}} className="text-end">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={5}>Memuat…</td></tr>
                ) : rows.length === 0 ? (
                  <tr><td colSpan={5} className="text-secondary">Tidak ada data.</td></tr>
                ) : (
                  rows.map((r) => (
                    <tr key={r.id}>
                      <td>{fmtDate(r.tanggal || r.created_at)}</td>
                      <td>
                        <div className="fw-semibold">{r.jembatan_nama || r.jembatan?.nama || "—"}</div>
                        <div className="text-secondary small">{r.jembatan_kode || r.jembatan?.kode || "—"}</div>
                      </td>
                      <td>{pill(r.kondisi)}</td>
                      <td className="text-truncate" style={{maxWidth: 360}}>{r.catatan || "—"}</td>
                      <td className="text-end">
                        {/* tombol Peta: arahkan ke peta jembatan id terkait */}
                        {r.jembatan_id ? (
                          <Link to={`/admin/jembatan/${r.jembatan_id}/map`} className="btn btn-sm btn-outline-success me-1">
                            Peta
                          </Link>
                        ) : null}
                        {/* detail (optional, read-only) */}
                        <button
                          className="btn btn-sm btn-outline-secondary"
                          disabled
                          title="Detail monitoring (coming soon)"
                        >
                          Detail
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <Pager />
        </div>
      </div>
    </div>
  );
}

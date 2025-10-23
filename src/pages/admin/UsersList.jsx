import { useEffect, useMemo, useState } from "react";
import { getAuth } from "@/lib/auth";

export default function UsersList() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // pagination meta dari API
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);

  // client-side search + filter role
  const [q, setQ] = useState("");
  const [frole, setFrole] = useState("");

  useEffect(() => {
    let stop = false;
    async function load() {
      setErr("");
      setLoading(true);
      try {
        const auth = getAuth();
        const url = `${import.meta.env.VITE_API_BASE}/admin/users?page=${page}`;
        const res = await fetch(url, {
          headers: {
            Accept: "application/json",
            ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
          },
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json?.message || "Gagal memuat pengguna");
        if (stop) return;
        setRows(json?.data || []);
        setLastPage(json?.last_page || 1);
        setTotal(json?.total || 0);
      } catch (e) {
        if (!stop) setErr(e.message || "Error");
      } finally {
        if (!stop) setLoading(false);
      }
    }
    load();
    return () => { stop = true; };
  }, [page]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const fr = frole.trim().toLowerCase();
    return rows.filter((u) => {
      const text = [u.name, u.email].join(" ").toLowerCase();
      const roles = (u.roles || []).map(r => r.name.toLowerCase());
      const okText = !query || text.includes(query);
      const okRole = !fr || roles.includes(fr);
      return okText && okRole;
    });
  }, [rows, q, frole]);

  const badgeRole = (name) => (
    <span key={name} className="badge text-bg-secondary me-1" style={{ textTransform: "capitalize" }}>
      {name}
    </span>
  );

  const badgeActive = (v) =>
    v ? <span className="badge text-bg-success">Aktif</span>
      : <span className="badge text-bg-secondary">Nonaktif</span>;

  const fmt = (s) => {
    try { return new Date(s).toLocaleString("id-ID"); } catch { return s || "—"; }
  };

  const go = (p) => {
    if (p < 1 || p > lastPage || p === page) return;
    setPage(p);
  };

  // ambil daftar role unik (untuk filter dropdown)
  const allRoles = useMemo(() => {
    const set = new Set();
    rows.forEach(u => (u.roles || []).forEach(r => set.add(r.name)));
    return Array.from(set);
  }, [rows]);

  return (
    <div className="container py-3">
      <header className="mb-3 d-flex align-items-end justify-content-between gap-2 flex-wrap">
        <div>
          <h1 className="h3 mb-1">Pengguna</h1>
          <p className="text-secondary mb-0">Manajemen akun & peran. (tampilan data)</p>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary" disabled>+ Tambah (coming soon)</button>
        </div>
      </header>

      {err && <div className="alert alert-danger">{err}</div>}

      <div className="card">
        <div className="card-body">
          {/* Filter bar */}
          <div className="row g-2 align-items-center mb-3">
            <div className="col-lg-6">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                type="search"
                className="form-control"
                placeholder="Cari nama/email…"
              />
            </div>
            <div className="col-lg-3">
              <select
                value={frole}
                onChange={(e) => setFrole(e.target.value)}
                className="form-select"
              >
                <option value="">Semua peran</option>
                {allRoles.map((r) => (
                  <option key={r} value={r.toLowerCase()}>{r}</option>
                ))}
              </select>
            </div>
            <div className="col-lg-3 text-lg-end">
              <div className="text-secondary small">
                Total server: <b>{total}</b> • Halaman: <b>{page}/{lastPage}</b>
              </div>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table align-middle">
              <thead className="table-light">
                <tr>
                  <th style={{width:70}}>ID</th>
                  <th>Nama</th>
                  <th>Email</th>
                  <th style={{width:160}}>Peran</th>
                  <th style={{width:100}}>Status</th>
                  <th style={{width:190}}>Dibuat</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6}>Memuat…</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={6} className="text-secondary">Tidak ada data.</td></tr>
                ) : (
                  filtered.map((u) => (
                    <tr key={u.id}>
                      <td>{u.id}</td>
                      <td className="fw-semibold">{u.name}</td>
                      <td><code>{u.email}</code></td>
                      <td>
                        {(u.roles || []).length
                          ? (u.roles || []).map((r) => badgeRole(r.name))
                          : <span className="text-secondary small">—</span>}
                      </td>
                      <td>{badgeActive(!!u.is_active)}</td>
                      <td className="text-secondary small">{fmt(u.created_at)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="d-flex justify-content-between align-items-center mt-2">
            <div className="text-secondary small">
              Menampilkan halaman <b>{page}</b> dari <b>{lastPage}</b>
            </div>
            <div className="btn-group">
              <button className="btn btn-outline-secondary" onClick={() => go(page - 1)} disabled={page <= 1}>
                « Prev
              </button>
              <button className="btn btn-outline-secondary" onClick={() => go(page + 1)} disabled={page >= lastPage}>
                Next »
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

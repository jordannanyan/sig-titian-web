import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { getAuth } from "@/lib/auth";
import { deslugifyNama } from "@/lib/slug";

export default function JembatanDocs() {
  const { namaSlug } = useParams();
  const { state } = useLocation(); // bisa berisi { id, nama } dari List
  const [bridgeId, setBridgeId] = useState(state?.id || null);
  const [bridgeName, setBridgeName] = useState(state?.nama || deslugifyNama(namaSlug));
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // Laravel biasanya serve file via /storage
  const FILE_BASE = `${import.meta.env.VITE_API_BASE}/storage/`;

  // Step 1: kalau tidak ada id, resolve dari nama (slug) → id lewat /viewer/jembatan?s=
  useEffect(() => {
    if (bridgeId) return; // sudah ada
    let stop = false;
    async function resolveId() {
      if (!bridgeName) return;
      setErr("");
      try {
        const auth = getAuth();
        const url = `${import.meta.env.VITE_API_BASE}/viewer/jembatan?s=${encodeURIComponent(bridgeName)}`;
        const res = await fetch(url, {
          headers: {
            Accept: "application/json",
            ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
          },
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json?.message || "Gagal mencari jembatan");

        const list = Array.isArray(json?.data) ? json.data : [];
        // cari exact match nama (case-insensitive); fallback ke yang mengandung
        const exact = list.find(
          (r) => (r.nama || "").trim().toLowerCase() === bridgeName.trim().toLowerCase()
        );
        const candidate = exact || list[0];
        if (!candidate) throw new Error("Jembatan tidak ditemukan");
        if (!stop) {
          setBridgeId(candidate.id);
          setBridgeName(candidate.nama || bridgeName);
        }
      } catch (e) {
        if (!stop) setErr(e.message || "Gagal resolve ID");
      }
    }
    resolveId();
    return () => { stop = true; };
  }, [bridgeId, bridgeName]);

  // Step 2: kalau sudah ada id → load dokumen
  useEffect(() => {
    if (!bridgeId) return;
    let stop = false;
    async function loadDocs() {
      setErr("");
      setLoading(true);
      try {
        const auth = getAuth();
        const url = `${import.meta.env.VITE_API_BASE}/operator/jembatan/${bridgeId}/dokumen`;
        const res = await fetch(url, {
          headers: {
            Accept: "application/json",
            ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
          },
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json?.message || "Gagal memuat dokumen");
        if (!stop) setRows(Array.isArray(json) ? json : []);
      } catch (e) {
        if (!stop) setErr(e.message || "Error");
      } finally {
        if (!stop) setLoading(false);
      }
    }
    loadDocs();
    return () => { stop = true; };
  }, [bridgeId]);

  const isImage = (d) => {
    const p = (d?.path || "").toLowerCase();
    return d?.jenis?.toLowerCase() === "foto" || /\.(png|jpe?g|gif|webp|bmp|svg)$/.test(p);
  };
  const fileUrl = (d) => FILE_BASE + (d?.path || "");
  const fmt = (s) => {
    if (!s) return "—";
    try { return new Date((s || "").replace(" ", "T")).toLocaleString("id-ID"); }
    catch { return s; }
  };

  return (
    <div className="container py-3">
      <header className="mb-3 d-flex align-items-end justify-content-between gap-2 flex-wrap">
        <div>
          <h1 className="h4 mb-1">Dokumen: {bridgeName || "(memuat…)"}</h1>
          <p className="text-secondary mb-0">
            Foto & berkas terkait jembatan {bridgeId ? `#${bridgeId}` : ""}.
          </p>
        </div>
        <div className="d-flex gap-2">
          {/* tombol peta/edit geom bila sudah ada id */}
          {bridgeId && (
            <Link to={`/admin/jembatan/${bridgeId}/map`} className="btn btn-outline-success">
              Lihat Peta / Edit Geom
            </Link>
          )}
          <Link to="/admin/jembatan" className="btn btn-outline-secondary">Kembali</Link>
        </div>
      </header>

      {err && <div className="alert alert-danger">{err}</div>}

      <div className="card">
        <div className="card-body">
          {!bridgeId ? (
            <div>Mencari jembatan…</div>
          ) : loading ? (
            <div>Memuat…</div>
          ) : rows.length === 0 ? (
            <div className="text-secondary">Belum ada dokumen.</div>
          ) : (
            <>
              <div className="mb-2 text-secondary small">
                Total: <b>{rows.length}</b> dokumen
              </div>
              <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 g-3">
                {rows.map((d) => (
                  <div key={d.id} className="col">
                    <div className="card h-100">
                      {isImage(d) ? (
                        <a href={fileUrl(d)} target="_blank" rel="noreferrer" className="ratio ratio-16x9">
                          {/* eslint-disable-next-line jsx-a11y/alt-text */}
                          <img
                            src={fileUrl(d)}
                            style={{ objectFit: "cover", width: "100%", height: "100%" }}
                          />
                        </a>
                      ) : (
                        <div className="ratio ratio-16x9 d-flex align-items-center justify-content-center bg-light">
                          <div className="text-secondary">Berkas</div>
                        </div>
                      )}
                      <div className="card-body">
                        <div className="fw-semibold text-truncate" title={d.nama_file || d.path}>
                          {d.nama_file || d.path?.split("/").pop() || "(tanpa nama)"}
                        </div>
                        <div className="text-secondary small">
                          Jenis: {d.jenis || "-"} • Diunggah: {fmt(d.uploaded_at)}
                        </div>
                      </div>
                      <div className="card-footer bg-white d-flex justify-content-between">
                        <a className="btn btn-sm btn-outline-primary" href={fileUrl(d)} target="_blank" rel="noreferrer">
                          Buka
                        </a>
                        <button
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => navigator.clipboard.writeText(fileUrl(d)).then(() => alert("URL disalin"))}
                        >
                          Salin URL
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

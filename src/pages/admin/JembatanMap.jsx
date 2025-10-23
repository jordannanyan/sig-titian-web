import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getAuth } from "@/lib/auth";

/**
 * Loader kecil untuk CDN Leaflet & Leaflet.draw
 */
function useLeafletCdn() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    function ensureLink(href) {
      if ([...document.styleSheets].some(s => s.href && s.href.includes(href))) return;
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      document.head.appendChild(link);
    }
    function ensureScript(src) {
      return new Promise((resolve, reject) => {
        if ([...document.scripts].some(s => s.src && s.src.includes(src))) return resolve();
        const sc = document.createElement("script");
        sc.src = src;
        sc.async = true;
        sc.onload = () => resolve();
        sc.onerror = (e) => reject(e);
        document.body.appendChild(sc);
      });
    }

    (async () => {
      try {
        // CSS
        ensureLink("https://unpkg.com/leaflet@1.9.4/dist/leaflet.css");
        ensureLink("https://unpkg.com/leaflet-draw@1.0.4/dist/leaflet.draw.css");
        // JS (urutannya penting)
        await ensureScript("https://unpkg.com/leaflet@1.9.4/dist/leaflet.js");
        await ensureScript("https://unpkg.com/leaflet-draw@1.0.4/dist/leaflet.draw.js");
        if (!cancelled) setReady(true);
      } catch {
        if (!cancelled) setReady(false);
      }
    })();

    return () => { cancelled = true; };
  }, []);

  return ready;
}

export default function JembatanMap() {
  const { id } = useParams();
  const ready = useLeafletCdn();
  const mapRef = useRef(null);
  const groupRef = useRef(null);
  const drawCtlRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [data, setData] = useState(null);
  const [editing, setEditing] = useState(false);

  // Ambil data jembatan (operator detail berisi geom)
  useEffect(() => {
    let stop = false;
    async function load() {
      setErr(""); setLoading(true);
      try {
        const auth = getAuth();
        const res = await fetch(`${import.meta.env.VITE_API_BASE}/operator/jembatan/${id}`, {
          headers: {
            Accept: "application/json",
            ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
          },
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json?.message || "Gagal memuat detail jembatan");
        if (!stop) setData(json);
      } catch (e) {
        if (!stop) setErr(e.message || "Error");
      } finally {
        if (!stop) setLoading(false);
      }
    }
    load();
    return () => { stop = true; };
  }, [id]);

  // Init & render peta
  useEffect(() => {
    if (!ready || !data) return;
    const L = window.L;
    if (!L) return;

    // init map sekali
    if (!mapRef.current) {
      mapRef.current = L.map("map-jembatan", { center: [-2.209, 113.917], zoom: 13 });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 20 }).addTo(mapRef.current);
      groupRef.current = L.featureGroup().addTo(mapRef.current);
    }

    const map = mapRef.current;
    const group = groupRef.current;
    group.clearLayers();

    // jika ada geometry -> render sebagai polyline
    const g = data?.geom;
    let hasLine = false;
    if (g && g.type === "LineString" && Array.isArray(g.coordinates)) {
      // GeoJSON coords [lng, lat] → Leaflet [lat,lng]
      const latlngs = g.coordinates.map(c => [c[1], c[0]]);
      if (latlngs.length >= 2) {
        const line = window.L.polyline(latlngs, { color: "#2563eb", weight: 6 }).addTo(group);
        hasLine = true;
        map.fitBounds(line.getBounds(), { padding: [40, 40] });
      }
    }
    if (!hasLine) {
      // fallback view
      map.setView([-2.209, 113.917], 13);
    }

    // siapkan draw control (sekali saja)
    if (!drawCtlRef.current) {
      const drawnLayer = group; // gunakan group yang sama
      drawCtlRef.current = new L.Control.Draw({
        draw: {
          polygon: false, rectangle: false, circle: false, circlemarker: false, marker: false,
          polyline: { shapeOptions: { color: "#10b981", weight: 6 } }, // warna hijau saat edit
        },
        edit: { featureGroup: drawnLayer, remove: true }
      });
    }

    // event untuk update saat created/edit/delete (hanya aktif ketika editing=true)
    function onCreated(e) { /* biarkan user gambar, tidak langsung simpan */ }
    function onEdited() { /* noop */ }
    function onDeleted() { /* noop */ }

    map.on(L.Draw.Event.CREATED, onCreated);
    map.on(L.Draw.Event.EDITED, onEdited);
    map.on(L.Draw.Event.DELETED, onDeleted);

    return () => {
      map.off(L.Draw.Event.CREATED, onCreated);
      map.off(L.Draw.Event.EDITED, onEdited);
      map.off(L.Draw.Event.DELETED, onDeleted);
    };
  }, [ready, data]);

  function enableEdit() {
    const L = window.L;
    if (!L || !mapRef.current || !drawCtlRef.current) return;
    if (editing) return;
    setEditing(true);
    mapRef.current.addControl(drawCtlRef.current);
  }

  function cancelEdit() {
    const L = window.L;
    if (!L || !mapRef.current || !drawCtlRef.current) return;
    setEditing(false);
    mapRef.current.removeControl(drawCtlRef.current);
    // tidak mengubah layer; hanya menutup toolbar
  }

  async function saveGeom() {
    if (!groupRef.current) return;
    const layers = groupRef.current.getLayers();

    // ambil polyline pertama (kalau ada lebih dari satu, ambil yang paling akhir)
    let line = null;
    for (let i = layers.length - 1; i >= 0; i--) {
      if (layers[i] instanceof window.L.Polyline) { line = layers[i]; break; }
    }
    if (!line) return alert("Garis belum digambar.");

    const latlngs = line.getLatLngs();
    if (!Array.isArray(latlngs) || latlngs.length < 2) {
      return alert("Minimal 2 titik.");
    }

    // siapkan body coords: [[lat,lng], ...] (sesuai endpoint setGeomCoords)
    const coords = latlngs.map(p => [p.lat, p.lng]);

    try {
      const auth = getAuth();
      const res = await fetch(`${import.meta.env.VITE_API_BASE}/operator/jembatan/${id}/geom-coords`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
        },
        body: JSON.stringify({ coords }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j?.message || "Gagal menyimpan geometri");

      alert("Geometri tersimpan.");
      setEditing(false);
      // refresh data agar warna/garis kembali ke warna default
      // (biar simpel, ambil ulang detail)
      (async () => {
        setLoading(true);
        try {
          const res2 = await fetch(`${import.meta.env.VITE_API_BASE}/operator/jembatan/${id}`, {
            headers: {
              Accept: "application/json",
              ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
            },
          });
          const j2 = await res2.json();
          if (res2.ok) setData(j2);
        } finally {
          setLoading(false);
        }
      })();

      // tutup toolbar
      if (mapRef.current && drawCtlRef.current) {
        mapRef.current.removeControl(drawCtlRef.current);
      }
    } catch (e) {
      alert(e.message || "Error");
    }
  }

  return (
    <div className="container py-3">
      <header className="mb-3 d-flex align-items-end justify-content-between gap-2 flex-wrap">
        <div>
          <h1 className="h4 mb-1">Peta Jembatan</h1>
          <p className="text-secondary mb-0">Lihat & edit geometri garis jembatan.</p>
        </div>
        <div className="d-flex gap-2">
          <Link to={`/admin/jembatan/${id}/edit`} className="btn btn-outline-primary">Edit Data</Link>
          {!editing ? (
            <button className="btn btn-success" onClick={enableEdit} disabled={!ready || loading}>
              ✏️ Edit Garis
            </button>
          ) : (
            <>
              <button className="btn btn-primary" onClick={saveGeom}>💾 Simpan</button>
              <button className="btn btn-outline-secondary" onClick={cancelEdit}>Batal</button>
            </>
          )}
        </div>
      </header>

      {err && <div className="alert alert-danger">{err}</div>}

      <div className="row g-3">
        <div className="col-lg-8">
          <div className="card">
            <div className="card-body">
              {!ready ? (
                <div className="text-secondary">Memuat peta…</div>
              ) : (
                <div id="map-jembatan" style={{ height: 520, borderRadius: 8, overflow: "hidden" }} className="border" />
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card">
            <div className="card-body">
              <h6 className="mb-2">Informasi Jembatan</h6>
              {loading ? (
                <div className="text-secondary">Memuat…</div>
              ) : data ? (
                <ul className="list-group list-group-flush">
                  <li className="list-group-item d-flex justify-content-between">
                    <span>Kode</span><span className="fw-semibold">{data.kode}</span>
                  </li>
                  <li className="list-group-item d-flex justify-content-between">
                    <span>Nama</span><span className="fw-semibold">{data.nama}</span>
                  </li>
                  <li className="list-group-item d-flex justify-content-between">
                    <span>Kondisi</span>
                    <span className={`badge text-bg-${
                      data.kondisi === "baik" ? "success" : data.kondisi === "sedang" ? "warning" : "danger"
                    }`} style={{ textTransform: "capitalize" }}>
                      {data.kondisi}
                    </span>
                  </li>
                  <li className="list-group-item d-flex justify-content-between">
                    <span>Tipe</span><span className="fw-semibold">{data.tipe || "-"}</span>
                  </li>
                  <li className="list-group-item d-flex justify-content-between">
                    <span>Material</span><span className="fw-semibold">{data.material || "-"}</span>
                  </li>
                  <li className="list-group-item d-flex justify-content-between">
                    <span>Tahun Bangun</span><span className="fw-semibold">{data.tahun_bangun ?? "-"}</span>
                  </li>
                  <li className="list-group-item d-flex justify-content-between">
                    <span>Sungai</span><span className="fw-semibold">{data.sungai || "-"}</span>
                  </li>
                </ul>
              ) : (
                <div className="text-secondary">Data tidak ditemukan.</div>
              )}
              <div className="small text-secondary mt-3">
                Simpan geometri menggunakan tombol <strong>💾 Simpan</strong>.  
                Endpoint: <code>/api/operator/jembatan/{id}/geom-coords</code>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}

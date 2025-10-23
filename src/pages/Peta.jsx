import { useEffect, useMemo, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";

// warna status
const COLOR = { Baik: "#2563eb", Sedang: "#f59e0b", Rusak: "#ef4444" };
// pusat kota (boleh kamu ganti)
const CENTER = [-2.209, 113.917];

export default function Peta() {
    const mapRef = useRef(null);
    const groupRef = useRef(null);
    const baseOSMRef = useRef(null);
    const satRef = useRef(null);
    const [layerMode, setLayerMode] = useState("osm");

    const [features, setFeatures] = useState([]); // GeoJSON features
    const [visible, setVisible] = useState({ Baik: true, Sedang: true, Rusak: true });
    const [ready, setReady] = useState(false);

    // ambil data dari API publik
    useEffect(() => {
        let ignore = false;
        (async () => {
            try {
                const res = await fetch(`${import.meta.env.VITE_API_BASE}/public/jembatan`); 
                if (!res.ok) throw new Error("HTTP " + res.status);
                const fc = await res.json(); // ekspektasi FeatureCollection
                const feats = Array.isArray(fc?.features) ? fc.features : [];
                if (!ignore) setFeatures(feats);
            } catch (e) {
                console.error("Gagal fetch /api/public/jembatan:", e);
                if (!ignore) setFeatures([]);
            }
        })();
        return () => { ignore = true; };
    }, []);

    // inisialisasi peta sekali
    useEffect(() => {
        if (mapRef.current) return;
        // load Leaflet secara dinamis untuk menghindari SSR issue
        import("leaflet").then(L => {
            // base
            baseOSMRef.current = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                maxZoom: 19, attribution: "&copy; OSM",
            });

            mapRef.current = L.map("map", {
                center: CENTER,
                zoom: 13,
                layers: [baseOSMRef.current],
                zoomControl: false,
                preferCanvas: true,
            });

            groupRef.current = L.featureGroup().addTo(mapRef.current);
            setReady(true);
        });
    }, []);

    // render polylines saat data/visibility berubah
    useEffect(() => {
        if (!ready || !features.length) return;
        (async () => {
            const L = (await import("leaflet")).default ?? (await import("leaflet"));
            const g = groupRef.current;
            // bersihkan layer sebelumnya
            g?.clearLayers();

            // buat polyline per feature
            features.forEach((f) => {
                const condRaw = (f?.properties?.kondisi ?? "").toString().toLowerCase();
                const kondisi =
                    condRaw === "baik" ? "Baik" :
                        condRaw === "sedang" ? "Sedang" :
                            condRaw === "rusak" ? "Rusak" : "Baik"; // default biru bila kosong
                if (!visible[kondisi]) return;

                // GeoJSON coords = [lng,lat]
                let coords = [];
                try {
                    if (f?.geometry?.type === "LineString") {
                        coords = f.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
                    } else if (f?.geometry?.type === "MultiLineString") {
                        // ambil garis pertama saja supaya aman
                        const first = f.geometry.coordinates?.[0] ?? [];
                        coords = first.map(([lng, lat]) => [lat, lng]);
                    }
                } catch (_) { }

                if (coords.length < 2) return;
                const color = COLOR[kondisi] || "#2563eb";
                const line = L.polyline(coords, {
                    color,
                    weight: 7,
                    opacity: 0.85,
                    smoothFactor: 1,
                }).addTo(g);

                const nama = f?.properties?.nama ?? f?.properties?.kode ?? "Jembatan";
                const kode = f?.properties?.kode ?? "-";
                const panjang = f?.properties?.panjang_m ?? null;

                line.bindPopup(
                    `<div style="min-width:220px">
             <b>${nama}</b><br/>
             Kode: ${kode}<br/>
             Status: <span style="color:${color};font-weight:600">${kondisi}</span><br/>
             ${panjang ? `<small style="color:#64748b">Panjang: ${panjang} m</small>` : ""}
           </div>`
                );

                // tooltip di tengah
                const mid = coords[Math.floor(coords.length / 2)];
                L.circleMarker(mid, {
                    radius: 4,
                    color: "#fff",
                    weight: 2,
                    fillColor: color,
                    fillOpacity: 1,
                })
                    .addTo(g)
                    .bindTooltip(nama, { direction: "top" })
                    .on("click", () => {
                        line.openPopup();
                        mapRef.current.fitBounds(line.getBounds(), { padding: [50, 50] });
                    });

                // klik garis = zoom
                line.on("click", () => {
                    mapRef.current.fitBounds(line.getBounds(), { padding: [50, 50] });
                });
            });

            // fit bounds kalau ada fitur
            try {
                const b = g.getBounds();
                if (b.isValid()) mapRef.current.fitBounds(b, { padding: [50, 50] });
            } catch (_) { }
        })();
    }, [ready, features, visible]);

    // stats
    const stats = useMemo(() => {
        const s = { Baik: 0, Sedang: 0, Rusak: 0, total: 0 };
        features.forEach((f) => {
            const k = (f?.properties?.kondisi ?? "").toString().toLowerCase();
            if (k === "baik") s.Baik++;
            else if (k === "sedang") s.Sedang++;
            else if (k === "rusak") s.Rusak++;
            s.total++;
        });
        return s;
    }, [features]);

    // daftar jembatan (untuk list bawah)
    const listItems = useMemo(() => {
        return features
            .map((f) => {
                const condRaw = (f?.properties?.kondisi ?? "").toString().toLowerCase();
                const kondisi =
                    condRaw === "baik" ? "Baik" : condRaw === "sedang" ? "Sedang" : condRaw === "rusak" ? "Rusak" : "Baik";
                return {
                    id: f?.properties?.id ?? f?.properties?.kode ?? Math.random().toString(36),
                    nama: f?.properties?.nama ?? f?.properties?.kode ?? "Jembatan",
                    kode: f?.properties?.kode ?? "-",
                    kondisi,
                    color: COLOR[kondisi] || "#2563eb",
                    coords:
                        f?.geometry?.type === "LineString"
                            ? f.geometry.coordinates.map(([lng, lat]) => [lat, lng])
                            : (f?.geometry?.type === "MultiLineString" ? (f.geometry.coordinates?.[0] ?? []).map(([lng, lat]) => [lat, lng]) : []),
                };
            })
            .filter((it) => visible[it.kondisi]);
    }, [features, visible]);

    // ui helpers
    const toggleLayer = async () => {
        const L = (await import("leaflet")).default ?? (await import("leaflet"));
        const map = mapRef.current;
        const osm = baseOSMRef.current;

        if (!satRef.current) {
            satRef.current = L.tileLayer(
                "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
                { maxZoom: 19 }
            );
        }
        if (layerMode === "osm") {
            map.removeLayer(osm);
            satRef.current.addTo(map);
            setLayerMode("sat");
        } else {
            map.removeLayer(satRef.current);
            osm.addTo(map);
            setLayerMode("osm");
        }
        groupRef.current?.bringToFront();
    };

    const fitAll = () => {
        try {
            const b = groupRef.current.getBounds();
            if (b.isValid()) mapRef.current.fitBounds(b, { padding: [50, 50] });
        } catch (_) { }
    };

    // === RENDER ===
    return (
        <main>
            {/* INTRO + STATS */}
            <section className="section" id="peta-hero">
                <div className="container">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: "2rem", flexWrap: "wrap" }}>
                        <div style={{ flex: 1, minWidth: 300 }}>
                            <span className="badge" style={{ background: "linear-gradient(135deg,#2563eb,#3b82f6)", color: "#fff", border: "none" }}>
                                📍 Peta Interaktif
                            </span>
                            <h1 className="title" style={{ marginTop: "1rem" }}>
                                Peta Jembatan Titian Palangka Raya
                            </h1>
                            <p className="subtitle">
                                Data diambil langsung dari API publik. Klik garis jembatan untuk detail, atau gunakan filter di bawah.
                            </p>
                        </div>

                        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                            <a href="/" className="btn" style={{ background: "#fff", color: "#334155", border: "1px solid var(--border)" }}>
                                ← Kembali
                            </a>
                            <button
                                id="btnFullscreen"
                                className="btn"
                                onClick={() => {
                                    const el = document.getElementById("map");
                                    el.classList.toggle("fullscreen");
                                    setTimeout(() => mapRef.current?.invalidateSize(), 100);
                                }}
                                title="Fullscreen Map"
                            >
                                🗺️ Fullscreen
                            </button>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="stats-grid" style={{ marginTop: "2rem" }}>
                        <StatCard tone="blue" label="Kondisi Baik" value={stats.Baik} icon="✓" />
                        <StatCard tone="yellow" label="Perlu Perawatan" value={stats.Sedang} icon="⚠" />
                        <StatCard tone="red" label="Rusak Berat" value={stats.Rusak} icon="✕" />
                        <StatCard tone="gray" label="Total Jembatan" value={stats.total} icon="Σ" />
                    </div>
                </div>
            </section>

            {/* MAP + FILTER */}
            <section className="section section--alt" id="peta-section">
                <div className="container">
                    {/* Filter */}
                    <div className="filter-panel">
                        <div style={{ fontWeight: 600, marginBottom: 8 }}>🔍 Filter Kondisi:</div>
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                            {["Baik", "Sedang", "Rusak"].map((k) => (
                                <label key={k} className="filter-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={visible[k]}
                                        onChange={(e) => setVisible((v) => ({ ...v, [k]: e.target.checked }))}
                                    />
                                    <span style={{ color: COLOR[k] }}>● {k}</span>
                                </label>
                            ))}
                            <button
                                className="btn-small"
                                style={{ marginLeft: "auto" }}
                                onClick={() => setVisible({ Baik: true, Sedang: true, Rusak: true })}
                            >
                                Reset Filter
                            </button>
                        </div>
                    </div>

                    <div className="map-wrapper">
                        <div id="map" style={{ width: "100%", height: 600 }} />

                        {/* Legend */}
                        <div className="map-legend" id="legend">
                            <div className="legend-title">📊 Legenda</div>
                            <div className="legend-divider"></div>
                            {["Baik", "Sedang", "Rusak"].map((k) => (
                                <div key={k} className="legend-row">
                                    <span className="swatch swatch-line" style={{ background: COLOR[k] }}></span>
                                    <span>{k}</span>
                                    <span className="legend-count">
                                        {k === "Baik" ? stats.Baik : k === "Sedang" ? stats.Sedang : stats.Rusak}
                                    </span>
                                </div>
                            ))}
                            <div className="legend-divider"></div>
                            <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>Klik garis untuk detail</div>
                        </div>

                        {/* Controls */}
                        <div className="map-controls">
                            <button className="map-btn" title="Zoom In" onClick={() => mapRef.current?.zoomIn()}>+</button>
                            <button className="map-btn" title="Zoom Out" onClick={() => mapRef.current?.zoomOut()}>−</button>
                            <button className="map-btn" title="Reset Center" onClick={fitAll}>⌖</button>
                            <button className="map-btn" title="Toggle Layer" onClick={toggleLayer}>🗺</button>
                        </div>
                    </div>

                    {/* List */}
                    <div className="bridge-list" id="bridgeList" style={{ marginTop: "2rem" }}>
                        <h3 style={{ marginBottom: "1rem" }}>📋 Daftar Jembatan</h3>
                        <div id="bridgeListContent">
                            {listItems.map((it, idx) => (
                                <div
                                    key={it.id + "-" + idx}
                                    className="bridge-item"
                                    onClick={() => {
                                        // zoom ke polyline: cari bounds dari coords
                                        import("leaflet").then(({ latLngBounds }) => {
                                            const b = latLngBounds(it.coords);
                                            if (b.isValid()) mapRef.current.fitBounds(b, { padding: [50, 50] });
                                        });
                                    }}
                                >
                                    <div className="bridge-dot" style={{ background: it.color }}></div>
                                    <div className="bridge-info">
                                        <div className="bridge-name">{it.nama}</div>
                                        <div className="bridge-desc">Kode: {it.kode}</div>
                                    </div>
                                    <span className="bridge-status" style={{ background: `${it.color}20`, color: it.color }}>
                                        {it.kondisi}
                                    </span>
                                </div>
                            ))}
                            {listItems.length === 0 && (
                                <div className="muted">Tidak ada jembatan yang cocok dengan filter.</div>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}

function StatCard({ tone, label, value, icon }) {
    const toneCls =
        tone === "blue" ? "stat-card--blue" :
            tone === "yellow" ? "stat-card--yellow" :
                tone === "red" ? "stat-card--red" : "stat-card--gray";
    return (
        <div className={`stat-card ${toneCls}`}>
            <div className="stat-icon">{icon}</div>
            <div className="stat-value">{value ?? "-"}</div>
            <div className="stat-label">{label}</div>
        </div>
    );
}

// src/pages/admin/Dashboard.jsx
import { useEffect, useRef, useState } from "react";
import { getAuth } from "@/lib/auth";

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [data, setData] = useState(null);

  // refs untuk canvas + instance chart
  const doughnutCanvasRef = useRef(null);
  const barCanvasRef = useRef(null);
  const doughnutChartRef = useRef(null);
  const barChartRef = useRef(null);

  // fetch data
  useEffect(() => {
    let stop = false;
    async function load() {
      setErr("");
      setLoading(true);
      try {
        const auth = getAuth();
        // NOTE: VITE_API_BASE kamu sudah termasuk '/api', jadi endpoint berikut benar:
        const res = await fetch(`${import.meta.env.VITE_API_BASE}/viewer/dashboard`, {
          headers: {
            Accept: "application/json",
            ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
          },
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json?.message || "Gagal memuat data dashboard");
        if (!stop) setData(json);
      } catch (e) {
        if (!stop) setErr(e.message || "Error");
      } finally {
        if (!stop) setLoading(false);
      }
    }
    load();
    return () => {
      stop = true;
    };
  }, []);

  // siapkan map kondisi
  const kondisiMap = (data?.jembatan_per_kondisi || []).reduce(
    (acc, r) => {
      acc[r.kondisi] = r.total;
      return acc;
    },
    { baik: 0, sedang: 0, rusak: 0 }
  );

  const total = data?.total_jembatan || 0;
  const pctBaik = total ? Math.round((kondisiMap.baik / total) * 100) : 0;

  // render charts saat data berubah
  useEffect(() => {
    if (loading || !data) return;

    let cancelled = false;

    async function renderCharts() {
      const { default: Chart } = await import("chart.js/auto");

      // bersihkan instance sebelumnya jika ada
      try {
        doughnutChartRef.current?.destroy();
      } catch {}
      try {
        barChartRef.current?.destroy();
      } catch {}

      if (cancelled) return;

      // DATA & LABELS
      const labels = ["Baik", "Sedang", "Rusak"];
      const values = [kondisiMap.baik, kondisiMap.sedang, kondisiMap.rusak];

      // WARNA (selaras dengan publik)
      const colors = ["#2563eb", "#f59e0b", "#ef4444"]; // biru, kuning, merah
      const bgAlpha = 0.25;
      const bgColors = colors.map(
        (c) =>
          // ubah hex ke rgba dengan alpha
          `rgba(${parseInt(c.slice(1, 3), 16)}, ${parseInt(c.slice(3, 5), 16)}, ${parseInt(
            c.slice(5, 7),
            16
          )}, ${bgAlpha})`
      );

      // DOUGHNUT
      if (doughnutCanvasRef.current) {
        doughnutChartRef.current = new Chart(doughnutCanvasRef.current, {
          type: "doughnut",
          data: {
            labels,
            datasets: [
              {
                data: values,
                backgroundColor: bgColors,
                borderColor: colors,
                borderWidth: 1,
              },
            ],
          },
          options: {
            plugins: {
              legend: { position: "bottom" },
              tooltip: { enabled: true },
            },
            animation: { duration: 300 },
            cutout: "60%",
          },
        });
      }

      // BAR
      if (barCanvasRef.current) {
        barChartRef.current = new Chart(barCanvasRef.current, {
          type: "bar",
          data: {
            labels,
            datasets: [
              {
                label: "Jumlah",
                data: values,
                backgroundColor: bgColors,
                borderColor: colors,
                borderWidth: 1,
              },
            ],
          },
          options: {
            plugins: {
              legend: { display: false },
              tooltip: { enabled: true },
            },
            scales: {
              y: { beginAtZero: true, ticks: { precision: 0 } },
            },
            animation: { duration: 300 },
          },
        });
      }
    }

    renderCharts();

    return () => {
      cancelled = true;
      try {
        doughnutChartRef.current?.destroy();
      } catch {}
      try {
        barChartRef.current?.destroy();
      } catch {}
    };
  }, [loading, data, kondisiMap.baik, kondisiMap.sedang, kondisiMap.rusak]);

  return (
    <div className="container py-4">
      <header className="mb-4">
        <h1 className="h4 mb-1">Dashboard Admin</h1>
        <p className="text-secondary">Statistik ringkas Jembatan & Monitoring (live dari API).</p>
      </header>

      {err && <div className="alert alert-danger">{err}</div>}

      <div className="row g-3">
        <div className="col-md-4">
          <div className="card">
            <div className="card-body">
              <div className="text-secondary small">Total Jembatan</div>
              <div className="h2 fw-bold">{loading ? "—" : total}</div>
              <div className="text-secondary small">Data terdaftar</div>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card">
            <div className="card-body">
              <div className="text-secondary small">Kondisi “Baik”</div>
              <div className="h2 fw-bold">{loading ? "—" : `${pctBaik}%`}</div>
              <div className="text-secondary small">
                {loading ? "" : `${kondisiMap.baik} dari ${total}`}
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card">
            <div className="card-body">
              <div className="text-secondary small">Monitoring Bulan Ini</div>
              <div className="h2 fw-bold">
                {loading ? "—" : data?.monitoring_bulan_ini ?? 0}
              </div>
              <div className="text-secondary small">Entri monitoring</div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="row g-3 mt-1">
        <div className="col-md-6">
          <div className="card">
            <div className="card-body">
              <h6 className="card-title mb-3">Distribusi Kondisi (Doughnut)</h6>
              {loading ? (
                <div className="text-secondary">Memuat…</div>
              ) : (
                <canvas ref={doughnutCanvasRef} height="160" />
              )}
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card">
            <div className="card-body">
              <h6 className="card-title mb-3">Distribusi Kondisi (Bar)</h6>
              {loading ? (
                <div className="text-secondary">Memuat…</div>
              ) : (
                <canvas ref={barCanvasRef} height="160" />
              )}

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

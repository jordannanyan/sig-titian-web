// src/pages/admin/JembatanForm.jsx
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { getAuth } from "@/lib/auth";

const initial = {
  kode: "", nama: "", tipe: "gelagar", kondisi: "baik",
  panjang_m: "", lebar_m: "", material: "", tahun_bangun: "", sungai: "",
  kecamatan_id: "", kelurahan_id: ""
};

export default function JembatanForm(){
  const { id } = useParams();
  const isEdit = !!id;
  const nav = useNavigate();
  const loc = useLocation();
  const preset = loc.state?.record; // prefill saat klik Edit dari list

  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // referensi wilayah
  const [kec, setKec] = useState([]);
  const [kel, setKel] = useState([]);

  // load ref kec/kel
  useEffect(() => {
    let stop = false;
    (async () => {
      try {
        const auth = getAuth();
        const h = { Accept: "application/json", ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}) };
        const [rk, rl] = await Promise.all([
          fetch(`${import.meta.env.VITE_API_BASE}/admin/wilayah/kecamatan`, { headers: h }),
          fetch(`${import.meta.env.VITE_API_BASE}/admin/wilayah/kelurahan`, { headers: h }),
        ]);
        const [jk, jl] = await Promise.all([rk.json(), rl.json()]);
        if (!stop) { setKec(jk || []); setKel(jl || []); }
      } catch {}
    })();
    return () => { stop = true; };
  }, []);

  // prefill: dari state kalau ada; kalau tidak & edit, coba fetch detail
  useEffect(() => {
    let stop = false;
    if (preset) {
      setForm(prev => ({ ...prev, ...preset }));
      return;
    }
    if (isEdit) {
      (async () => {
        try {
          setLoading(true);
          setErr("");
          const auth = getAuth();
          const res = await fetch(`${import.meta.env.VITE_API_BASE}/viewer/jembatan/${id}`, {
            headers: {
              Accept: "application/json",
              ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
            },
          });
          const json = await res.json();
          if (!res.ok) throw new Error(json?.message || "Gagal memuat data");
          if (!stop) setForm(prev => ({ ...prev, ...json }));
        } catch (e) {
          if (!stop) setErr(e.message || "Gagal memuat data. Buka halaman ini dari daftar (tombol Edit) agar data ter-prefill.");
        } finally {
          if (!stop) setLoading(false);
        }
      })();
    }
    return () => { stop = true; };
  }, [isEdit, id, preset]);

  const kelFiltered = useMemo(() => {
    if (!form.kecamatan_id) return [];
    return kel.filter(x => String(x.kecamatan_id) === String(form.kecamatan_id));
  }, [kel, form.kecamatan_id]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({
      ...f,
      [name]: value,
      ...(name === "kecamatan_id" ? { kelurahan_id: "" } : null) // reset kelurahan saat ganti kecamatan
    }));
  };

  async function onSubmit(e){
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const auth = getAuth();
      const headers = {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
      };

      const payload = {
        kode: form.kode,
        nama: form.nama,
        tipe: form.tipe,
        kondisi: form.kondisi,
        panjang_m: form.panjang_m ? Number(form.panjang_m) : null,
        lebar_m: form.lebar_m ? Number(form.lebar_m) : null,
        material: form.material || null,
        tahun_bangun: form.tahun_bangun ? Number(form.tahun_bangun) : null,
        sungai: form.sungai || null,
        kecamatan_id: form.kecamatan_id ? Number(form.kecamatan_id) : null,
        kelurahan_id: form.kelurahan_id ? Number(form.kelurahan_id) : null,
      };

      const url = isEdit
        ? `${import.meta.env.VITE_API_BASE}/operator/jembatan/${id}`
        : `${import.meta.env.VITE_API_BASE}/operator/jembatan`;

      const res = await fetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers, body: JSON.stringify(payload)
      });

      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          j?.message ||
          Object.values(j?.errors || {})[0]?.[0] ||
          (isEdit ? "Gagal mengubah data" : "Gagal menyimpan data");
        throw new Error(msg);
      }

      nav("/admin/jembatan", { replace: true });
    } catch (e) {
      setErr(e.message || "Error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container py-3">
      <header className="mb-3 d-flex align-items-end justify-content-between gap-2 flex-wrap">
        <div>
          <h1 className="h3 mb-1">{isEdit ? "Ubah" : "Tambah"} Jembatan</h1>
          <p className="text-secondary mb-0">Isi data jembatan. Geometri diatur di endpoint khusus.</p>
        </div>
        <div><Link to="/admin/jembatan" className="btn btn-outline-secondary">Kembali</Link></div>
      </header>

      {err && <div className="alert alert-danger">{err}</div>}

      <form className="card" onSubmit={onSubmit}>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Kode</label>
              <input
                name="kode"
                className="form-control"
                required
                value={form.kode}
                onChange={onChange}
                disabled={loading || isEdit} // biasanya kode dikunci saat edit
              />
            </div>
            <div className="col-md-8">
              <label className="form-label">Nama</label>
              <input
                name="nama"
                className="form-control"
                required
                value={form.nama}
                onChange={onChange}
                disabled={loading}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Tipe</label>
              <select
                name="tipe"
                className="form-select"
                value={form.tipe}
                onChange={onChange}
                disabled={loading}
              >
                <option value="gelagar">Gelagar</option>
                <option value="gantung">Gantung</option>
                <option value="pelengkung">Pelengkung</option>
                <option value="box">Box</option>
                <option value="lain">Lain</option>
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Kondisi</label>
              <select
                name="kondisi"
                className="form-select"
                value={form.kondisi}
                onChange={onChange}
                disabled={loading}
              >
                <option value="baik">Baik</option>
                <option value="sedang">Sedang</option>
                <option value="rusak">Rusak</option>
              </select>
            </div>

            <div className="col-md-4">
              <label className="form-label">Material</label>
              <input
                name="material"
                className="form-control"
                value={form.material}
                onChange={onChange}
                disabled={loading}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Panjang (m)</label>
              <input
                name="panjang_m"
                type="number" step="0.01"
                className="form-control"
                value={form.panjang_m}
                onChange={onChange}
                disabled={loading}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Lebar (m)</label>
              <input
                name="lebar_m"
                type="number" step="0.01"
                className="form-control"
                value={form.lebar_m}
                onChange={onChange}
                disabled={loading}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Tahun Bangun</label>
              <input
                name="tahun_bangun"
                type="number"
                className="form-control"
                value={form.tahun_bangun}
                onChange={onChange}
                disabled={loading}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Sungai</label>
              <input
                name="sungai"
                className="form-control"
                value={form.sungai}
                onChange={onChange}
                disabled={loading}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Kecamatan</label>
              <select
                name="kecamatan_id"
                className="form-select"
                value={form.kecamatan_id}
                onChange={onChange}
                disabled={loading}
              >
                <option value="">— Pilih —</option>
                {kec.map(k => (
                  <option key={k.id} value={k.id}>{k.nama}</option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Kelurahan</label>
              <select
                name="kelurahan_id"
                className="form-select"
                value={form.kelurahan_id}
                onChange={onChange}
                disabled={loading || !form.kecamatan_id}
              >
                <option value="">— Pilih —</option>
                {kelFiltered.map(x => (
                  <option key={x.id} value={x.id}>{x.nama}</option>
                ))}
              </select>
            </div>

          </div>

          <div className="d-grid mt-3">
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? "Menyimpan..." : (isEdit ? "Simpan Perubahan" : "Simpan")}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";

/** Util: normalisasi item galeri */
function mapItem(raw) {
  return {
    id: raw.id ?? crypto.randomUUID(),
    href: raw.href,                 // url gambar besar
    thumb: raw.thumb ?? raw.href,   // url thumbnail
    category: raw.category ?? "other",
    title: raw.title ?? "",
    date: raw.date ?? "1970-01-01", // YYYY-MM-DD
  };
}

/** Lightbox sederhana berbasis overlay */
function Lightbox({ open, onClose, item }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!open || !item) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="lightbox"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,.8)",
        display: "grid",
        placeItems: "center",
        zIndex: 9999,
        padding: 16,
        cursor: "zoom-out",
      }}
    >
      <figure
        style={{ maxWidth: "min(1280px, 96vw)", margin: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={item.href}
          alt={item.title}
          style={{ width: "100%", height: "auto", borderRadius: 12 }}
        />
        <figcaption
          style={{ color: "#fff", marginTop: 8, textAlign: "center" }}
        >
          {item.title}
        </figcaption>
      </figure>
      <button
        aria-label="Tutup"
        onClick={onClose}
        style={{
          position: "fixed",
          top: 16,
          right: 16,
          background: "rgba(255,255,255,.12)",
          border: "1px solid rgba(255,255,255,.2)",
          color: "#fff",
          borderRadius: 10,
          padding: "8px 12px",
          cursor: "pointer",
        }}
      >
        ✕
      </button>
    </div>
  );
}

export default function Galeri() {
  // state kontrol
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [visibleCount, setVisibleCount] = useState(9);
  const step = 6;

  // lightbox
  const [active, setActive] = useState(null);

  // muat data dari API publik, fallback ke sample statis
  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const res = await fetch("/api/public/galeri");
        if (!res.ok) throw new Error("HTTP " + res.status);
        const json = await res.json();
        // ekspektasi API: [{id,judul,deskripsi,path,published_at}]
        const mapped = (json?.data ?? json ?? []).map((r) =>
          mapItem({
            id: r.id,
            href: r.path,
            thumb: r.thumb || r.path,
            category: r.category || "infrastruktur", // kalau API belum punya, default
            title: r.judul || "",
            date: (r.published_at || "").slice(0, 10),
          })
        );
        if (!ignore) setItems(mapped);
      } catch {
        // fallback demo (data contoh dari HTML kamu)
        const demo = [
          {
            href: "/images/infra-01.jpg",
            thumb: "/images/galeri-dinas-1.jpeg",
            category: "infrastruktur",
            title: "Jembatan Titian Sungai Kahayan",
            date: "2025-09-22",
          },
          {
            href: "/images/kegiatan-01.jpg",
            thumb: "/images/galeri-dinas-2.jpeg",
            category: "kegiatan",
            title: "Survey Lapangan Kelurahan Pahandut",
            date: "2025-09-19",
          },
          {
            href: "/images/peta-01.jpg",
            thumb: "/images/galeri-dinas-3.jpg",
            category: "peta",
            title: "Peta Sebaran Jembatan Titian",
            date: "2025-10-01",
          },
          {
            href: "/images/infra-02.jpg",
            thumb: "/images/galeri-dinas-1.jpeg",
            category: "infrastruktur",
            title: "Perbaikan Titian Kelurahan Langkai",
            date: "2025-08-28",
          },
          {
            href: "/images/kegiatan-02.jpg",
            thumb: "/images/galeri-dinas-2.jpeg",
            category: "kegiatan",
            title: "Rapat Koordinasi Monitoring",
            date: "2025-07-10",
          },
          {
            href: "/images/dokumen-01.jpg",
            thumb: "/images/galeri-dinas-3.jpg",
            category: "dokumen",
            title: "Dokumen SOP Monitoring",
            date: "2025-09-05",
          },
          {
            href: "/images/infra-03.jpg",
            thumb: "/images/galeri-dinas-1.jpeg",
            category: "infrastruktur",
            title: "Penggantian Papan Titian",
            date: "2025-06-14",
          },
          {
            href: "/images/kegiatan-03.jpg",
            thumb: "/images/galeri-dinas-2.jpeg",
            category: "kegiatan",
            title: "Pelatihan Petugas Lapangan",
            date: "2025-05-20",
          },
          {
            href: "/images/peta-02.jpg",
            thumb: "/images/galeri-dinas-3.jpg",
            category: "peta",
            title: "Peta Kondisi Titian",
            date: "2025-08-02",
          },
          {
            href: "/images/infra-04.jpg",
            thumb: "/images/galeri-dinas-1.jpeg",
            category: "infrastruktur",
            title: "Jembatan Titian Kelurahan Panarung",
            date: "2025-07-02",
          },
          {
            href: "/images/dokumen-02.jpg",
            thumb: "/images/galeri-dinas-2.jpeg",
            category: "dokumen",
            title: "Standar Data Titian",
            date: "2025-04-18",
          },
          {
            href: "/images/kegiatan-04.jpg",
            thumb: "/images/galeri-dinas-3.jpg",
            category: "kegiatan",
            title: "Sosialisasi SIG Jembatan Titian",
            date: "2025-03-09",
          },
        ].map(mapItem);
        if (!ignore) setItems(demo);
      }
    })();
    return () => {
      ignore = true;
    };
  }, []);

  // compute hasil filter+search+sort
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let arr = items.filter((it) => {
      const byCat = filter === "all" ? true : it.category === filter;
      const byText = q ? it.title.toLowerCase().includes(q) : true;
      return byCat && byText;
    });

    arr.sort((a, b) => {
      const ta = a.title.toLowerCase();
      const tb = b.title.toLowerCase();
      const da = a.date || "1970-01-01";
      const db = b.date || "1970-01-01";
      if (sortBy === "newest") return db.localeCompare(da);
      if (sortBy === "oldest") return da.localeCompare(db);
      if (sortBy === "az") return ta.localeCompare(tb);
      if (sortBy === "za") return tb.localeCompare(ta);
      return 0;
    });

    return arr;
  }, [items, filter, query, sortBy]);

  const visible = filtered.slice(0, visibleCount);
  const canLoadMore = filtered.length > visibleCount;

  // handlers
  const onFilter = (cat) => {
    setFilter(cat);
    setVisibleCount(9);
  };
  const onSearch = (e) => {
    setQuery(e.target.value);
    setVisibleCount(9);
  };
  const onSort = (e) => {
    setSortBy(e.target.value);
    setVisibleCount(9);
  };
  const onLoadMore = () => setVisibleCount((v) => v + step);

  return (
    <main>
      {/* HERO GALERI */}
      <section className="section" id="galeri-hero">
        <div className="container">
          <span className="badge">Galeri • Dokumentasi</span>
          <h1 className="title">Galeri Bidang Kawasan Permukiman</h1>
          <p className="subtitle">
            Dokumentasi kegiatan dan infrastruktur jembatan titian. Gunakan filter untuk mempersempit pencarian.
          </p>


        </div>
      </section>

      {/* GRID GALERI */}
      <section className="section" id="galeri-grid">
        <div className="container">
          <div id="galleryGrid" className="grid grid-3 gallery">
            {visible.map((it) => (
              <a
                key={it.id}
                href={it.href}
                className="gallery__item"
                data-lightbox
                data-category={it.category}
                data-title={it.title}
                data-date={it.date}
                onClick={(e) => {
                  e.preventDefault();
                  setActive(it);
                }}
              >
                <img src={it.thumb} alt={it.title} />
              </a>
            ))}
          </div>

          {/* Load more */}
          <div style={{ textAlign: "center", marginTop: 16 }}>
            {canLoadMore && (
              <button id="loadMoreBtn" className="btn" onClick={onLoadMore}>
                Muat lebih banyak
              </button>
            )}
            {!canLoadMore && filtered.length > 0 && (
              <div className="muted" style={{ marginTop: 8 }}>
                — sudah semua —
              </div>
            )}
            {filtered.length === 0 && (
              <div className="muted" style={{ marginTop: 8 }}>
                Tidak ada item yang cocok.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Lightbox */}
      <Lightbox open={!!active} onClose={() => setActive(null)} item={active} />
    </main>
  );
}

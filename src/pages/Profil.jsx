// src/pages/Profil.jsx
import { Link } from "react-router-dom";

export default function Profil() {
  return (
    <>
      {/* HERO / HEADER SECTION */}
      <section className="section" id="profil-hero">
        <div className="container grid grid-2">
          <div>
            <span className="badge">Profil Resmi • Bidang Kawasan Permukiman</span>
            <h1 className="title">Tentang Bidang Kawasan Permukiman</h1>
            <p className="subtitle">
              Informasi singkat mengenai mandat, tugas dan fungsi, serta layanan inti Bidang Kawasan Permukiman
              DISPERKIMTAN Kota Palangka Raya yang berkaitan dengan pengelolaan infrastruktur jembatan titian.
            </p>
            <div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap", marginTop: ".6rem" }}>
              <Link to="/kontak" className="btn">Kontak Resmi</Link>
              <Link to="/galeri" className="btn">Galeri Kegiatan</Link>
              <Link to="/peta" className="btn btn-primary">Peta Publik</Link>
            </div>
          </div>

          <div>
            <div className="panel" style={{ display: "flex", gap: 14, alignItems: "center" }}>
              {/* ganti dengan foto Kabid resmi di /public/images/kepala.jpg */}
              <img
                src="/images/kepala.jpg"
                alt="Kepala Bidang Kawasan Permukiman"
                style={{ width: 96, height: 96, objectFit: "cover", borderRadius: 12, border: "1px solid var(--border)" }}
              />
              <div>
                <div className="muted" style={{ fontSize: ".9rem" }}>Kepala Bidang Kawasan Permukiman</div>
                <div style={{ fontWeight: 700 }}>Nama Kabid</div>
                <div className="muted" style={{ fontSize: ".9rem" }}>DISPERKIMTAN Kota Palangka Raya</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* KATA SAMBUTAN */}
      <section className="section section--alt" id="sambutan">
        <div className="container">
          <h2 className="title">Kata Sambutan</h2>
          <div className="panel">
              Puji dan syukur kita panjatkan ke hadirat Tuhan Yang Maha Esa karena atas rahmat dan karunia-Nya, Bidang Kawasan Permukiman Dinas Perumahan Rakyat, Kawasan Permukiman dan Pertanahan Kota Palangka Raya dapat terus berperan aktif dalam upaya peningkatan kualitas permukiman dan penyediaan hunian layak bagi masyarakat.
Website ini kami hadirkan sebagai sarana informasi dan transparansi publik mengenai program, kegiatan, serta kebijakan yang dilaksanakan oleh Bidang Kawasan Permukiman. Melalui platform ini, kami berharap masyarakat dapat memperoleh informasi secara cepat, mudah, dan akurat terkait pembangunan serta penataan kawasan permukiman di Kota Palangka Raya.

Kami juga berkomitmen untuk terus meningkatkan kualitas layanan, memperkuat kolaborasi dengan berbagai pihak, dan mewujudkan lingkungan permukiman yang tertata, sehat, dan berkelanjutan. Semoga kehadiran website ini dapat menjadi jembatan komunikasi yang efektif antara pemerintah dan masyarakat dalam mendukung terwujudnya Kota Palangka Raya yang cantik, maju, rukun, dan sejahtera untuk semua.

          </div>
        </div>
      </section>

      {/* TUGAS & FUNGSI */}
      <section className="section" id="tugas-fungsi">
        <div className="container grid grid-2">
          <div>
            <h2 className="title">Tugas & Fungsi</h2>
            <p className="subtitle">Bidang Kawasan Permukiman mempunyai tugas melaksanakan perumusan kebijakan teknis, pelaksanaan kebijakan, penyusunan norma, standar, prosedur, dan kriteria (NSPK), serta pemberian bimbingan teknis dan supervisi di bidang perumahan dan permukiman. Selain itu, bidang ini juga bertugas melakukan pemantauan, evaluasi, dan pelaporan terhadap pelaksanaan kegiatan pembangunan serta penataan kawasan permukiman sesuai dengan ketentuan peraturan perundang-undangan.</p>
            <ul className="list">
              <li>1. Perumusan kebijakan teknis di bidang perumahan dan permukiman, termasuk pengembangan kawasan layak huni dan tertata.</li>
              <li>2. Pelaksanaan kebijakan operasional yang berkaitan dengan pembangunan, peningkatan kualitas, dan penataan kawasan permukiman.</li>
              <li>3. Penyusunan dan penerapan norma, standar, prosedur, serta kriteria (NSPK) dalam bidang perumahan dan permukiman.</li>
              <li>4. Pemberian bimbingan teknis dan supervisi kepada unit kerja atau pihak terkait dalam pelaksanaan kegiatan bidang perumahan dan permukiman.</li>
              <li>5. Pelaksanaan monitoring, evaluasi, dan pelaporan kegiatan pembangunan dan penataan kawasan permukiman.</li>
              <li>6. Koordinasi antar instansi dan pemangku kepentingan dalam rangka penyediaan rumah layak huni serta pengembangan kawasan permukiman yang tertib, aman, dan berkelanjutan.</li>
            </ul>
          </div>
          <div className="panel">
            <strong>Prinsip Layanan</strong>
            <ul className="list" style={{ marginTop: ".6rem" }}>
              <li>Transparansi data dan proses.</li>
              <li>Integritas dan akurasi informasi.</li>
              <li>Kolaborasi lintas unit dan pemangku kepentingan.</li>
              <li>Orientasi pada kebermanfaatan publik.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* LAYANAN INTI */}
      <section className="section section--alt" id="layanan-inti">
        <div className="container">
          <h2 className="title">Layanan Inti</h2>
          <p className="subtitle">Fokus layanan yang berkaitan langsung dengan jembatan titian.</p>
          <div className="grid grid-3 cards">
            <article className="card">
              <h3 className="card__title">Pemetaan</h3>
              <p className="card__text">Penyajian peta sebaran jembatan titian untuk publik dan pemangku kepentingan.</p>
              <Link to="/peta" className="btn">Lihat Peta</Link>
            </article>
            <article className="card">
              <h3 className="card__title">Informasi & Dokumen</h3>
              <p className="card__text">Publikasi informasi umum, galeri dokumentasi, dan rilis resmi terkait infrastruktur.</p>
              <Link to="/galeri" className="btn">Lihat Galeri</Link>
            </article>
            <article className="card">
              <h3 className="card__title">Monitoring (Internal)</h3>
              <p className="card__text">Pencatatan kondisi, foto, dan progres tindak lanjut oleh operator (butuh login).</p>
              <a href="/login" className="btn">Masuk Aplikasi</a>
            </article>
          </div>
        </div>
      </section>

      {/* STRUKTUR SINGKAT */}
      <section className="section" id="struktur">
        <div className="container grid grid-2">
          <div>
            <h2 className="title">Struktur Singkat</h2>
            <p className="subtitle">Gambaran singkat penanggung jawab dan peran terkait pengelolaan jembatan titian.</p>
            <ul className="list">
              <li><strong>Kepala Bidang</strong> – penanggung jawab kebijakan dan koordinasi.</li>
              <li><strong>Subkoordinator</strong> – pengelolaan program dan pelaporan.</li>
              <li><strong>Operator</strong> – input data, unggah dokumen, dan monitoring lapangan.</li>
              <li><strong>Administrator Sistem</strong> – pengelolaan akun dan integritas data.</li>
            </ul>
          </div>
          <div className="panel">
            {/* jika ada bagan resmi, taruh di sini */}
            <strong>Bagan Singkat</strong>
            <p className="muted" style={{ marginTop: ".4rem" }}>
              Bagan organisasi resmi dapat ditempatkan di sini sebagai gambar atau embed dokumen.
            </p>
          </div>
        </div>
      </section>

      {/* DOKUMEN KEBIJAKAN / Unduhan (placeholder) */}
      <section className="section section--alt" id="dokumen">
        <div className="container">
          <h2 className="title">Dokumen Kebijakan</h2>
          <p className="subtitle">Dokumen resmi yang relevan (placeholder untuk integrasi backend).</p>
          <div className="grid grid-3 cards">
            <article className="card">
              <h3 className="card__title">Profil Bidang (PDF)</h3>
              <p className="card__text">Ringkasan tugas, fungsi, dan layanan.</p>
              <button className="btn" disabled>Unduh</button>
            </article>
            <article className="card">
              <h3 className="card__title">Standar Data (PDF)</h3>
              <p className="card__text">Struktur data dasar jembatan titian.</p>
              <button className="btn" disabled>Unduh</button>
            </article>
            <article className="card">
              <h3 className="card__title">SOP Monitoring (PDF)</h3>
              <p className="card__text">Alur pencatatan kondisi dan pelaporan.</p>
              <button className="btn" disabled>Unduh</button>
            </article>
          </div>
        </div>
      </section>

      {/* FAQ SINGKAT */}
      <section className="section" id="faq">
        <div className="container">
          <h2 className="title">Pertanyaan yang Sering Diajukan</h2>
          <div className="grid grid-2">
            <div className="panel">
              <strong>Apakah data pada peta bersifat final?</strong>
              <p className="muted">
                Data peta publik bersifat ringkas untuk kebutuhan informasi umum. Detail teknis tersedia pada aplikasi internal.
              </p>
            </div>
            <div className="panel">
              <strong>Bagaimana cara mengajukan pembaruan data?</strong>
              <p className="muted">
                Silakan hubungi melalui halaman Kontak. Tim akan menindaklanjuti sesuai SOP.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA AKHIR */}
      <section className="section section--alt" id="cta-akhir">
        <div className="container" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link to="/peta" className="btn btn-primary">Buka Peta Publik</Link>
          <Link to="/galeri" className="btn">Lihat Galeri</Link>
          <Link to="/kontak" className="btn">Hubungi Kami</Link>
        </div>
      </section>
    </>
  );
}

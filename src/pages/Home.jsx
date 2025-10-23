export default function Home(){
  return (
    <>
      {/* HERO */}
      <section className="section hero" id="beranda">
        <div className="container hero__wrap">
          <div className="hero__left">
            <span className="badge">SIG Jembatan Titian • DISPERKIMTAN Palangka Raya</span>
            <h1 className="title">Portal Publik Sistem Informasi Geografis</h1>
            <p className="subtitle">
              Ringkasan layanan, dokumentasi, peta ringkas, dan kontak resmi.
              Akses detail pemetaan dan data operasional tersedia untuk pengguna terautentikasi.
            </p>
            <div className="hero__cta">
              <a href="/peta" className="btn btn-primary">Buka Peta Publik</a>
              <a href="/profil" className="btn btn-ghost">Tentang Bidang</a>
            </div>
          </div>
          <div className="hero__right">
            <img src="images/kepala.jpg" alt="Kepala Bidang Kawasan Permukiman" className="hero__photo" />
            <div className="hero__card">
              <div className="hero__card-title">Kepala Bidang Kawasan Permukiman</div>
              <div className="hero__card-name">Nama Kabid</div>
            </div>
          </div>
        </div>
      </section>

      {/* RINGKASAN LAYANAN */}
      <section className="section" id="layanan">
        <div className="container">
          <h2 className="title">Layanan Utama</h2>
          <p className="subtitle">Sekilas fitur yang tersedia pada portal dan aplikasi internal.</p>

          <div className="grid grid-3 cards">
            <article className="card">
              <div className="card__icon">🗺️</div>
              <h3 className="card__title">Pemetaan Publik</h3>
              <p className="card__text">Pratinjau lokasi dan sebaran infrastruktur. Detail teknis tersedia setelah login.</p>
              <a href="/peta" className="btn">Lihat Peta</a>
            </article>

            <article className="card">
              <div className="card__icon">📄</div>
              <h3 className="card__title">Profil & Informasi</h3>
              <p className="card__text">Sambutan, tugas & fungsi, layanan, serta informasi resmi bidang.</p>
              <a href="/profil" className="btn">Lihat Profil</a>
            </article>

            <article className="card">
              <div className="card__icon">📊</div>
              <h3 className="card__title">Monitoring (Internal)</h3>
              <p className="card__text">Input kondisi, dokumen, dan progres oleh operator. Akses membutuhkan login.</p>
              <a href="/login" className="btn">Masuk Aplikasi</a>
            </article>
          </div>
        </div>
      </section>

      {/* RINGKASAN TENTANG */}
      <section className="section section--alt" id="ringkasan-profil">
        <div className="container grid grid-2">
          <div>
            <h2 className="title">Tentang Bidang</h2>
            <p className="subtitle">
              Bidang Kawasan Permukiman melaksanakan pengelolaan prasarana permukiman termasuk jembatan titian,
              melalui pendataan, pemetaan, pengawasan, dan pelaporan berkala.
            </p>
            <ul className="list">
              <li>Pengelolaan data & dokumen infrastruktur</li>
              <li>Pemetaan spasial dan informasi publik</li>
              <li>Koordinasi monitoring kondisi</li>
            </ul>
            <a href="/profil" className="btn">Lihat selengkapnya</a>
          </div>
          <div className="panel">
            <strong>Fokus Layanan</strong>
            <ul className="list" style={{marginTop: '.6rem'}}>
              <li>Transparansi data infrastruktur</li>
              <li>Akurasi geospasial</li>
              <li>Pelaporan yang terstruktur</li>
            </ul>
          </div>
        </div>
      </section>

      {/* RINGKASAN GALERI */}
      <section className="section" id="ringkasan-galeri">
        <div className="container">
          <h2 className="title">Galeri Terbaru</h2>
          <p className="subtitle">Cuplikan dokumentasi kegiatan & infrastruktur.</p>
          <div className="grid grid-3 gallery">
            <a href="/galeri" className="gallery__item">
              <img src="/images/galeri-dinas-1.jpeg" alt="Galeri 1" />
            </a>
            <a href="/galeri" className="gallery__item">
              <img src="/images/galeri-dinas-2.jpeg" alt="Galeri 2" />
            </a>
            <a href="/galeri" className="gallery__item">
              <img src="/images/galeri-dinas-3.jpg" alt="Galeri 3" />
            </a>
          </div>
          <div style={{marginTop: 12}}>
            <a href="/galeri" className="btn">Lihat semua galeri</a>
          </div>
        </div>
      </section>

      {/* PETA RINGKAS */}
      <section className="section section--alt" id="ringkasan-peta">
        <div className="container">
          <h2 className="title">Peta Ringkas</h2>
          <p className="subtitle">Pratinjau area cakupan. Peta detail dengan layer akan tersedia di aplikasi internal.</p>
          <div className="map-embed">
            <iframe
              title="Lokasi DISPERKIMTAN Palangka Raya"
              src="https://www.google.com/maps?q=Palangka%20Raya&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <div className="map-actions">
            <a href="/peta" className="btn btn-primary">Buka Peta Publik</a>
          </div>
        </div>
      </section>

      {/* KONTAK SINGKAT */}
      <section className="section" id="ringkasan-kontak">
        <div className="container grid grid-2">
          <div>
            <h2 className="title">Kontak Resmi</h2>
            <p className="subtitle">Untuk pertanyaan, silakan hubungi melalui halaman kontak.</p>
            <a href="/kontak" className="btn btn-primary">Pergi ke Halaman Kontak</a>
          </div>
          <div className="panel">
            <strong>Lokasi Dinas</strong>
            <div className="map-embed map-embed--small" style={{marginTop: '.6rem'}}>
              <iframe
                title="Lokasi Dinas"
                src="https://www.google.com/maps?q=DISPERKIMTAN%20Palangka%20Raya&output=embed"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CTA LOGIN */}
      <section className="section section--alt" id="ringkasan-login">
        <div className="container grid grid-2">
          <div>
            <h2 className="title">Akses Aplikasi Internal</h2>
            <p className="subtitle">Login untuk modul Pemetaan lengkap, Data, Pengelola, dan Pengguna.</p>
            <a href="/login" className="btn btn-primary">Login</a>
          </div>
          <div className="panel">
            <ul className="list">
              <li>Administrator: kelola user, data, monitoring, laporan</li>
              <li>Operator: input/edit jembatan, unggah dokumen, update kondisi</li>
              <li>Pegawai: lihat peta & data, unduh laporan</li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}

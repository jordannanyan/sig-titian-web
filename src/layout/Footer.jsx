export default function Footer(){
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container footer__wrap">
        <div className="footer__brand">
          <img src="/images/logo-dinas.jpg" alt="Logo Dinas" />
          <div>
            <strong>DISPERKIMTAN Kota Palangka Raya</strong><br/>
            Sistem Informasi Geografis Jembatan Titian
          </div>
        </div>
        <div className="footer__links">
          <a href="#beranda">Beranda</a>
          <a href="#profil">Profil</a>
          <a href="#galeri">Galeri</a>
          <a href="#peta">Peta</a>
          <a href="#kontak">Kontak</a>
        </div>
        <div className="footer__copy">
          © {year} DISPERKIMTAN Kota Palangka Raya. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

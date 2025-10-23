import { NavLink } from "react-router-dom";

export default function Header() {
  return (
    <header className="nav">
      <div className="container nav__wrap">
        <NavLink to="/" className="nav__brand">
          <img src="/images/logo-dinas.jpg" alt="Logo Dinas" />
          <span>DISPERKIMTAN Kota Palangka Raya</span>
        </NavLink>

        <button className="nav__toggle" aria-label="Toggle Menu" aria-expanded="false"
          onClick={() => {
            const m = document.querySelector("[data-menu]");
            m?.classList.toggle("is-open");
          }}>
          ☰
        </button>

        <nav className="nav__menu" data-menu>
          <NavLink to="/"         className={({isActive}) => isActive ? "is-active" : ""}>Beranda</NavLink>
          <NavLink to="/profil"   className={({isActive}) => isActive ? "is-active" : ""}>Profile</NavLink>
          <NavLink to="/galeri"   className={({isActive}) => isActive ? "is-active" : ""}>Galeri</NavLink>
          <NavLink to="/peta"     className={({isActive}) => isActive ? "is-active" : ""}>Peta</NavLink>
          <NavLink to="/kontak"   className={({isActive}) => isActive ? "is-active" : ""}>Kontak</NavLink>
          <NavLink to="/login"    className={({isActive}) => `btn btn-primary nav__login ${isActive?'is-active':''}`}>Login</NavLink>
        </nav>
      </div>
    </header>
  );
}

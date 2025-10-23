import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { clearAuth, getAuth } from "@/lib/auth";
import "@/styles/admin.css";

export default function AdminLayout() {
    const nav = useNavigate();
    const [collapsed, setCollapsed] = useState(false);

    // restore collapsed state dari localStorage
    useEffect(() => {
        try {
            const v = localStorage.getItem("admin:sidebarCollapsed") === "1";
            setCollapsed(v);
            document.body.classList.toggle("sidebar-collapsed", v);
        } catch { }
    }, []);

    const toggleCollapsed = () => {
        const next = !collapsed;
        setCollapsed(next);
        document.body.classList.toggle("sidebar-collapsed", next);
        try { localStorage.setItem("admin:sidebarCollapsed", next ? "1" : "0"); } catch { }
    };

    const logout = () => {
        clearAuth();
        nav("/login", { replace: true });
    };

    const { user } = getAuth() || {};

    return (
        <>
            {/* Top Navbar */}
            <nav className="navbar navbar-expand-lg bg-white border-bottom sticky-top" style={{ height: "var(--nav-h)" }}>
                <div className="container-fluid">
                    {/* Burger MOBILE: open offcanvas */}
                    <button
                        className="btn btn-outline-secondary d-lg-none me-2"
                        data-bs-toggle="offcanvas"
                        data-bs-target="#offSidebar"
                        aria-label="Buka menu"
                    >
                        ☰
                    </button>

                    {/* Burger DESKTOP: collapse sidebar */}
                    <button id="btnCollapse" className="btn btn-outline-secondary d-none d-lg-inline-flex me-2" onClick={toggleCollapsed} aria-label="Toggle sidebar">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M1.5 3h13a.5.5 0 0 0 0-1h-13a.5.5 0 0 0 0 1zm0 5h13a.5.5 0 0 0 0-1h-13a.5.5 0 0 0 0 1zm0 5h13a.5.5 0 0 0 0-1h-13a.5.5 0 0 0 0 1z" />
                        </svg>
                    </button>

                    {/* Brand */}
                    <a className="navbar-brand d-flex align-items-center gap-2" href="/admin">
                        <img src="/images/logo-dinas.jpg" alt="Logo" style={{ height: 28 }} />
                        <span className="fw-semibold">Admin SIG Titian</span>
                    </a>

                    <div className="ms-auto d-flex gap-2 align-items-center">
                        <span className="text-secondary small d-none d-sm-inline">
                            {user?.name ? `Hi, ${user.name}` : ""}
                        </span>
                        <button className="btn btn-primary" onClick={logout}>Logout</button>
                    </div>
                </div>
            </nav>

            {/* Offcanvas Sidebar (mobile) */}
            <div className="offcanvas offcanvas-start" tabIndex="-1" id="offSidebar">
                <div className="offcanvas-header">
                    <h5 className="offcanvas-title">Menu Admin</h5>
                    <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Tutup"></button>
                </div>
                <div className="offcanvas-body p-0">
                    <nav className="list-group list-group-flush">
                        <div className="list-group-item text-uppercase text-secondary small">Utama</div>
                        <NavLink to="/admin" end className="list-group-item list-group-item-action">Dashboard</NavLink>
                        <NavLink to="/admin/jembatan" className="list-group-item list-group-item-action">Jembatan</NavLink>
                        <NavLink to="/admin/monitoring" className="list-group-item list-group-item-action">Monitoring</NavLink>

                        <div className="list-group-item text-uppercase text-secondary small">Konfigurasi</div>
                        <NavLink to="/admin/users" className="list-group-item list-group-item-action">Pengguna</NavLink>
                        <NavLink to="/admin/referensi" className="list-group-item list-group-item-action">Referensi</NavLink>
                        <NavLink to="/admin/wilayah" className="list-group-item list-group-item-action">Wilayah</NavLink>

                        <div className="list-group-item text-uppercase text-secondary small">Ekspor & Audit</div>
                        <NavLink to="/admin/export/policy" className="list-group-item list-group-item-action">Kebijakan Ekspor</NavLink>
                        <NavLink to="/admin/export/checklist" className="list-group-item list-group-item-action">Checklist Ekspor</NavLink>
                        <NavLink to="/admin/audit" className="list-group-item list-group-item-action">Audit Log</NavLink>
                    </nav>
                </div>
            </div>

            {/* Static layout */}
            <div className="layout">
                {/* Sidebar (desktop) */}
                <aside className="sidebar d-none d-lg-block">
                    <nav className="nav flex-column">
                        <div className="section-label">Utama</div>
                        <NavLink to="/admin" end className="nav-link">Dashboard</NavLink>
                        <NavLink to="/admin/jembatan" className="nav-link">Jembatan</NavLink>
                        <NavLink to="/admin/monitoring" className="nav-link">Monitoring</NavLink>

                        <div className="section-label">Konfigurasi</div>
                        <NavLink to="/admin/users" className="nav-link">Pengguna</NavLink>
                        <NavLink to="/admin/referensi" className="nav-link">Referensi</NavLink>
                        <NavLink to="/admin/wilayah" className="nav-link">Wilayah</NavLink>

                        <div className="section-label">Ekspor & Audit</div>
                        <NavLink to="/admin/export/policy" className="nav-link">Kebijakan Ekspor</NavLink>
                        <NavLink to="/admin/export/checklist" className="nav-link">Checklist Ekspor</NavLink>
                        <NavLink to="/admin/audit" className="nav-link">Audit Log</NavLink>
                    </nav>
                </aside>

                {/* Content + Footer */}
                <main className="content p-3 p-lg-4">
                    <div className="content-body">
                        <Outlet />
                    </div>

                    <footer className="py-4 border-top bg-white mt-5">
                        <div className="container small text-secondary d-flex justify-content-between">
                            <div className="d-flex align-items-center gap-2">
                                <img src="/images/logo-dinas.jpg" alt="Logo" style={{ height: 28 }} />
                                <span>Admin SIG Jembatan Titian • DISPERKIMTAN Palangka Raya</span>
                            </div>
                            <span>© {new Date().getFullYear()}</span>
                        </div>
                    </footer>
                </main>
            </div>
        </>
    );
}

import { NavLink, Outlet } from "react-router-dom";

export default function AdminLayout(){
  return (
    <div style={{display:'grid', gridTemplateColumns:'220px 1fr', minHeight:'100vh'}}>
      <aside style={{borderRight:'1px solid var(--border)', padding:'16px'}}>
        <div style={{fontWeight:700, marginBottom:12}}>Admin Panel</div>
        <nav style={{display:'grid', gap:8}}>
          <NavLink to="/admin" end>Dashboard</NavLink>
          {/* menu lain nanti menyusul */}
        </nav>
      </aside>
      <main style={{padding:'20px'}}>
        <Outlet />
      </main>
    </div>
  );
}

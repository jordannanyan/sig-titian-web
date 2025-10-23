// src/App.jsx
import { Routes, Route } from "react-router-dom";
import PublicLayout from "./layout/PublicLayout";
import Home from "./pages/Home";
import Profil from "./pages/Profil";
import Galeri from "./pages/Galeri";
import Peta from "./pages/Peta";
import Kontak from "./pages/Kontak";
import Login from "./pages/Login";

import AdminLayout from "./layout/AdminLayout";
import AdminDashboard from "./pages/admin/Dashboard";
import JembatanList from "./pages/admin/JembatanList";
import JembatanForm from "./pages/admin/JembatanForm"; // <-- form create & edit
import JembatanMap from "./pages/admin/JembatanMap";
import MonitoringList from "./pages/admin/MonitoringList";
import JembatanDocs from "./pages/admin/JembatanDocs";
import AdminUsers from "./pages/admin/UsersList";

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/profil" element={<Profil />} />
        <Route path="/galeri" element={<Galeri />} />
        <Route path="/peta" element={<Peta />} />
        <Route path="/kontak" element={<Kontak />} />
        <Route path="/login" element={<Login />} />
      </Route>

      <Route element={<AdminLayout />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/jembatan" element={<JembatanList />} />
        <Route path="/admin/jembatan/new" element={<JembatanForm />} />           {/* create */}
        <Route path="/admin/jembatan/:id/edit" element={<JembatanForm />} />      {/* edit */}
        <Route path="/admin/jembatan/:id/map" element={<JembatanMap />} />
        <Route path="/admin/monitoring" element={<MonitoringList />} />
        <Route path="/admin/jembatan/:id/docs" element={<JembatanDocs />} />
        <Route path="/admin/users" element={<AdminUsers />} />
      </Route>
    </Routes>
  );
}

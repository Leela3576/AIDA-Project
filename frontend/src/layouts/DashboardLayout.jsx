// src/layouts/DashboardLayout.jsx
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import TopNavbar from "../components/TopNavbar";
import { useState } from "react";
import UploadModal from "../components/UploadModal";
import NotificationToasts from "../components/NotificationToasts";

export default function DashboardLayout() {
  const [uploadOpen, setUploadOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar />
            <Sidebar />
      <NotificationToasts />
      <div className="main-content">
        <TopNavbar onUploadClick={() => setUploadOpen(true)} />
        <div className="dashboard-body">
          <Outlet />
        </div>
      </div>
      <UploadModal isOpen={uploadOpen} onClose={() => setUploadOpen(false)} />
    </div>
  );
}
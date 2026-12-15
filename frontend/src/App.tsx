import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import type { Role } from "./types/navigation";
import { navByRole } from "./data/mockDashboard";
import { Sidebar } from "./components/layout/Sidebar";
import { Topbar } from "./components/layout/Topbar";
import { DashboardPage } from "./pages/DashboardPage";
import { ComingSoonPage } from "./pages/ComingSoonPage";

function App() {
  const [role, setRole] = useState<Role>("Admin");
  const [mobileOpen, setMobileOpen] = useState(false);
  const links = navByRole[role];

  return (
    <div className="app-shell">
      <Sidebar
        role={role}
        links={links}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      {mobileOpen && <div className="scrim" onClick={() => setMobileOpen(false)} />}
      <main className="main">
        <Topbar
          sectionLabel={links[0].label}
          role={role}
          onRoleChange={setRole}
          onOpenMobile={() => setMobileOpen(true)}
        />
        <Routes>
          <Route path="/" element={<DashboardPage role={role} />} />
          <Route path="*" element={<ComingSoonPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;

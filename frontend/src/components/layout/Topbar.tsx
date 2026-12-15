import { Bell, Menu, Search } from "lucide-react";
import type { Role } from "../../types/navigation";

interface TopbarProps {
  sectionLabel: string;
  role: Role;
  onRoleChange: (role: Role) => void;
  onOpenMobile: () => void;
}

export function Topbar({ sectionLabel, role, onRoleChange, onOpenMobile }: TopbarProps) {
  return (
    <header className="topbar">
      <button className="mobile-menu" onClick={onOpenMobile}>
        <Menu />
      </button>
      <div className="crumb">
        Workspace <span>/</span> <b>{sectionLabel}</b>
      </div>
      <div className="top-actions">
        <div className="searchbox">
          <Search size={16} />
          <input placeholder="Search anything..." />
        </div>
        <button className="icon-button">
          <Bell size={19} />
          <i />
        </button>
        <div className="role-select">
          <span>View as</span>
          <select value={role} onChange={(e) => onRoleChange(e.target.value as Role)}>
            <option>Admin</option>
            <option>Doctor</option>
            <option>Patient</option>
          </select>
        </div>
      </div>
    </header>
  );
}

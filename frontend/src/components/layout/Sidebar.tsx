import { NavLink } from "react-router-dom";
import { ChevronDown, HeartPulse, Settings, ShieldCheck, X } from "lucide-react";
import type { NavItem, Role } from "../../types/navigation";

interface SidebarProps {
  role: Role;
  links: NavItem[];
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ role, links, mobileOpen, onCloseMobile }: SidebarProps) {
  return (
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <div className="brand">
        <div className="brand-mark">
          <HeartPulse size={21} />
        </div>
        <div>
          <b>medlink</b>
          <small>MENTAL HEALTHCARE</small>
        </div>
        <button className="mobile-close" onClick={onCloseMobile}>
          <X />
        </button>
      </div>

      <div className="institution">
        <div className="institution-logo">A</div>
        <div>
          <b>Amanuel Hospital</b>
          <small>Primary institution</small>
        </div>
        <ChevronDown size={15} />
      </div>

      <div className="nav-label">WORKSPACE</div>
      <nav>
        {links.map(({ label, icon: Icon, path }) => (
          <NavLink
            onClick={onCloseMobile}
            key={label}
            to={path}
            end={path === "/"}
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            <Icon size={18} />
            <span>{label}</span>
            {label === "Appointments" && <em>4</em>}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="help-card">
          <div className="help-icon">
            <ShieldCheck size={18} />
          </div>
          <b>Care, connected.</b>
          <p>Secure digital care for every patient, wherever they are.</p>
        </div>

        <a className="nav-link" href="#settings">
          <Settings size={18} />
          Settings
        </a>

        <div className="profile">
          <div className="avatar dark">YG</div>
          <div>
            <b>Yonas Getachew</b>
            <small>{role} account</small>
          </div>
          <ChevronDown size={16} />
        </div>
      </div>
    </aside>
  );
}

import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Grid3X3,
  Send,
  Gamepad2,
  Activity,
  History,
  Settings,
} from "lucide-react";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/products", label: "Products", icon: Package },
  { to: "/storage-zones", label: "Storage Zones", icon: Grid3X3 },
  { to: "/retrieval", label: "Retrieval", icon: Send },
  { to: "/manual-control", label: "Manual Control", icon: Gamepad2 },
  { to: "/monitoring", label: "Monitoring", icon: Activity },
  { to: "/history", label: "History", icon: History },
  { to: "/settings", label: "Settings", icon: Settings },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">ZENITH</div>
      <nav>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className="nav-link"
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;
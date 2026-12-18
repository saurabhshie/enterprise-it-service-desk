
import {
  LayoutDashboard,
  Ticket,
  ClipboardList,
  Users,
  UserCheck,
  BarChart3,
  Settings,
  Headset,
  ChevronRight
} from "lucide-react";

import { NavLink } from "react-router-dom";

function Sidebar() {
  const userRole = (
    localStorage.getItem("userRole") || ""
  ).toUpperCase();

  const isAdmin = userRole === "ADMIN";
  const isAgent = userRole === "AGENT";
  const isRequester = userRole === "REQUESTER";

  const workspaceItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "My Tickets", path: "/my-tickets", icon: Ticket }
  ];

  if (isAdmin || isAgent) {
    workspaceItems.push({
      name: "All Tickets",
      path: "/tickets",
      icon: ClipboardList
    });
  }

  const managementItems = [];

  if (isAdmin) {
    managementItems.push(
      { name: "Agents", path: "/agents", icon: Users },
      { name: "User Approvals", path: "/user-approvals", icon: UserCheck },
      { name: "Reports", path: "/reports", icon: BarChart3 }
    );
  }

  const menuItems = [
    {
      title: "WORKSPACE",
      items: workspaceItems
    },
    ...(managementItems.length > 0
      ? [{
          title: "MANAGEMENT",
          items: managementItems
        }]
      : [])
  ];

  const supportEmail = "saurabhshie1001@gmail.com";

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <Headset size={25} />
        </div>

        <div className="brand-text">
          <h2>HelpDesk</h2>
          <span>IT SERVICE MANAGEMENT</span>
        </div>
      </div>

      <div className="sidebar-workspace">
        <div className="workspace-avatar">IT</div>

        <div className="workspace-info">
          <strong>IT Workspace</strong>
          <span>Enterprise Support</span>
        </div>

        <ChevronRight size={16} />
      </div>

      <nav className="sidebar-navigation">
        {menuItems.map((section) => (
          <div className="nav-section" key={section.title}>
            <p className="nav-section-title">{section.title}</p>

            {section.items.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  to={item.path}
                  key={item.name}
                  end={item.path === "/"}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""}`
                  }
                >
                  <Icon size={19} strokeWidth={1.8} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <NavLink to="/settings" className="nav-link">
          <Settings size={19} strokeWidth={1.8} />
          <span>Settings</span>
        </NavLink>

        <a
          href={`mailto:${supportEmail}?subject=HelpDesk%20Support%20Request`}
          className="sidebar-help"
          style={{ textDecoration: "none", color: "inherit" }}
        >
          <div className="help-icon">
            <Headset size={20} />
          </div>

          <div>
            <strong>Need help?</strong>
            <p>Contact IT support</p>
          </div>
        </a>

        <div className="sidebar-version">
          HelpDesk Portal · v1.0
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;

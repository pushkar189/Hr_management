import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const baseLinkClasses =
  "flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors";

function Sidebar() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const isAdmin = user.role === "admin";

  const links = isAdmin
    ? [
        { to: "/admin", label: "Dashboard" },
        { to: "/admin/attendance", label: "Attendance" },
        { to: "/admin/leave-requests", label: "Leave Requests" },
        { to: "/admin/employees", label: "Employees" },
        { to: "/admin/analytics", label: "Analytics" },
      ]
    : [
        { to: "/employee", label: "Dashboard" },
        { to: "/employee/attendance", label: "Attendance" },
        { to: "/employee/leave", label: "Leave Requests" },
      ];

  return (
    <aside className="w-60 border-r border-slate-800 bg-slate-950/90 text-slate-100 flex flex-col">
      <div className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
        Menu
      </div>
      <nav className="flex-1 px-3 space-y-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              [
                baseLinkClasses,
                isActive || location.pathname === link.to
                  ? "bg-slate-800 text-white"
                  : "text-slate-300 hover:bg-slate-800/70 hover:text-white",
              ].join(" ")
            }
          >
            <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="px-4 py-3 text-xs text-slate-500">
        © {new Date().getFullYear()} HR Management
      </div>
    </aside>
  );
}

export default Sidebar;


import React from "react";
import { NavLink, useNavigate, Link } from "react-router-dom";
import { getUser, clearSession } from "../api.js";

const navItems = [
  { to: "/", label: "Dashboard", icon: "📊" },
  { to: "/leads", label: "Leads", icon: "🎯" },
  { to: "/followups", label: "Follow-ups", icon: "⏰" },
  { to: "/clients", label: "Clients", icon: "🤝" },
  { to: "/projects", label: "Projects", icon: "📁" },
  { to: "/settings", label: "Settings", icon: "⚙️" },
];

export default function Layout({ children }) {
  const navigate = useNavigate();
  const user = getUser();

  const logout = () => {
    clearSession();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <aside className="w-60 bg-slate-900 text-slate-300 flex flex-col shrink-0 fixed inset-y-0 left-0">
        <div className="px-5 py-5 border-b border-slate-800">
          <Link to="/" className="text-white text-xl font-bold tracking-tight">
            Zentra<span className="text-indigo-400">CRM</span>
          </Link>
          <p className="text-xs text-slate-500 mt-0.5">Agency Management</p>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? "bg-indigo-600 text-white" : "hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="px-4 py-4 border-t border-slate-800">
          <p className="text-sm text-white font-medium">{user?.name}</p>
          <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          <button
            onClick={logout}
            className="mt-2 text-xs text-slate-400 hover:text-red-400 transition-colors"
          >
            Log out
          </button>
        </div>
      </aside>

      <main className="flex-1 ml-60 p-6 lg:p-8">{children}</main>
    </div>
  );
}

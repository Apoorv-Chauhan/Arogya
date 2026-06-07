import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, Package, ShoppingBag, LogOut, ExternalLink } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const SideLink = ({ to, icon, label, end }) => (
  <NavLink
    to={to}
    end={end}
    className={({ isActive }) =>
      `flex items-center gap-3 px-4 py-2.5 rounded-md text-[14px] font-medium transition-colors ${
        isActive
          ? "bg-white/15 text-white"
          : "text-white/70 hover:bg-white/10 hover:text-white"
      }`
    }
  >
    <span className="w-4.5 h-4.5">{icon}</span>
    {label}
  </NavLink>
);

const AdminLayout = ({ children, title }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen flex" style={{ fontFamily: "'Open Sans', 'Helvetica Neue', Arial, sans-serif" }}>
      {/* Sidebar */}
      <aside className="w-60 shrink-0 bg-[#0e3b1f] flex flex-col">
        <div className="px-5 py-6 border-b border-white/10">
          <Link to="/" className="text-[18px] font-bold select-none">
            <span className="text-white">Arogya</span>
            <span className="text-[#86c441]">Point</span>
          </Link>
          <p className="text-[11px] text-white/40 mt-1 tracking-wider uppercase">Admin Panel</p>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          <SideLink to="/admin" end icon={<LayoutDashboard strokeWidth={2} />} label="Dashboard" />
          <SideLink to="/admin/products" icon={<Package strokeWidth={2} />} label="Products" />
          <SideLink to="/admin/orders" icon={<ShoppingBag strokeWidth={2} />} label="Orders" />
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <div className="px-2 py-1">
            <p className="text-[13px] text-white/80 font-medium truncate">{user?.name}</p>
            <p className="text-[11px] text-white/40 truncate">{user?.email}</p>
          </div>
          <Link
            to="/"
            className="flex items-center gap-2 px-4 py-2 rounded-md text-[13px] text-white/60 hover:bg-white/10 hover:text-white transition-colors"
          >
            <ExternalLink className="w-4 h-4" strokeWidth={2} />
            View Store
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-4 py-2 rounded-md text-[13px] text-red-400 hover:bg-white/10 transition-colors"
          >
            <LogOut className="w-4 h-4" strokeWidth={2} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 bg-gray-100 overflow-auto">
        <div className="max-w-6xl mx-auto px-6 lg:px-8 py-8">
          <h1 className="text-[24px] font-bold text-gray-900 mb-6">{title}</h1>
          {children}
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;

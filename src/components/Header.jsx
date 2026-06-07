import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Menu, Search, User, ShoppingCart, ChevronDown, LogOut, Package, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const Header = () => {
  const { user, isLoggedIn, logout, openAuthModal } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") ?? "");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setSearchQuery(searchParams.get("search") ?? "");
  }, [searchParams]);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/?search=${encodeURIComponent(q)}` : "/");
  };

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    navigate("/");
  };

  return (
    <header className="w-full bg-[#0e3b1f] text-white">
      <div className="max-w-375 mx-auto px-4 lg:px-8 h-[88px] flex items-center gap-4 lg:gap-6">
        {/* Hamburger */}
        <button
          className="shrink-0 w-12 h-12 bg-white text-[#0e3b1f] flex items-center justify-center rounded-sm hover:bg-gray-100 transition-colors"
          aria-label="Open menu"
        >
          <Menu className="w-7 h-7" strokeWidth={2.5} />
        </button>

        {/* Logo */}
        <Link to="/" className="shrink-0 flex items-center gap-1.5 select-none">
          <svg width="42" height="42" viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8 30 C 8 14, 22 8, 36 10 C 34 24, 24 34, 8 30 Z" fill="#86c441" />
            <path d="M8 30 C 14 22, 24 16, 34 14" stroke="#0e3b1f" strokeWidth="1.5" fill="none" />
            <ellipse cx="16" cy="24" rx="5" ry="3" fill="#0e3b1f" transform="rotate(-25 16 24)" />
            <ellipse cx="24" cy="18" rx="5" ry="3" fill="#0e3b1f" transform="rotate(-25 24 18)" />
          </svg>
          <span className="text-2xl lg:text-3xl font-semibold tracking-tight">
            <span className="text-white">Arogya</span>
            <span className="text-[#86c441]">Point</span>
          </span>
        </Link>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex-1 max-w-205 mx-auto hidden md:block">
          <div className="flex bg-white rounded-md overflow-hidden h-12">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Products, Categories, Brands and More"
              className="flex-1 px-5 text-[#555] text-[15px] focus:outline-none"
            />
            <button type="submit" className="w-14 bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center border-l border-gray-200 transition-colors">
              <Search className="w-5 h-5" strokeWidth={2} />
            </button>
          </div>
        </form>

        {/* Login / User */}
        {isLoggedIn ? (
          <div className="hidden sm:block relative" ref={menuRef}>
            <button
              onClick={() => setUserMenuOpen((o) => !o)}
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <div className="w-8 h-8 bg-[#86c441] rounded-full flex items-center justify-center text-[#0e3b1f] font-bold text-[14px] shrink-0">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <span className="font-semibold tracking-wide text-[15px] max-w-[90px] truncate">
                {user.name.split(" ")[0]}
              </span>
              <ChevronDown className={`w-4 h-4 transition-transform ${userMenuOpen ? "rotate-180" : ""}`} strokeWidth={2.5} />
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-44 bg-white border border-gray-200 rounded-md shadow-lg z-30 py-1">
                <div className="px-4 py-2.5 border-b border-gray-100">
                  <p className="text-[13px] font-semibold text-gray-800 truncate">{user.name}</p>
                  <p className="text-[11.5px] text-gray-500 truncate">{user.email}</p>
                </div>
                <Link
                  to="/orders"
                  onClick={() => setUserMenuOpen(false)}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13.5px] text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <Package className="w-4 h-4" strokeWidth={2} />
                  My Orders
                </Link>
                {user?.isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setUserMenuOpen(false)}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13.5px] text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4" strokeWidth={2} />
                    Admin Panel
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[13.5px] text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" strokeWidth={2} />
                  Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={openAuthModal}
            className="hidden sm:flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <User className="w-7 h-7" strokeWidth={1.5} />
            <span className="font-semibold tracking-wider text-[15px]">LOGIN</span>
            <ChevronDown className="w-4 h-4" strokeWidth={2.5} />
          </button>
        )}

        {/* Divider */}
        <div className="hidden sm:block w-px h-8 bg-white/30" />

        {/* Cart */}
        <Link
          to="/cart"
          className="flex items-center gap-2 hover:opacity-80 transition-opacity relative"
        >
          <div className="relative">
            <ShoppingCart className="w-7 h-7" strokeWidth={1.5} />
            <span className="absolute -top-1.5 -right-1.5 bg-[#86c441] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
              {itemCount > 99 ? "99+" : itemCount}
            </span>
          </div>
          <span className="font-semibold tracking-wider text-[15px]">CART</span>
        </Link>
      </div>

      {/* Mobile search */}
      <div className="md:hidden px-4 pb-3">
        <form onSubmit={handleSearch} className="flex bg-white rounded-md overflow-hidden h-11">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Products..."
            className="flex-1 px-4 text-[#555] text-sm focus:outline-none"
          />
          <button type="submit" className="w-12 bg-gray-100 text-gray-700 flex items-center justify-center">
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>
    </header>
  );
};

export default Header;

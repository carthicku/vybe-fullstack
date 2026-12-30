import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { SearchIcon, UserIcon, BagIcon, MenuIcon, CloseIcon, ChevronRight } from "./Icons";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import SearchOverlay from "./SearchOverlay";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/categories", label: "Categories" },
  { to: "/about", label: "About" },
];

export default function Navbar() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const { itemCount } = useCart();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const accountRef = useRef(null);

  useEffect(() => {
    function onClickOutside(e) {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
  }, [navigate]);

  return (
    <>
      <header className="sticky top-0 z-50 bg-vybe-paper border-b border-vybe-line">
        <div className="container-vybe">
          <div className="h-16 md:h-[76px] grid grid-cols-[1fr_auto] md:grid-cols-[1fr_auto_1fr] items-center">
            {/* Left: Logo */}
            <div className="flex items-center">
              <Link to="/" className="wordmark">
                VYBE
              </Link>
            </div>

            {/* Center: Nav (desktop) */}
            <nav className="hidden md:flex items-center justify-center gap-7 lg:gap-10">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === "/"}
                  className={({ isActive }) =>
                    `nav-item text-sm font-semibold transition-colors duration-200 ${
                      isActive ? "text-vybe-ink" : "text-vybe-ink hover:text-vybe-accent"
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            {/* Right: Icons */}
            <div className="flex items-center justify-end gap-0 lg:gap-2">
              <button
                aria-label="Search"
                onClick={() => setSearchOpen(true)}
                className="flex w-10 h-10 items-center justify-center rounded-full text-vybe-ink hover:bg-black/5 transition-colors"
              >
                <SearchIcon width={22} height={22} />
              </button>

              <div className="relative hidden md:block" ref={accountRef}>
                <button
                  aria-label="Account"
                  onClick={() => setAccountOpen((v) => !v)}
                  className="w-10 h-10 flex items-center justify-center rounded-full text-vybe-ink hover:bg-black/5 transition-colors"
                >
                  <UserIcon width={22} height={22} />
                </button>
                {accountOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white border border-vybe-line rounded-2xl shadow-card-hover py-2 animate-slideDown overflow-hidden">
                    {isAuthenticated ? (
                      <>
                        <div className="px-4 py-3 border-b border-vybe-line">
                          <p className="text-sm font-semibold text-vybe-ink line-clamp-1">{user.name}</p>
                          <p className="text-xs text-stone-400 line-clamp-1">{user.email}</p>
                        </div>
                        {isAdmin && <AccountLink to="/admin" label="Admin Panel" />}
                        <AccountLink to="/account" label="My Account" />
                        <AccountLink to="/account/orders" label="My Orders" />
                        <AccountLink to="/account/wishlist" label="Wishlist" />
                        <AccountLink to="/account/addresses" label="Saved Addresses" />
                        <button
                          onClick={() => {
                            logout();
                            setAccountOpen(false);
                          }}
                          className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-black/5 transition-colors"
                        >
                          Log Out
                        </button>
                      </>
                    ) : (
                      <>
                        <AccountLink to="/login" label="Login" />
                        <AccountLink to="/signup" label="Sign Up" />
                      </>
                    )}
                  </div>
                )}
              </div>

              <Link
                to="/cart"
                aria-label="Cart"
                className="relative w-10 h-10 flex items-center justify-center rounded-full text-vybe-ink hover:bg-black/5 transition-colors"
              >
                <BagIcon width={23} height={23} />
                {itemCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-vybe-accent text-white text-[10px] font-bold flex items-center justify-center leading-none">
                    {itemCount}
                  </span>
                )}
              </Link>

              <button
                aria-label="Menu"
                onClick={() => setMobileOpen(true)}
                className="md:hidden w-10 h-10 flex items-center justify-center rounded-full text-vybe-ink"
              >
                <MenuIcon />
              </button>
            </div>
          </div>
        </div>
      </header>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[95] md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-[82%] max-w-sm bg-white shadow-card-hover animate-slideInRight flex flex-col">
            <div className="flex items-center justify-between h-[72px] px-5 border-b border-vybe-line">
              <span className="wordmark">VYBE</span>
              <button onClick={() => setMobileOpen(false)} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-black/5">
                <CloseIcon />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <button
                onClick={() => {
                  setMobileOpen(false);
                  setSearchOpen(true);
                }}
                className="flex items-center gap-3 w-full py-3 border-b border-vybe-line text-vybe-ink"
              >
                <SearchIcon />
                <span className="text-[15px] font-medium">Search</span>
              </button>
              <nav className="flex flex-col">
                {NAV_LINKS.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === "/"}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between py-3.5 border-b border-vybe-line text-[16px] font-medium ${
                        isActive ? "text-vybe-accent" : "text-vybe-ink"
                      }`
                    }
                  >
                    {link.label}
                    <ChevronRight className="text-stone-300" />
                  </NavLink>
                ))}
              </nav>
              <div className="pt-4 flex flex-col gap-2">
                {isAuthenticated ? (
                  <>
                    <p className="text-sm font-semibold text-vybe-ink px-1">Hi, {user.name.split(" ")[0]}</p>
                    {isAdmin && <MobileAccountLink to="/admin" label="Admin Panel" onClick={() => setMobileOpen(false)} />}
                    <MobileAccountLink to="/account" label="My Account" onClick={() => setMobileOpen(false)} />
                    <MobileAccountLink to="/account/orders" label="My Orders" onClick={() => setMobileOpen(false)} />
                    <MobileAccountLink to="/account/wishlist" label="Wishlist" onClick={() => setMobileOpen(false)} />
                    <MobileAccountLink to="/account/addresses" label="Saved Addresses" onClick={() => setMobileOpen(false)} />
                    <button
                      onClick={() => {
                        logout();
                        setMobileOpen(false);
                      }}
                      className="text-left py-2.5 text-sm font-medium text-red-600"
                    >
                      Log Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="text-center py-3 rounded-full bg-vybe-ink text-white text-sm font-semibold"
                    >
                      Login
                    </Link>
                    <Link
                      to="/signup"
                      onClick={() => setMobileOpen(false)}
                      className="text-center py-3 rounded-full border border-vybe-ink text-vybe-ink text-sm font-semibold"
                    >
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function AccountLink({ to, label }) {
  return (
    <Link to={to} className="block px-4 py-2.5 text-sm text-vybe-ink hover:bg-black/5 transition-colors">
      {label}
    </Link>
  );
}

function MobileAccountLink({ to, label, onClick }) {
  return (
    <Link to={to} onClick={onClick} className="py-2.5 text-sm font-medium text-vybe-ink border-b border-vybe-line/60">
      {label}
    </Link>
  );
}

import React, { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { FiUser, FiChevronDown } from "react-icons/fi";
import { authApi } from "../api";
import { useAuthStore } from "../store/authStore";

const links = [["/", "Home"], ["/menu", "Menu"], ["/reservations", "Reservations"], ["/my-bookings", "My Bookings"], ["/orders", "Orders"]];

export default function CustomerLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const isAdmin = String(user?.role || "").trim().toLowerCase() === "admin";

  useEffect(() => { setMenuOpen(false); setProfileOpen(false); }, [location.pathname]);

  const handleLogout = async () => {
    try { await authApi.logout(); }
    catch (error) { console.error("Logout request failed:", error); }
    finally { logout(); setProfileOpen(false); navigate("/login", { replace: true }); }
  };
  const displayName = user?.name || user?.email?.split("@")[0] || "Account";

  return <div style={{ minHeight: "100vh", width: "100%", overflowX: "clip" }}>
    <header className="dr-navbar">
      <div className="dr-nav-inner">
        <Link to="/" className="dr-brand"><span className="dr-brand__title">DineReserve</span><span className="dr-brand__tag">Reserve • Dine • Enjoy</span></Link>
        <nav aria-label="Primary Navigation"><ul className="dr-nav-links">{links.map(([to, label]) => <li key={to}><NavLink to={to} end={to === "/"} className={({ isActive }) => isActive ? "active" : ""}>{label}</NavLink></li>)}</ul></nav>
        <div className="dr-nav-actions">
          {user && isAdmin && <Link to="/admin" className="btn btn-sm btn-outline-warning text-nowrap" style={{ borderColor: "var(--dr-gold)", color: "var(--dr-gold)" }}>Admin Panel</Link>}
          <div className="dr-profile-wrap">
            <button type="button" className="dr-profile-trigger" aria-expanded={profileOpen} onClick={() => setProfileOpen((open) => !open)}><FiUser size={18} /><span>{user ? displayName : "Account"}</span><FiChevronDown size={14} /></button>
            {profileOpen && <div className="dr-profile-menu">
              {user ? <>
                <div className="dr-profile-summary"><strong>{displayName}</strong><span>{user.email || "Email not available"}</span>{user.phone && <span>{user.phone}</span>}<small>{isAdmin ? "Admin" : "Customer"}</small></div>
                {isAdmin && <Link to="/admin" onClick={() => setProfileOpen(false)}>Open Admin Panel</Link>}
                <Link to="/my-bookings" onClick={() => setProfileOpen(false)}>My Bookings</Link>
                <Link to="/orders" onClick={() => setProfileOpen(false)}>My Orders</Link>
                <button type="button" onClick={handleLogout}>Sign Out</button>
              </> : <><Link to="/login" onClick={() => setProfileOpen(false)}>Sign In</Link><Link to="/register" onClick={() => setProfileOpen(false)}>Create Account</Link></>}
            </div>}
          </div>
          <button type="button" className="dr-mobile-toggle" aria-label="Toggle navigation menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((value) => !value)}>{menuOpen ? "✕" : "☰"}</button>
        </div>
      </div>
      <div className={"dr-mobile-drawer " + (menuOpen ? "open" : "")}><ul>{links.map(([to, label]) => <li key={to}><NavLink to={to} end={to === "/"} onClick={() => setMenuOpen(false)} className={({ isActive }) => isActive ? "active" : ""}>{label}</NavLink></li>)}{user && isAdmin && <li><Link to="/admin" onClick={() => setMenuOpen(false)}>Admin Panel</Link></li>}{user ? <li><button type="button" className="btn btn-link" onClick={handleLogout}>Sign Out</button></li> : <li><Link to="/login">Sign In</Link></li>}</ul></div>
    </header>
    <main style={{ width: "100%" }}><Outlet /></main>
    <footer className="dr-footer"><div className="dr-footer__inner">
      <div><span className="dr-font-serif" style={{ color: "var(--dr-gold)", fontSize: "1.1rem", fontWeight: 700 }}>DineReserve</span><p className="small mt-2 mb-0">Reserve • Dine • Enjoy</p></div>
      <div className="small">© {new Date().getFullYear()} DineReserve. All rights reserved.</div>
      <div className="d-flex gap-3"><Link to="/menu">Menu</Link><Link to="/reservations">Reservations</Link><Link to="/login">Account</Link></div>
    </div></footer>
  </div>;
}

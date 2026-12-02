import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import * as storeModule from '../store/authStore';

const FACEBOOK_URL = 'https://www.facebook.com/your-client-page';
const WHATSAPP_URL =
  'https://wa.me/919876543210?text=Hello%2C%20I%20would%20like%20to%20book%20a%20table.';

function readCurrentUser() {
  try {
    const hook = storeModule?.default || storeModule?.useAuthStore;
    if (hook && typeof hook.getState === 'function') {
      const state = hook.getState();
      if (state?.user && (state.user.name || state.user.email)) {
        return state.user;
      }
    }
  } catch (_) {
    // Ignore store read error
  }

  try {
    const rawUser = localStorage.getItem('user');
    if (rawUser) {
      const parsed = JSON.parse(rawUser);
      if (parsed && (parsed.name || parsed.email)) {
        return parsed;
      }
    }
    const name = localStorage.getItem('user_name');
    const email = localStorage.getItem('user_email');
    if (name || email) {
      return { name, email };
    }
  } catch (_) {
    // Ignore storage read error
  }

  return null;
}

export default function CustomerLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(() => readCurrentUser());

  useEffect(() => {
    setCurrentUser(readCurrentUser());
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const syncUser = () => setCurrentUser(readCurrentUser());
    window.addEventListener('storage', syncUser);

    let unsubscribe = null;
    try {
      const hook = storeModule?.default || storeModule?.useAuthStore;
      if (hook && typeof hook.subscribe === 'function') {
        unsubscribe = hook.subscribe(syncUser);
      }
    } catch (_) {
      // Ignore subscription error
    }

    return () => {
      window.removeEventListener('storage', syncUser);
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, []);

  const handleLogout = () => {
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      localStorage.removeItem('user_name');
      localStorage.removeItem('user_email');
      localStorage.removeItem('role');
      localStorage.setItem('isAuthenticated', 'false');
    } catch (_) {
      // Ignore storage error
    }

    try {
      const hook = storeModule?.default || storeModule?.useAuthStore;
      if (hook && typeof hook.getState === 'function') {
        const state = hook.getState();
        if (typeof state?.logout === 'function') state.logout();
        if (typeof hook.setState === 'function') {
          hook.setState({ user: null, token: null, isAuthenticated: false });
        }
      }
    } catch (_) {
      // Ignore store error
    }

    setCurrentUser(null);
    setMenuOpen(false);
    navigate('/login');
  };

  const displayName =
    currentUser?.name ||
    currentUser?.full_name ||
    (currentUser?.email ? currentUser.email.split('@')[0] : '');

  return (
    <div style={{ minHeight: '100vh', width: '100%', overflowX: 'clip' }}>
      <header className="dr-navbar">
        <div className="dr-nav-inner">
          <Link to="/" className="dr-brand" onClick={() => setMenuOpen(false)}>
            <span className="dr-brand__title">DineReserve</span>
            <span className="dr-brand__tag">Reserve • Dine • Enjoy</span>
          </Link>

          <nav aria-label="Primary Navigation">
            <ul className="dr-nav-links">
              <li>
                <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
                  Home
                </NavLink>
              </li>
              <li>
                <NavLink to="/menu" className={({ isActive }) => (isActive ? 'active' : '')}>
                  Menu
                </NavLink>
              </li>
              <li>
                <NavLink to="/reservations" className={({ isActive }) => (isActive ? 'active' : '')}>
                  Reservations
                </NavLink>
              </li>
              <li>
                <NavLink to="/my-reservations" className={({ isActive }) => (isActive ? 'active' : '')}>
                  My Bookings
                </NavLink>
              </li>
              <li>
                <NavLink to="/orders" className={({ isActive }) => (isActive ? 'active' : '')}>
                  Orders
                </NavLink>
              </li>
            </ul>
          </nav>

          <div className="dr-nav-actions">
            {currentUser ? (
              <>
                <span
                  style={{
                    color: 'var(--dr-gold)',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    maxWidth: '150px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                  title={currentUser.email || displayName}
                >
                  {displayName}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="dr-signin-btn"
                  style={{ cursor: 'pointer' }}
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="dr-signin-btn"
                onClick={() => setMenuOpen(false)}
              >
                Sign In
              </Link>
            )}

            <button
              type="button"
              className="dr-mobile-toggle"
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        <div className={`dr-mobile-drawer ${menuOpen ? 'open' : ''}`}>
          <ul>
            <li>
              <NavLink
                to="/"
                end
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) => (isActive ? 'active' : '')}
              >
                Home
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/menu"
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) => (isActive ? 'active' : '')}
              >
                Menu
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/reservations"
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) => (isActive ? 'active' : '')}
              >
                Reservations
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/my-reservations"
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) => (isActive ? 'active' : '')}
              >
                My Bookings
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/orders"
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) => (isActive ? 'active' : '')}
              >
                Orders
              </NavLink>
            </li>
          </ul>
        </div>
      </header>

      <main style={{ width: '100%' }}>{children || <Outlet />}</main>

      <footer className="dr-footer">
        <div className="dr-footer__inner">
          <div>
            <span
              className="dr-font-serif"
              style={{ color: 'var(--dr-gold)', fontSize: '1.1rem', fontWeight: 700 }}
            >
              DineReserve
            </span>
            <span style={{ marginLeft: '0.5rem', fontSize: '0.85rem' }}>
              Reserve • Dine • Enjoy
            </span>
          </div>

          <div className="dr-footer__socials">
            <a
              href={FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit us on Facebook"
            >
              <span>Facebook</span>
              <span aria-hidden="true">↗</span>
            </a>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with us on WhatsApp"
            >
              <span>WhatsApp</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
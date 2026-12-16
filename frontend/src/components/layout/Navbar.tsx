import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Leaf,
  Menu,
  X,
  PlusCircle,
  Heart,
  LayoutDashboard,
  ShieldCheck,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={() => setMobileOpen(false)}>
          <span className="brand-mark">
            <Leaf size={18} />
          </span>
          <span>RELOVO</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/browse" className="nav-link">
            Browse
          </NavLink>
          <NavLink to="/categories" className="nav-link">
            Categories
          </NavLink>
          <NavLink to="/about" className="nav-link">
            About
          </NavLink>
          <NavLink to="/contact" className="nav-link">
            Contact
          </NavLink>
        </nav>

        <div className="nav-actions nav-actions-desktop">
          {user ? (
            <>
              <Link to="/dashboard/wishlist" className="btn btn-ghost btn-sm" title="Wishlist">
                <Heart size={16} />
                Wishlist
              </Link>
              <Link to="/dashboard/listings/new" className="btn btn-primary btn-sm">
                <PlusCircle size={16} />
                Sell Item
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="btn btn-secondary btn-sm">
                  <ShieldCheck size={16} />
                  Admin
                </Link>
              )}
              <Link to="/dashboard" className="btn btn-secondary btn-sm">
                <LayoutDashboard size={16} />
                {user.name.split(' ')[0]}
              </Link>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleLogout}
                title="Sign out"
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileOpen && (
        <div
          style={{
            borderTop: '1px solid var(--border-light)',
            background: 'var(--bg-surface)',
            padding: '1rem 1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.65rem',
          }}
        >
          <Link to="/browse" onClick={() => setMobileOpen(false)}>
            Browse Products
          </Link>
          <Link to="/categories" onClick={() => setMobileOpen(false)}>
            Categories
          </Link>
          <Link to="/about" onClick={() => setMobileOpen(false)}>
            About Us
          </Link>
          <Link to="/contact" onClick={() => setMobileOpen(false)}>
            Contact
          </Link>
          <hr style={{ border: 0, borderTop: '1px solid var(--border-light)', width: '100%' }} />
          {user ? (
            <>
              <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
                Dashboard ({user.name})
              </Link>
              <Link to="/dashboard/listings/new" onClick={() => setMobileOpen(false)}>
                Sell an Item
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" onClick={() => setMobileOpen(false)}>
                  Admin Console
                </Link>
              )}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleLogout}
              >
                Sign Out
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Link
                to="/login"
                className="btn btn-secondary btn-sm"
                onClick={() => setMobileOpen(false)}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="btn btn-primary btn-sm"
                onClick={() => setMobileOpen(false)}
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

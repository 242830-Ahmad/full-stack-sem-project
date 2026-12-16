import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                fontSize: '1.2rem',
                color: '#ffffff',
                marginBottom: '0.6rem',
              }}
            >
              <Leaf size={20} />
              RELOVO
            </div>
            <p style={{ fontSize: '0.9rem', opacity: 0.85, maxWidth: 320 }}>
              Good things deserve another life. A transparent, community-driven
              marketplace for pre-owned products with structured Condition
              Passports.
            </p>
          </div>

          <div>
            <h4 style={{ color: '#fff', fontSize: '0.95rem', marginBottom: '0.75rem' }}>
              Marketplace
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.88rem' }}>
              <Link to="/browse">Browse Products</Link>
              <Link to="/categories">Categories</Link>
              <Link to="/dashboard/listings/new">Sell an Item</Link>
            </div>
          </div>

          <div>
            <h4 style={{ color: '#fff', fontSize: '0.95rem', marginBottom: '0.75rem' }}>
              Company
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.88rem' }}>
              <Link to="/about">About RELOVO</Link>
              <Link to="/contact">Contact & Support</Link>
            </div>
          </div>

          <div>
            <h4 style={{ color: '#fff', fontSize: '0.95rem', marginBottom: '0.75rem' }}>
              Account
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.88rem' }}>
              <Link to="/login">Sign In</Link>
              <Link to="/register">Create Account</Link>
              <Link to="/dashboard">User Dashboard</Link>
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: '2.25rem',
            paddingTop: '1.25rem',
            borderTop: '1px solid rgba(255,255,255,0.16)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: '0.75rem',
            fontSize: '0.82rem',
            opacity: 0.78,
          }}
        >
          <span>© {new Date().getFullYear()} RELOVO Marketplace. All rights reserved.</span>
          <span>Built with React, NestJS & MongoDB Atlas</span>
        </div>
      </div>
    </footer>
  );
};

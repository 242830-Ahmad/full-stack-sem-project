import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf, ShieldCheck, Users } from 'lucide-react';

export const AboutPage: React.FC = () => (
  <div>
    <div className="page-header">
      <div className="container">
        <h1>About RELOVO</h1>
        <p>Good things deserve another life.</p>
      </div>
    </div>
    <div className="container" style={{ padding: '2.5rem 1.25rem' }}>
      <div className="card card-pad" style={{ marginBottom: '1.5rem' }}>
        <h2>Our Mission</h2>
        <p style={{ color: 'var(--ink-secondary)', maxWidth: 780 }}>
          RELOVO was built to make buying and selling pre-owned goods feel
          dependable, transparent, and effortless. Instead of vague classified
          ads, RELOVO introduces category-specific Condition Passports, structured
          offer negotiation, and product-linked messaging.
        </p>
      </div>

      <div className="grid-stats">
        <div className="card card-pad">
          <Leaf size={22} color="var(--brand-primary)" style={{ marginBottom: '0.6rem' }} />
          <h3 style={{ fontSize: '1.05rem' }}>Sustainability First</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', margin: 0 }}>
            Extending the lifecycle of electronics, furniture, and everyday items
            keeps usable goods out of landfills.
          </p>
        </div>
        <div className="card card-pad">
          <ShieldCheck size={22} color="var(--brand-primary)" style={{ marginBottom: '0.6rem' }} />
          <h3 style={{ fontSize: '1.05rem' }}>Honest Disclosures</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', margin: 0 }}>
            Sellers document wear, accessories, and repair history clearly via
            Condition Passports.
          </p>
        </div>
        <div className="card card-pad">
          <Users size={22} color="var(--brand-primary)" style={{ marginBottom: '0.6rem' }} />
          <h3 style={{ fontSize: '1.05rem' }}>Community Accountability</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', margin: 0 }}>
            Seller ratings, moderation review, and user reporting keep the
            marketplace safe.
          </p>
        </div>
      </div>

      <div style={{ marginTop: '2rem' }}>
        <Link to="/browse" className="btn btn-primary">
          Explore Listings
        </Link>
      </div>
    </div>
  </div>
);

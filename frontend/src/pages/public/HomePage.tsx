import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ShieldCheck,
  Repeat,
  FileCheck2,
  MessageSquare,
  ArrowRight,
  Sparkles,
  Leaf,
} from 'lucide-react';
import { categoriesApi, productsApi, wishlistApi } from '../../services/api';
import type { Category, Product } from '../../types';
import { ProductCard } from '../../components/common/ProductCard';
import { LoadingState, EmptyState } from '../../components/common/StateViews';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [cats, featRes, recRes] = await Promise.all([
          categoriesApi.getAll(),
          productsApi.getAll({ featured: 'true', limit: 4 }),
          productsApi.getAll({ sort: 'newest', limit: 8 }),
        ]);
        if (!active) return;
        setCategories(cats);
        setFeaturedProducts(featRes.items || []);
        setRecentProducts(recRes.items || []);
      } catch {
        // Keep homepage resilient even if DB is empty initially
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setWishlistIds(new Set());
      return;
    }
    wishlistApi
      .getAll()
      .then((items) => {
        const ids = new Set<string>(
          items.map((w: { product: Product }) => w.product._id),
        );
        setWishlistIds(ids);
      })
      .catch(() => {});
  }, [user]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/browse${searchTerm.trim() ? `?search=${encodeURIComponent(searchTerm.trim())}` : ''}`);
  };

  const handleToggleWishlist = async (productId: string) => {
    if (!user) {
      showToast('Please sign in to save items to your wishlist', 'info');
      navigate('/login');
      return;
    }
    try {
      if (wishlistIds.has(productId)) {
        await wishlistApi.remove(productId);
        setWishlistIds((prev) => {
          const next = new Set(prev);
          next.delete(productId);
          return next;
        });
        showToast('Removed from wishlist', 'info');
      } else {
        await wishlistApi.add(productId);
        setWishlistIds((prev) => new Set(prev).add(productId));
        showToast('Saved to wishlist', 'success');
      }
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  return (
    <div>
      {/* Hero */}
      <section
        style={{
          background: 'var(--bg-tint)',
          borderBottom: '1px solid var(--border-light)',
          padding: '4rem 0',
        }}
      >
        <div className="container">
          <div style={{ maxWidth: 700 }}>
            <span
              className="badge badge-success"
              style={{ marginBottom: '1rem', fontSize: '0.8rem' }}
            >
              <Leaf size={13} /> Circular Marketplace
            </span>
            <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.9rem)', marginBottom: '0.9rem' }}>
              Good things deserve another life.
            </h1>
            <p
              style={{
                fontSize: '1.08rem',
                color: 'var(--ink-secondary)',
                marginBottom: '1.75rem',
                maxWidth: 600,
              }}
            >
              Buy and sell quality pre-owned electronics, furniture, vehicles,
              and everyday essentials—backed by structured Condition Passports and
              direct negotiation.
            </p>

            <form
              onSubmit={handleSearch}
              style={{
                display: 'flex',
                gap: '0.5rem',
                background: '#fff',
                padding: '0.45rem',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-medium)',
                boxShadow: 'var(--shadow-sm)',
                maxWidth: 600,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  flex: 1,
                  paddingLeft: '0.6rem',
                }}
              >
                <Search size={18} color="var(--ink-muted)" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search phones, bikes, desks, cameras..."
                  style={{
                    border: 'none',
                    outline: 'none',
                    width: '100%',
                    background: 'transparent',
                  }}
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Search
              </button>
            </form>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.75rem',
                marginTop: '1.25rem',
              }}
            >
              <Link to="/browse" className="btn btn-secondary btn-sm">
                Explore Marketplace <ArrowRight size={15} />
              </Link>
              <Link to="/dashboard/listings/new" className="btn btn-ghost btn-sm">
                List an item for free
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="page-section" style={{ paddingBottom: '1.5rem' }}>
        <div className="container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              marginBottom: '1.25rem',
            }}
          >
            <h2 style={{ fontSize: '1.45rem' }}>Browse by Category</h2>
            <Link to="/categories" style={{ color: 'var(--brand-primary)', fontWeight: 600, fontSize: '0.9rem' }}>
              View all categories →
            </Link>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(165px, 1fr))',
              gap: '0.85rem',
            }}
          >
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/browse?category=${cat.slug}`}
                className="card card-pad"
                style={{
                  padding: '1rem',
                  transition: 'border-color 0.15s ease',
                }}
              >
                <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
                  {cat.name}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                  {cat.passportFields.length} passport checks
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="page-section" style={{ paddingTop: '2rem', paddingBottom: '1.5rem' }}>
          <div className="container">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                marginBottom: '1.25rem',
              }}
            >
              <h2 style={{ fontSize: '1.45rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Sparkles size={20} color="var(--brand-warm)" /> Featured Listings
              </h2>
              <Link to="/browse" style={{ color: 'var(--brand-primary)', fontWeight: 600, fontSize: '0.9rem' }}>
                See all →
              </Link>
            </div>
            <div className="grid-products">
              {featuredProducts.map((p) => (
                <ProductCard
                  key={p._id}
                  product={p}
                  isWishlisted={wishlistIds.has(p._id)}
                  onToggleWishlist={handleToggleWishlist}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Recently Listed */}
      <section className="page-section" style={{ paddingTop: '2rem' }}>
        <div className="container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              marginBottom: '1.25rem',
            }}
          >
            <h2 style={{ fontSize: '1.45rem' }}>Recently Listed</h2>
            <Link to="/browse?sort=newest" style={{ color: 'var(--brand-primary)', fontWeight: 600, fontSize: '0.9rem' }}>
              Browse newest →
            </Link>
          </div>
          {loading ? (
            <LoadingState message="Loading marketplace listings..." />
          ) : recentProducts.length === 0 ? (
            <EmptyState
              title="No active listings yet"
              description="Be the first to list a pre-owned item on RELOVO."
              action={
                <Link to="/dashboard/listings/new" className="btn btn-primary btn-sm">
                  Create Listing
                </Link>
              }
            />
          ) : (
            <div className="grid-products">
              {recentProducts.map((p) => (
                <ProductCard
                  key={p._id}
                  product={p}
                  isWishlisted={wishlistIds.has(p._id)}
                  onToggleWishlist={handleToggleWishlist}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How RELOVO Works */}
      <section
        className="page-section"
        style={{ background: 'var(--bg-surface)', borderTop: '1px solid var(--border-light)', borderBottom: '1px solid var(--border-light)' }}
      >
        <div className="container">
          <h2 style={{ fontSize: '1.55rem', marginBottom: '0.4rem' }}>
            How RELOVO Works
          </h2>
          <p style={{ color: 'var(--ink-secondary)', marginBottom: '2rem' }}>
            Simple, transparent steps from listing to deal.
          </p>
          <div className="grid-stats">
            <div className="card card-pad">
              <FileCheck2 size={24} color="var(--brand-primary)" style={{ marginBottom: '0.75rem' }} />
              <h3 style={{ fontSize: '1.05rem' }}>1. List with a Condition Passport</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', margin: 0 }}>
                Sellers complete category-specific condition details so buyers know what to expect before reaching out.
              </p>
            </div>
            <div className="card card-pad">
              <Repeat size={24} color="var(--brand-primary)" style={{ marginBottom: '0.75rem' }} />
              <h3 style={{ fontSize: '1.05rem' }}>2. Negotiate Fairly</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', margin: 0 }}>
                Send offers and counteroffers with a full price history—no awkward guesswork.
              </p>
            </div>
            <div className="card card-pad">
              <MessageSquare size={24} color="var(--brand-primary)" style={{ marginBottom: '0.75rem' }} />
              <h3 style={{ fontSize: '1.05rem' }}>3. Message & Review</h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', margin: 0 }}>
                Chat directly inside product-linked conversations and rate sellers after accepted deals.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose RELOVO & Trust */}
      <section className="page-section">
        <div className="container">
          <div className="grid-2">
            <div className="card card-pad">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.6rem' }}>
                Why Choose RELOVO
              </h3>
              <ul style={{ margin: 0, paddingLeft: '1.2rem', color: 'var(--ink-secondary)', display: 'grid', gap: '0.45rem' }}>
                <li>Structured Condition Passports tailored to each category</li>
                <li>Transparent offer & counteroffer negotiation history</li>
                <li>Verified buyer reviews tied to completed marketplace offers</li>
                <li>Sustainable local reuse that saves money and reduces waste</li>
              </ul>
            </div>

            <div className="card card-pad" style={{ background: 'var(--bg-tint)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
                <ShieldCheck size={22} color="var(--brand-primary)" />
                <h3 style={{ fontSize: '1.2rem', margin: 0 }}>Trust & Safety</h3>
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
                Every listing is reviewed by our moderation team before going live.
                Condition Passports are seller-declared—always inspect items in
                person and use RELOVO messaging to keep a clear record.
              </p>
              <Link to="/register" className="btn btn-primary btn-sm">
                Join RELOVO Today
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

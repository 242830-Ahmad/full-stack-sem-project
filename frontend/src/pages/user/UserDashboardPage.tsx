import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { PlusCircle } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { analyticsApi } from '../../services/api';
import { LoadingState, ErrorState, StatusBadge } from '../../components/common/StateViews';
import type { Offer, Product } from '../../types';

interface UserDashboardData {
  summary: {
    totalListings: number;
    activeListings: number;
    pendingListings: number;
    soldListings: number;
    receivedOffers: number;
    sentOffers: number;
    wishlistCount: number;
  };
  chartData: Array<{ name: string; count: number }>;
  recentListings: Product[];
  recentReceivedOffers: Offer[];
  recentSentOffers: Offer[];
}

export const UserDashboardPage: React.FC = () => {
  const [data, setData] = useState<UserDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    analyticsApi
      .getMyDashboard()
      .then(setData)
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <DashboardLayout mode="user">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
          marginBottom: '1.25rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.55rem', marginBottom: '0.2rem' }}>Dashboard Overview</h1>
          <p style={{ color: 'var(--ink-secondary)', margin: 0 }}>
            Track your listings, offers, and marketplace activity.
          </p>
        </div>
        <Link to="/dashboard/listings/new" className="btn btn-primary btn-sm">
          <PlusCircle size={16} /> New Listing
        </Link>
      </div>

      {loading ? (
        <LoadingState message="Loading your dashboard..." />
      ) : error || !data ? (
        <ErrorState message={error || 'Unable to load dashboard'} onRetry={load} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="grid-stats">
            <StatCard label="Total Listings" value={data.summary.totalListings} />
            <StatCard label="Active Listings" value={data.summary.activeListings} />
            <StatCard label="Pending Review" value={data.summary.pendingListings} />
            <StatCard label="Sold Items" value={data.summary.soldListings} />
            <StatCard label="Received Offers" value={data.summary.receivedOffers} />
            <StatCard label="Sent Offers" value={data.summary.sentOffers} />
            <StatCard label="Wishlist Saved" value={data.summary.wishlistCount} />
          </div>

          <div className="grid-2">
            <div className="card card-pad">
              <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>
                Listing Status Breakdown
              </h2>
              <div style={{ width: '100%', height: 240 }}>
                <ResponsiveContainer>
                  <BarChart data={data.chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#14362b" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card card-pad">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '0.85rem',
                }}
              >
                <h2 style={{ fontSize: '1.1rem', margin: 0 }}>Recent Listings</h2>
                <Link to="/dashboard/listings" style={{ fontSize: '0.85rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
                  Manage all →
                </Link>
              </div>
              {data.recentListings.length === 0 ? (
                <p style={{ color: 'var(--ink-muted)', margin: 0 }}>
                  No listings yet. Create your first listing!
                </p>
              ) : (
                <div style={{ display: 'grid', gap: '0.65rem' }}>
                  {data.recentListings.map((item) => (
                    <div
                      key={item._id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.6rem 0.75rem',
                        background: 'var(--bg-subtle)',
                        borderRadius: 'var(--radius-sm)',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                          {item.title}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                          ${item.price.toLocaleString()}
                        </div>
                      </div>
                      <StatusBadge status={item.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="card card-pad">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '0.85rem',
              }}
            >
              <h2 style={{ fontSize: '1.1rem', margin: 0 }}>Recent Received Offers</h2>
              <Link to="/dashboard/offers/received" style={{ fontSize: '0.85rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
                View all →
              </Link>
            </div>
            {data.recentReceivedOffers.length === 0 ? (
              <p style={{ color: 'var(--ink-muted)', margin: 0 }}>
                No offers received yet.
              </p>
            ) : (
              <div style={{ display: 'grid', gap: '0.6rem' }}>
                {data.recentReceivedOffers.map((offer) => (
                  <div
                    key={offer._id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.65rem 0.8rem',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  >
                    <div>
                      <strong>{offer.product?.title || 'Product'}</strong>
                      <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                        From {offer.buyer?.name} • Offered ${(offer.counterPrice ?? offer.offeredPrice).toLocaleString()}
                      </div>
                    </div>
                    <StatusBadge status={offer.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

const StatCard: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div className="card card-pad">
    <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', fontWeight: 500 }}>
      {label}
    </div>
    <div
      style={{
        fontFamily: 'var(--font-display)',
        fontSize: '1.65rem',
        fontWeight: 700,
        color: 'var(--brand-primary)',
        marginTop: '0.25rem',
      }}
    >
      {value}
    </div>
  </div>
);

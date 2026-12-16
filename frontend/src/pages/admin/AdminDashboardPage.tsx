import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { adminApi } from '../../services/api';
import { LoadingState, ErrorState, StatusBadge } from '../../components/common/StateViews';
import type { Product, Report } from '../../types';

interface AdminDashData {
  summary: {
    totalUsers: number;
    totalListings: number;
    activeListings: number;
    pendingListings: number;
    soldListings: number;
    totalReports: number;
    openReports: number;
    reportedProductsCount: number;
    totalOffers: number;
  };
  recentListings: Product[];
  recentReports: Report[];
}

export const AdminDashboardPage: React.FC = () => {
  const [data, setData] = useState<AdminDashData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    adminApi
      .getDashboard()
      .then(setData)
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <DashboardLayout mode="admin">
      <h1 style={{ fontSize: '1.55rem', marginBottom: '0.35rem' }}>Admin Dashboard</h1>
      <p style={{ color: 'var(--ink-secondary)', marginBottom: '1.25rem' }}>
        Platform overview, moderation queue, and marketplace health.
      </p>

      {loading ? (
        <LoadingState message="Loading admin metrics..." />
      ) : error || !data ? (
        <ErrorState message={error || 'Unable to load admin dashboard'} onRetry={load} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="grid-stats">
            <MetricCard label="Total Users" value={data.summary.totalUsers} />
            <MetricCard label="Total Listings" value={data.summary.totalListings} />
            <MetricCard label="Active Listings" value={data.summary.activeListings} />
            <MetricCard label="Pending Moderation" value={data.summary.pendingListings} />
            <MetricCard label="Open Reports" value={data.summary.openReports} />
            <MetricCard label="Reported Products" value={data.summary.reportedProductsCount} />
            <MetricCard label="Total Offers" value={data.summary.totalOffers} />
          </div>

          <div className="grid-2">
            <div className="card card-pad">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
                <h2 style={{ fontSize: '1.1rem', margin: 0 }}>Recent Listings</h2>
                <Link to="/admin/moderation" style={{ fontSize: '0.85rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
                  Moderate →
                </Link>
              </div>
              <div style={{ display: 'grid', gap: '0.6rem' }}>
                {data.recentListings.map((p) => (
                  <div
                    key={p._id}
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
                      <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{p.title}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                        ${p.price.toLocaleString()}
                      </div>
                    </div>
                    <StatusBadge status={p.status} />
                  </div>
                ))}
              </div>
            </div>

            <div className="card card-pad">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
                <h2 style={{ fontSize: '1.1rem', margin: 0 }}>Recent Reports</h2>
                <Link to="/admin/reports" style={{ fontSize: '0.85rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
                  Review all →
                </Link>
              </div>
              {data.recentReports.length === 0 ? (
                <p style={{ color: 'var(--ink-muted)', margin: 0 }}>No reports submitted.</p>
              ) : (
                <div style={{ display: 'grid', gap: '0.6rem' }}>
                  {data.recentReports.map((r) => (
                    <div
                      key={r._id}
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
                        <div style={{ fontWeight: 600, fontSize: '0.9rem', textTransform: 'capitalize' }}>
                          {r.reason.replace('_', ' ')}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                          By {r.reporter?.name}
                        </div>
                      </div>
                      <StatusBadge status={r.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

const MetricCard: React.FC<{ label: string; value: number }> = ({ label, value }) => (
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

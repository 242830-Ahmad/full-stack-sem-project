import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { adminApi } from '../../services/api';
import { LoadingState, ErrorState } from '../../components/common/StateViews';

interface AnalyticsPayload {
  categoryDistribution: Array<{ category: string; count: number; avgPrice: number }>;
  listingStatusBreakdown: Array<{ status: string; count: number }>;
  offerStatusBreakdown: Array<{ status: string; count: number }>;
  userActivity: Array<{ date: string; users: number }>;
}

const COLORS = ['#14362b', '#2d6a4f', '#d97706', '#6b7280', '#b91c1c'];

export const AdminAnalyticsPage: React.FC = () => {
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    adminApi
      .getAnalytics()
      .then(setData)
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <DashboardLayout mode="admin">
      <h1 style={{ fontSize: '1.55rem', marginBottom: '0.35rem' }}>Platform Analytics</h1>
      <p style={{ color: 'var(--ink-secondary)', marginBottom: '1.25rem' }}>
        Live marketplace distributions and user activity from MongoDB Atlas.
      </p>

      {loading ? (
        <LoadingState message="Loading analytics..." />
      ) : error || !data ? (
        <ErrorState message={error || 'Unable to load analytics'} onRetry={load} />
      ) : (
        <div className="grid-2">
          <div className="card card-pad">
            <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>
              Listings by Category
            </h2>
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <BarChart data={data.categoryDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="category" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#14362b" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card card-pad">
            <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>
              Listing Status Distribution
            </h2>
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={data.listingStatusBreakdown}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label
                  >
                    {data.listingStatusBreakdown.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card card-pad">
            <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>
              Offer Status Breakdown
            </h2>
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <BarChart data={data.offerStatusBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="status" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2d6a4f" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card card-pad">
            <h2 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>
              User Registrations Over Time
            </h2>
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <LineChart data={data.userActivity}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="users" stroke="#14362b" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

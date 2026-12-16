import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { adminApi } from '../../services/api';
import type { Report } from '../../types';
import {
  LoadingState,
  EmptyState,
  ErrorState,
  StatusBadge,
} from '../../components/common/StateViews';
import { useToast } from '../../context/ToastContext';

interface ContactInquiry {
  _id: string;
  name: string;
  email: string;
  message: string;
  status: 'new' | 'reviewed';
  createdAt: string;
}

export const AdminReportsPage: React.FC = () => {
  const { showToast } = useToast();
  const [reports, setReports] = useState<Report[]>([]);
  const [contacts, setContacts] = useState<ContactInquiry[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    Promise.all([adminApi.getReports(statusFilter), adminApi.getContacts()])
      .then(([reps, conts]) => {
        setReports(reps);
        setContacts(conts);
      })
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpdate = async (id: string, status: string) => {
    const adminNote = window.prompt('Resolution note (optional):') || '';
    try {
      await adminApi.updateReport(id, { status, adminNote });
      showToast(`Report marked as ${status}`, 'success');
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  return (
    <DashboardLayout mode="admin">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
          alignItems: 'center',
          marginBottom: '1.25rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.55rem', marginBottom: '0.2rem' }}>Reports Management</h1>
          <p style={{ color: 'var(--ink-secondary)', margin: 0 }}>
            Investigate flagged listings and user reports.
          </p>
        </div>

        <select
          className="form-select"
          style={{ width: 'auto' }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Reports</option>
          <option value="open">Open</option>
          <option value="under_review">Under Review</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
        </select>
      </div>

      {loading ? (
        <LoadingState message="Loading reports..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : reports.length === 0 ? (
        <EmptyState
          title="No reports found"
          description="There are no reports matching this filter."
        />
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {reports.map((r) => (
            <div key={r._id} className="card card-pad">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  marginBottom: '0.5rem',
                }}
              >
                <div>
                  <strong style={{ textTransform: 'capitalize' }}>
                    {r.reason.replace('_', ' ')}
                  </strong>{' '}
                  • <span style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>Reported by {r.reporter?.name}</span>
                </div>
                <StatusBadge status={r.status} />
              </div>

              {r.reportedProduct && (
                <div style={{ fontSize: '0.88rem', marginBottom: '0.4rem' }}>
                  Product:{' '}
                  <Link
                    to={`/products/${r.reportedProduct._id}`}
                    style={{ color: 'var(--brand-primary)', fontWeight: 600 }}
                  >
                    {r.reportedProduct.title}
                  </Link>
                </div>
              )}

              <p style={{ margin: '0 0 0.85rem', color: 'var(--ink-secondary)' }}>
                {r.description}
              </p>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {r.status === 'open' && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleUpdate(r._id, 'under_review')}
                  >
                    Mark Under Review
                  </button>
                )}
                {r.status !== 'resolved' && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleUpdate(r._id, 'resolved')}
                  >
                    Resolve
                  </button>
                )}
                {r.status !== 'dismissed' && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => handleUpdate(r._id, 'dismissed')}
                  >
                    Dismiss
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: '2.25rem' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>
          Contact Us Inquiries ({contacts.length})
        </h2>
        {contacts.length === 0 ? (
          <p style={{ color: 'var(--ink-muted)' }}>No contact inquiries submitted yet.</p>
        ) : (
          <div style={{ display: 'grid', gap: '0.85rem' }}>
            {contacts.map((c) => (
              <div key={c._id} className="card card-pad">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '0.4rem',
                  }}
                >
                  <div>
                    <strong>{c.name}</strong> ({c.email})
                  </div>
                  <StatusBadge status={c.status === 'reviewed' ? 'resolved' : 'open'} />
                </div>
                <p style={{ margin: '0 0 0.65rem', color: 'var(--ink-secondary)' }}>
                  {c.message}
                </p>
                {c.status !== 'reviewed' && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={async () => {
                      await adminApi.markContactReviewed(c._id);
                      showToast('Inquiry marked as reviewed', 'success');
                      load();
                    }}
                  >
                    Mark Reviewed
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

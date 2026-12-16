import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Edit, Trash2, PlusCircle, CheckCircle2 } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { productsApi, resolveImageUrl } from '../../services/api';
import type { Product } from '../../types';
import {
  LoadingState,
  EmptyState,
  ErrorState,
  StatusBadge,
} from '../../components/common/StateViews';
import { useToast } from '../../context/ToastContext';

export const MyListingsPage: React.FC = () => {
  const { showToast } = useToast();
  const [items, setItems] = useState<Product[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    productsApi
      .getMy(statusFilter)
      .then(setItems)
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to remove this listing?')) return;
    try {
      await productsApi.remove(id);
      showToast('Listing removed', 'info');
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleMarkSold = async (id: string) => {
    try {
      await productsApi.update(id, { status: 'sold' });
      showToast('Listing marked as sold', 'success');
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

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
          <h1 style={{ fontSize: '1.55rem', marginBottom: '0.2rem' }}>My Listings</h1>
          <p style={{ color: 'var(--ink-secondary)', margin: 0 }}>
            Manage your active, pending, and sold items.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <select
            className="form-select"
            style={{ width: 'auto' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="sold">Sold</option>
            <option value="rejected">Rejected</option>
          </select>
          <Link to="/dashboard/listings/new" className="btn btn-primary btn-sm">
            <PlusCircle size={16} /> Create Listing
          </Link>
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading your listings..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No listings found"
          description="Create a listing with a Condition Passport to start receiving offers."
          action={
            <Link to="/dashboard/listings/new" className="btn btn-primary btn-sm">
              Create Listing
            </Link>
          }
        />
      ) : (
        <div className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Status</th>
                <th>Views</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <img
                        src={resolveImageUrl(item.images?.[0])}
                        alt={item.title}
                        style={{
                          width: 48,
                          height: 40,
                          objectFit: 'cover',
                          borderRadius: 6,
                        }}
                      />
                      <div>
                        <Link to={`/products/${item._id}`} style={{ fontWeight: 600 }}>
                          {item.title}
                        </Link>
                        {item.moderationNote && (
                          <div style={{ fontSize: '0.78rem', color: 'var(--status-danger)' }}>
                            Note: {item.moderationNote}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>${item.price.toLocaleString()}</td>
                  <td>
                    <StatusBadge status={item.status} />
                  </td>
                  <td>{item.views}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <Link
                        to={`/dashboard/listings/${item._id}/edit`}
                        className="btn btn-secondary btn-sm"
                      >
                        <Edit size={14} /> Edit
                      </Link>
                      {item.status === 'active' && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleMarkSold(item._id)}
                        >
                          <CheckCircle2 size={14} /> Mark Sold
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ color: 'var(--status-danger)' }}
                        onClick={() => handleDelete(item._id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
};

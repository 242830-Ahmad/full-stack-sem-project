import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { adminApi, resolveImageUrl } from '../../services/api';
import type { Product, User } from '../../types';
import {
  LoadingState,
  EmptyState,
  ErrorState,
  StatusBadge,
} from '../../components/common/StateViews';
import { useToast } from '../../context/ToastContext';

interface AdminProductsPageProps {
  defaultStatus?: string;
  title: string;
  subtitle: string;
}

export const AdminProductsPage: React.FC<AdminProductsPageProps> = ({
  defaultStatus = 'all',
  title,
  subtitle,
}) => {
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [statusFilter, setStatusFilter] = useState(defaultStatus);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setStatusFilter(defaultStatus);
  }, [defaultStatus]);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    adminApi
      .getProducts({ status: statusFilter, search: search.trim() || undefined })
      .then(setProducts)
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, [statusFilter, search]);

  useEffect(() => {
    load();
  }, [load]);

  const handleModerate = async (
    id: string,
    payload: { status?: string; isFeatured?: boolean; moderationNote?: string },
  ) => {
    try {
      await adminApi.updateProductStatus(id, payload);
      showToast('Listing updated', 'success');
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleReject = (id: string) => {
    const note = window.prompt('Reason for rejecting this listing (optional):') || '';
    handleModerate(id, { status: 'rejected', moderationNote: note });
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
          <h1 style={{ fontSize: '1.55rem', marginBottom: '0.2rem' }}>{title}</h1>
          <p style={{ color: 'var(--ink-secondary)', margin: 0 }}>{subtitle}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            type="text"
            className="form-input"
            style={{ width: 200 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search listings..."
          />
          <select
            className="form-select"
            style={{ width: 'auto' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="active">Active</option>
            <option value="sold">Sold</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading listings..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : products.length === 0 ? (
        <EmptyState
          title="No listings match this filter"
          description="There are currently no products in this queue."
        />
      ) : (
        <div className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Listing</th>
                <th>Seller</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const seller = typeof p.seller === 'object' ? (p.seller as User) : null;
                return (
                  <tr key={p._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <img
                          src={resolveImageUrl(p.images?.[0])}
                          alt={p.title}
                          style={{ width: 44, height: 36, objectFit: 'cover', borderRadius: 5 }}
                        />
                        <Link to={`/products/${p._id}`} style={{ fontWeight: 600 }}>
                          {p.title}
                        </Link>
                      </div>
                    </td>
                    <td>{seller?.name || 'Seller'}</td>
                    <td>${p.price.toLocaleString()}</td>
                    <td>
                      <StatusBadge status={p.status} />
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        {p.status !== 'active' && p.status !== 'sold' && (
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => handleModerate(p._id, { status: 'active' })}
                          >
                            Approve
                          </button>
                        )}
                        {p.status === 'pending' && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleReject(p._id)}
                          >
                            Reject
                          </button>
                        )}
                        {p.status === 'active' && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() =>
                              handleModerate(p._id, { isFeatured: !p.isFeatured })
                            }
                          >
                            {p.isFeatured ? 'Unfeature' : 'Feature'}
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleModerate(p._id, { status: 'removed' })}
                        >
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
};

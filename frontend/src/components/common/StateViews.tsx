import React from 'react';
import { AlertCircle, Inbox } from 'lucide-react';
import type { ProductCondition } from '../../types';

export const LoadingState: React.FC<{ message?: string }> = ({
  message = 'Loading...',
}) => (
  <div className="state-box">
    <div className="spinner" />
    <p style={{ margin: 0 }}>{message}</p>
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="state-box">
    <Inbox size={32} style={{ margin: '0 auto 0.65rem', opacity: 0.55 }} />
    <h3 style={{ fontSize: '1.05rem', marginBottom: '0.35rem' }}>{title}</h3>
    <p style={{ maxWidth: 420, margin: '0 auto 1rem', fontSize: '0.9rem' }}>
      {description}
    </p>
    {action}
  </div>
);

export const ErrorState: React.FC<{
  message: string;
  onRetry?: () => void;
}> = ({ message, onRetry }) => (
  <div className="state-box" style={{ borderColor: '#fecaca' }}>
    <AlertCircle
      size={30}
      style={{ margin: '0 auto 0.65rem', color: 'var(--status-danger)' }}
    />
    <h3 style={{ fontSize: '1.05rem', marginBottom: '0.35rem' }}>
      Unable to load data
    </h3>
    <p style={{ maxWidth: 420, margin: '0 auto 1rem', fontSize: '0.9rem' }}>
      {message}
    </p>
    {onRetry && (
      <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
        Try again
      </button>
    )}
  </div>
);

const CONDITION_LABELS: Record<ProductCondition, string> = {
  like_new: 'Like New',
  good: 'Good',
  fair: 'Fair',
  needs_repair: 'Needs Repair',
};

export const ConditionBadge: React.FC<{ condition: ProductCondition }> = ({
  condition,
}) => {
  const variant =
    condition === 'like_new'
      ? 'badge-success'
      : condition === 'good'
        ? 'badge-info'
        : condition === 'fair'
          ? 'badge-warning'
          : 'badge-danger';
  return (
    <span className={`badge ${variant}`}>
      {CONDITION_LABELS[condition] || condition}
    </span>
  );
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const map: Record<string, string> = {
    active: 'badge-success',
    accepted: 'badge-success',
    resolved: 'badge-success',
    pending: 'badge-warning',
    countered: 'badge-info',
    under_review: 'badge-info',
    open: 'badge-warning',
    sold: 'badge-neutral',
    withdrawn: 'badge-neutral',
    dismissed: 'badge-neutral',
    rejected: 'badge-danger',
    removed: 'badge-danger',
    suspended: 'badge-warning',
    banned: 'badge-danger',
  };
  return (
    <span className={`badge ${map[status] || 'badge-neutral'}`}>
      {status.replace('_', ' ')}
    </span>
  );
};

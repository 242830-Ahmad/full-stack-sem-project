import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { wishlistApi } from '../../services/api';
import type { Product } from '../../types';
import { ProductCard } from '../../components/common/ProductCard';
import { LoadingState, EmptyState, ErrorState } from '../../components/common/StateViews';
import { useToast } from '../../context/ToastContext';

export const WishlistPage: React.FC = () => {
  const { showToast } = useToast();
  const [items, setItems] = useState<Array<{ _id: string; product: Product }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    wishlistApi
      .getAll()
      .then(setItems)
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleRemove = async (productId: string) => {
    try {
      await wishlistApi.remove(productId);
      setItems((prev) => prev.filter((item) => item.product._id !== productId));
      showToast('Removed from wishlist', 'info');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  return (
    <DashboardLayout mode="user">
      <h1 style={{ fontSize: '1.55rem', marginBottom: '0.35rem' }}>My Wishlist</h1>
      <p style={{ color: 'var(--ink-secondary)', marginBottom: '1.25rem' }}>
        Products you have saved to revisit or negotiate later.
      </p>

      {loading ? (
        <LoadingState message="Loading wishlist..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : items.length === 0 ? (
        <EmptyState
          title="Your wishlist is empty"
          description="Tap the heart icon on any product to save it here."
          action={
            <Link to="/browse" className="btn btn-primary btn-sm">
              Browse Products
            </Link>
          }
        />
      ) : (
        <div className="grid-products">
          {items.map((entry) => (
            <ProductCard
              key={entry._id}
              product={entry.product}
              isWishlisted={true}
              onToggleWishlist={handleRemove}
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { reviewsApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import type { Review } from '../../types';
import { LoadingState, EmptyState } from '../../components/common/StateViews';

export const SellerReviewsPage: React.FC = () => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    reviewsApi
      .getBySeller(user._id)
      .then((res) => setReviews(res.reviews || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <DashboardLayout mode="user">
      <h1 style={{ fontSize: '1.55rem', marginBottom: '0.35rem' }}>Seller Reviews</h1>
      <p style={{ color: 'var(--ink-secondary)', marginBottom: '1.25rem' }}>
        Ratings and feedback from buyers who completed deals with you.
      </p>

      <div className="card card-pad" style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Star size={28} fill="#d97706" color="#d97706" />
        <div>
          <div style={{ fontSize: '1.35rem', fontWeight: 700 }}>
            {user && user.ratingCount > 0 ? user.ratingAverage.toFixed(1) : 'No ratings yet'}
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
            Based on {user?.ratingCount || 0} verified buyer review
            {user?.ratingCount === 1 ? '' : 's'}
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading reviews..." />
      ) : reviews.length === 0 ? (
        <EmptyState
          title="No seller reviews yet"
          description="Buyers can leave a review once an offer on your listing is accepted."
        />
      ) : (
        <div style={{ display: 'grid', gap: '0.85rem' }}>
          {reviews.map((rev) => (
            <div key={rev._id} className="card card-pad">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                <strong>{rev.reviewer?.name}</strong>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                  <Star size={14} fill="#d97706" color="#d97706" /> {rev.rating}/5
                </span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginBottom: '0.4rem' }}>
                Product: {rev.product?.title}
              </div>
              <p style={{ margin: 0, color: 'var(--ink-secondary)' }}>{rev.comment}</p>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { offersApi, reviewsApi, resolveImageUrl } from '../../services/api';
import type { Offer } from '../../types';
import {
  LoadingState,
  EmptyState,
  ErrorState,
  StatusBadge,
} from '../../components/common/StateViews';
import { useToast } from '../../context/ToastContext';

interface OffersPageProps {
  mode: 'sent' | 'received';
}

export const OffersPage: React.FC<OffersPageProps> = ({ mode }) => {
  const { showToast } = useToast();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [counterTarget, setCounterTarget] = useState<string | null>(null);
  const [counterAmount, setCounterAmount] = useState('');

  const [reviewOffer, setReviewOffer] = useState<Offer | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    const fetcher = mode === 'sent' ? offersApi.getSent : offersApi.getReceived;
    fetcher()
      .then(setOffers)
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, [mode]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAction = async (
    offerId: string,
    action: 'accept' | 'reject' | 'withdraw' | 'counter',
    counterPrice?: number,
  ) => {
    try {
      await offersApi.respond(offerId, { action, counterPrice });
      showToast(`Offer ${action}ed`, 'success');
      setCounterTarget(null);
      setCounterAmount('');
      load();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewOffer) return;
    try {
      await reviewsApi.create({
        productId: reviewOffer.product._id,
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      showToast('Seller review submitted!', 'success');
      setReviewOffer(null);
      setReviewComment('');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  return (
    <DashboardLayout mode="user">
      <h1 style={{ fontSize: '1.55rem', marginBottom: '0.35rem' }}>
        {mode === 'sent' ? 'My Sent Offers' : 'Received Offers'}
      </h1>
      <p style={{ color: 'var(--ink-secondary)', marginBottom: '1.25rem' }}>
        {mode === 'sent'
          ? 'Track offers you made, respond to counteroffers, and review sellers after accepted deals.'
          : 'Accept, reject, or send counteroffers on your listings.'}
      </p>

      {loading ? (
        <LoadingState message="Loading offers..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : offers.length === 0 ? (
        <EmptyState
          title={mode === 'sent' ? 'No offers sent yet' : 'No offers received yet'}
          description={
            mode === 'sent'
              ? 'Browse the marketplace and make an offer on an item you like.'
              : 'When buyers make offers on your active listings, they will appear here.'
          }
        />
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {offers.map((offer) => {
            const canAct =
              (offer.status === 'pending' || offer.status === 'countered') &&
              ((mode === 'received' && offer.lastActionBy === 'buyer') ||
                (mode === 'sent' && offer.lastActionBy === 'seller'));

            return (
              <div key={offer._id} className="card card-pad">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '1rem',
                    alignItems: 'center',
                  }}
                >
                  <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center' }}>
                    <img
                      src={resolveImageUrl(offer.product?.images?.[0])}
                      alt={offer.product?.title}
                      style={{
                        width: 64,
                        height: 52,
                        objectFit: 'cover',
                        borderRadius: 6,
                      }}
                    />
                    <div>
                      <Link
                        to={`/products/${offer.product?._id}`}
                        style={{ fontWeight: 700, fontSize: '1.02rem' }}
                      >
                        {offer.product?.title || 'Product'}
                      </Link>
                      <div style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                        Asking: ${offer.product?.price?.toLocaleString()} •{' '}
                        {mode === 'sent'
                          ? `Seller: ${offer.seller?.name}`
                          : `Buyer: ${offer.buyer?.name}`}
                      </div>
                      <div style={{ fontSize: '0.92rem', marginTop: '0.2rem' }}>
                        Current Offer:{' '}
                        <strong style={{ color: 'var(--brand-primary)' }}>
                          ${(offer.counterPrice ?? offer.offeredPrice).toLocaleString()}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <StatusBadge status={offer.status} />

                    {canAct && (
                      <>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleAction(offer._id, 'accept')}
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setCounterTarget(offer._id);
                            setCounterAmount(
                              String(offer.counterPrice ?? offer.offeredPrice),
                            );
                          }}
                        >
                          Counter
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleAction(offer._id, 'reject')}
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {mode === 'sent' && offer.status === 'pending' && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => handleAction(offer._id, 'withdraw')}
                      >
                        Withdraw
                      </button>
                    )}

                    {mode === 'sent' && offer.status === 'accepted' && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setReviewOffer(offer)}
                      >
                        <Star size={14} /> Review Seller
                      </button>
                    )}
                  </div>
                </div>

                {counterTarget === offer._id && (
                  <div
                    style={{
                      marginTop: '0.9rem',
                      paddingTop: '0.9rem',
                      borderTop: '1px solid var(--border-light)',
                      display: 'flex',
                      gap: '0.5rem',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                    }}
                  >
                    <input
                      type="number"
                      className="form-input"
                      style={{ maxWidth: 180 }}
                      min={1}
                      value={counterAmount}
                      onChange={(e) => setCounterAmount(e.target.value)}
                      placeholder="Counter price ($)"
                    />
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() =>
                        handleAction(offer._id, 'counter', Number(counterAmount))
                      }
                    >
                      Send Counteroffer
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setCounterTarget(null)}
                    >
                      Cancel
                    </button>
                  </div>
                )}

                {offer.history?.length > 0 && (
                  <div
                    style={{
                      marginTop: '0.85rem',
                      paddingTop: '0.75rem',
                      borderTop: '1px solid var(--border-light)',
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '0.5rem',
                      fontSize: '0.8rem',
                      color: 'var(--ink-muted)',
                    }}
                  >
                    {offer.history.map((h, i) => (
                      <span key={i} className="badge badge-neutral">
                        {h.actor} {h.action} ${h.amount.toLocaleString()}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {reviewOffer && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.5)',
            display: 'grid',
            placeItems: 'center',
            padding: '1rem',
            zIndex: 80,
          }}
          onClick={() => setReviewOffer(null)}
        >
          <div
            className="card card-pad"
            style={{ width: '100%', maxWidth: 440 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ fontSize: '1.15rem', marginBottom: '0.75rem' }}>
              Review {reviewOffer.seller?.name}
            </h3>
            <form onSubmit={handleReviewSubmit}>
              <div className="form-group">
                <label className="form-label">Rating</label>
                <select
                  className="form-select"
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                >
                  <option value={5}>5 — Excellent</option>
                  <option value={4}>4 — Good</option>
                  <option value={3}>3 — Fair</option>
                  <option value={2}>2 — Below Average</option>
                  <option value={1}>1 — Poor</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Review</label>
                <textarea
                  className="form-textarea"
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your experience with this seller..."
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setReviewOffer(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

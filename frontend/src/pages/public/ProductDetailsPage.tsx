import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  MapPin,
  Heart,
  MessageSquare,
  HandCoins,
  Flag,
  Star,
  FileCheck2,
  Eye,
  Info,
} from 'lucide-react';
import {
  productsApi,
  wishlistApi,
  offersApi,
  messagesApi,
  reviewsApi,
  reportsApi,
  resolveImageUrl,
} from '../../services/api';
import type { Category, Product, Review, User } from '../../types';
import {
  LoadingState,
  ErrorState,
  ConditionBadge,
  StatusBadge,
} from '../../components/common/StateViews';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export const ProductDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [sellerReviews, setSellerReviews] = useState<Review[]>([]);
  const [activeImage, setActiveImage] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal states
  const [offerOpen, setOfferOpen] = useState(false);
  const [offerPrice, setOfferPrice] = useState('');
  const [offerMessage, setOfferMessage] = useState('');
  const [submittingOffer, setSubmittingOffer] = useState(false);

  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [sendingChat, setSendingChat] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('misleading_condition');
  const [reportDescription, setReportDescription] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    productsApi
      .getById(id)
      .then(async (prod: Product) => {
        if (!active) return;
        setProduct(prod);
        setOfferPrice(String(Math.max(1, Math.round(prod.price * 0.9))));
        const sellerId =
          typeof prod.seller === 'object' ? prod.seller._id : prod.seller;
        if (sellerId) {
          reviewsApi
            .getBySeller(sellerId)
            .then((res) => active && setSellerReviews(res.reviews || []))
            .catch(() => {});
        }
      })
      .catch((err) => active && setError((err as Error).message))
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!user || !id) return;
    wishlistApi
      .getAll()
      .then((items) => {
        const found = items.some((w: { product: Product }) => w.product._id === id);
        setIsWishlisted(found);
      })
      .catch(() => {});
  }, [user, id]);

  if (loading) {
    return (
      <div className="container page-section">
        <LoadingState message="Loading product details..." />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container page-section">
        <ErrorState message={error || 'Product not found'} />
      </div>
    );
  }

  const seller =
    typeof product.seller === 'object' ? (product.seller as User) : undefined;
  const category =
    typeof product.category === 'object'
      ? (product.category as Category)
      : undefined;
  const isOwner = Boolean(user && seller && user._id === seller._id);

  const requireAuth = (action: () => void) => {
    if (!user) {
      showToast('Please sign in to continue', 'info');
      navigate('/login');
      return;
    }
    action();
  };

  const handleWishlist = () =>
    requireAuth(async () => {
      try {
        if (isWishlisted) {
          await wishlistApi.remove(product._id);
          setIsWishlisted(false);
          showToast('Removed from wishlist', 'info');
        } else {
          await wishlistApi.add(product._id);
          setIsWishlisted(true);
          showToast('Added to wishlist', 'success');
        }
      } catch (err) {
        showToast((err as Error).message, 'error');
      }
    });

  const handleOfferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(offerPrice);
    if (!numeric || numeric <= 0) {
      showToast('Please enter a valid offer amount', 'error');
      return;
    }
    setSubmittingOffer(true);
    try {
      await offersApi.create({
        productId: product._id,
        offeredPrice: numeric,
        message: offerMessage.trim(),
      });
      showToast('Offer sent to seller!', 'success');
      setOfferOpen(false);
      setOfferMessage('');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmittingOffer(false);
    }
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    setSendingChat(true);
    try {
      const res = await messagesApi.send({
        productId: product._id,
        content: chatMessage.trim(),
      });
      showToast('Message sent', 'success');
      setChatOpen(false);
      navigate(`/dashboard/messages?conversation=${res.conversationId}`);
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSendingChat(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reportDescription.trim().length < 5) {
      showToast('Please describe the issue (at least 5 characters)', 'error');
      return;
    }
    setSubmittingReport(true);
    try {
      await reportsApi.create({
        targetType: 'product',
        reportedProductId: product._id,
        reason: reportReason,
        description: reportDescription.trim(),
      });
      showToast('Report submitted for moderation review', 'success');
      setReportOpen(false);
      setReportDescription('');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmittingReport(false);
    }
  };

  const images = product.images?.length ? product.images : [''];
  const passportEntries = Object.entries(product.conditionPassport || {});

  return (
    <div className="container" style={{ padding: '2rem 1.25rem 3.5rem' }}>
      <div style={{ marginBottom: '1rem', fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
        <Link to="/browse">Marketplace</Link> /{' '}
        <Link to={`/browse?category=${product.categorySlug}`}>
          {category?.name || product.categorySlug}
        </Link>{' '}
        / <span>{product.title}</span>
      </div>

      <div className="grid-2" style={{ gap: '2rem', alignItems: 'start' }}>
        {/* Image Gallery */}
        <div>
          <div
            className="card"
            style={{ overflow: 'hidden', aspectRatio: '4 / 3', background: 'var(--bg-subtle)' }}
          >
            <img
              src={resolveImageUrl(images[activeImage])}
              alt={product.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
          {images.length > 1 && (
            <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
              {images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  style={{
                    width: 72,
                    height: 56,
                    padding: 0,
                    borderRadius: 'var(--radius-sm)',
                    overflow: 'hidden',
                    border:
                      idx === activeImage
                        ? '2px solid var(--brand-primary)'
                        : '1px solid var(--border-medium)',
                    cursor: 'pointer',
                  }}
                >
                  <img
                    src={resolveImageUrl(img)}
                    alt={`Thumbnail ${idx + 1}`}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card card-pad">
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.6rem' }}>
              <ConditionBadge condition={product.condition} />
              <StatusBadge status={product.status} />
              <span className="badge badge-neutral">
                <Eye size={12} /> {product.views} views
              </span>
            </div>

            <h1 style={{ fontSize: '1.65rem', marginBottom: '0.4rem' }}>
              {product.title}
            </h1>

            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.85rem',
                fontWeight: 800,
                color: 'var(--brand-primary)',
                marginBottom: '0.6rem',
              }}
            >
              ${product.price.toLocaleString()}
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: 'var(--ink-secondary)',
                fontSize: '0.9rem',
                marginBottom: '1rem',
              }}
            >
              <MapPin size={16} /> {product.location}
            </div>

            <p style={{ color: 'var(--ink-secondary)', whiteSpace: 'pre-line' }}>
              {product.description}
            </p>

            {/* Actions */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', marginTop: '1.25rem' }}>
              {!isOwner && product.status === 'active' && (
                <>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => requireAuth(() => setOfferOpen(true))}
                  >
                    <HandCoins size={17} /> Make an Offer
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => requireAuth(() => setChatOpen(true))}
                  >
                    <MessageSquare size={17} /> Contact Seller
                  </button>
                </>
              )}
              {isOwner && (
                <Link
                  to={`/dashboard/listings/${product._id}/edit`}
                  className="btn btn-primary"
                >
                  Edit Your Listing
                </Link>
              )}
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleWishlist}
              >
                <Heart
                  size={17}
                  fill={isWishlisted ? '#dc2626' : 'none'}
                  color={isWishlisted ? '#dc2626' : 'currentColor'}
                />
                {isWishlisted ? 'Saved' : 'Add to Wishlist'}
              </button>
              {!isOwner && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => requireAuth(() => setReportOpen(true))}
                >
                  <Flag size={16} /> Report
                </button>
              )}
            </div>
          </div>

          {/* Seller Card */}
          {seller && (
            <div className="card card-pad">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                    Listed by
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                    {seller.name}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
                    {seller.location || 'Location not specified'}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      fontWeight: 700,
                    }}
                  >
                    <Star size={16} fill="#d97706" color="#d97706" />
                    {seller.ratingCount > 0
                      ? seller.ratingAverage.toFixed(1)
                      : 'New Seller'}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                    {seller.ratingCount} review{seller.ratingCount === 1 ? '' : 's'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Condition Passport */}
      <section className="card card-pad" style={{ marginTop: '2rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginBottom: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileCheck2 size={21} color="var(--brand-primary)" />
            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>
              Condition Passport — {category?.name || product.categorySlug}
            </h2>
          </div>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              fontSize: '0.8rem',
              color: 'var(--ink-muted)',
            }}
          >
            <Info size={14} /> Seller-provided details (not independently verified)
          </span>
        </div>

        {passportEntries.length === 0 ? (
          <p style={{ color: 'var(--ink-muted)', margin: 0 }}>
            No additional Condition Passport fields provided by the seller.
          </p>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '0.85rem',
            }}
          >
            {passportEntries.map(([key, val]) => {
              const fieldLabel =
                category?.passportFields?.find((f) => f.key === key)?.label ||
                key.replace(/([A-Z])/g, ' $1');
              return (
                <div
                  key={key}
                  style={{
                    padding: '0.85rem',
                    background: 'var(--bg-subtle)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--ink-muted)',
                      textTransform: 'capitalize',
                    }}
                  >
                    {fieldLabel}
                  </div>
                  <div style={{ fontWeight: 600, marginTop: '0.2rem' }}>{val}</div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Seller Reviews */}
      <section className="card card-pad" style={{ marginTop: '1.5rem' }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: '0.85rem' }}>
          Seller Reviews ({sellerReviews.length})
        </h2>
        {sellerReviews.length === 0 ? (
          <p style={{ color: 'var(--ink-muted)', margin: 0 }}>
            This seller has no reviews yet.
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '0.85rem' }}>
            {sellerReviews.map((rev) => (
              <div
                key={rev._id}
                style={{
                  padding: '0.85rem',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '0.35rem',
                  }}
                >
                  <strong>{rev.reviewer?.name || 'Buyer'}</strong>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Star size={14} fill="#d97706" color="#d97706" /> {rev.rating}/5
                  </span>
                </div>
                <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.9rem' }}>
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Make Offer Modal */}
      {offerOpen && (
        <ModalBackdrop onClose={() => setOfferOpen(false)} title="Make an Offer">
          <form onSubmit={handleOfferSubmit}>
            <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
              Asking price: <strong>${product.price.toLocaleString()}</strong>
            </p>
            <div className="form-group">
              <label className="form-label">Your Offer ($)</label>
              <input
                type="number"
                className="form-input"
                min={1}
                value={offerPrice}
                onChange={(e) => setOfferPrice(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Message (optional)</label>
              <textarea
                className="form-textarea"
                rows={3}
                value={offerMessage}
                onChange={(e) => setOfferMessage(e.target.value)}
                placeholder="Add pickup timing or questions..."
              />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setOfferOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submittingOffer}>
                {submittingOffer ? 'Sending...' : 'Send Offer'}
              </button>
            </div>
          </form>
        </ModalBackdrop>
      )}

      {/* Contact Seller Modal */}
      {chatOpen && (
        <ModalBackdrop onClose={() => setChatOpen(false)} title="Contact Seller">
          <form onSubmit={handleChatSubmit}>
            <div className="form-group">
              <label className="form-label">Message about "{product.title}"</label>
              <textarea
                className="form-textarea"
                rows={4}
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                placeholder="Hi, is this item still available?"
                required
              />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setChatOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={sendingChat}>
                {sendingChat ? 'Sending...' : 'Start Conversation'}
              </button>
            </div>
          </form>
        </ModalBackdrop>
      )}

      {/* Report Modal */}
      {reportOpen && (
        <ModalBackdrop onClose={() => setReportOpen(false)} title="Report Listing">
          <form onSubmit={handleReportSubmit}>
            <div className="form-group">
              <label className="form-label">Reason</label>
              <select
                className="form-select"
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
              >
                <option value="misleading_condition">Misleading Condition Passport</option>
                <option value="counterfeit">Suspected Counterfeit</option>
                <option value="scam">Suspected Scam</option>
                <option value="inappropriate">Inappropriate Content</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Details</label>
              <textarea
                className="form-textarea"
                rows={3}
                value={reportDescription}
                onChange={(e) => setReportDescription(e.target.value)}
                placeholder="Explain why you are reporting this listing..."
                required
              />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setReportOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-danger" disabled={submittingReport}>
                {submittingReport ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </form>
        </ModalBackdrop>
      )}
    </div>
  );
};

const ModalBackdrop: React.FC<{
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ title, onClose, children }) => (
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
    onClick={onClose}
  >
    <div
      className="card card-pad"
      style={{ width: '100%', maxWidth: 460 }}
      onClick={(e) => e.stopPropagation()}
    >
      <h3 style={{ fontSize: '1.2rem', marginBottom: '0.85rem' }}>{title}</h3>
      {children}
    </div>
  </div>
);

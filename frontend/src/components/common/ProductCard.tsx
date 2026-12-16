import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Star } from 'lucide-react';
import type { Product, User, Category } from '../../types';
import { resolveImageUrl } from '../../services/api';
import { ConditionBadge } from './StateViews';

interface ProductCardProps {
  product: Product;
  isWishlisted?: boolean;
  onToggleWishlist?: (productId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted = false,
  onToggleWishlist,
}) => {
  const seller =
    typeof product.seller === 'object' ? (product.seller as User) : undefined;
  const category =
    typeof product.category === 'object'
      ? (product.category as Category)
      : undefined;

  return (
    <article className="card product-card">
      <div className="product-card-media">
        <Link to={`/products/${product._id}`}>
          <img
            src={resolveImageUrl(product.images?.[0])}
            alt={product.title}
            loading="lazy"
          />
        </Link>
        {onToggleWishlist && (
          <button
            type="button"
            className={`wishlist-icon-btn ${isWishlisted ? 'saved' : ''}`}
            onClick={() => onToggleWishlist(product._id)}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            title={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          >
            <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>

      <div
        style={{
          padding: '0.95rem 1rem 1.05rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.45rem',
          flex: 1,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
          }}
        >
          <span
            style={{
              fontSize: '0.76rem',
              color: 'var(--ink-muted)',
              fontWeight: 500,
            }}
          >
            {category?.name || product.categorySlug}
          </span>
          <ConditionBadge condition={product.condition} />
        </div>

        <Link
          to={`/products/${product._id}`}
          style={{
            fontWeight: 600,
            fontSize: '0.98rem',
            color: 'var(--ink-primary)',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {product.title}
        </Link>

        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.15rem',
            fontWeight: 700,
            color: 'var(--brand-primary)',
          }}
        >
          ${product.price.toLocaleString()}
        </div>

        <div
          style={{
            marginTop: 'auto',
            paddingTop: '0.55rem',
            borderTop: '1px solid var(--border-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.8rem',
            color: 'var(--ink-muted)',
            gap: '0.5rem',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.25rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            <MapPin size={13} /> {product.location}
          </span>
          {seller && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
                flexShrink: 0,
              }}
            >
              <Star size={13} fill="#d97706" color="#d97706" />
              {seller.ratingCount > 0
                ? seller.ratingAverage.toFixed(1)
                : 'New'}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

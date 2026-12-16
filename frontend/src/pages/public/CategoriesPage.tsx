import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileCheck2 } from 'lucide-react';
import { categoriesApi } from '../../services/api';
import type { Category } from '../../types';
import { LoadingState, ErrorState } from '../../components/common/StateViews';

export const CategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    categoriesApi
      .getAll()
      .then(setCategories)
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>Product Categories & Condition Passports</h1>
          <p>
            Every category includes tailored Condition Passport fields so sellers
            share clear, structured details.
          </p>
        </div>
      </div>

      <div className="container" style={{ padding: '2rem 1.25rem 3rem' }}>
        {loading ? (
          <LoadingState message="Loading categories..." />
        ) : error ? (
          <ErrorState message={error} />
        ) : (
          <div className="grid-2">
            {categories.map((cat) => (
              <div key={cat._id} className="card card-pad">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '0.5rem',
                  }}
                >
                  <h2 style={{ fontSize: '1.2rem', margin: 0 }}>{cat.name}</h2>
                  <Link
                    to={`/browse?category=${cat.slug}`}
                    className="btn btn-secondary btn-sm"
                  >
                    Browse <ArrowRight size={14} />
                  </Link>
                </div>
                <p style={{ color: 'var(--ink-secondary)', fontSize: '0.9rem' }}>
                  {cat.description}
                </p>
                <div
                  style={{
                    marginTop: '0.85rem',
                    paddingTop: '0.75rem',
                    borderTop: '1px solid var(--border-light)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      color: 'var(--brand-primary)',
                      marginBottom: '0.45rem',
                    }}
                  >
                    <FileCheck2 size={15} /> Condition Passport Fields:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {cat.passportFields.map((f) => (
                      <span key={f.key} className="badge badge-neutral">
                        {f.label}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

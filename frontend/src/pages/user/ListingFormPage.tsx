import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Upload, X, FileCheck2 } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { categoriesApi, productsApi, resolveImageUrl } from '../../services/api';
import type { Category, ProductCondition } from '../../types';
import { useToast } from '../../context/ToastContext';
import { LoadingState } from '../../components/common/StateViews';

export const ListingFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [categorySlug, setCategorySlug] = useState('');
  const [condition, setCondition] = useState<ProductCondition>('good');
  const [location, setLocation] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [passport, setPassport] = useState<Record<string, string>>({});

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const cats: Category[] = await categoriesApi.getAll();
        if (!active) return;
        setCategories(cats);
        if (cats.length > 0 && !isEdit) {
          setCategorySlug(cats[0].slug);
        }

        if (id) {
          const prod = await productsApi.getById(id);
          if (!active) return;
          setTitle(prod.title);
          setDescription(prod.description);
          setPrice(String(prod.price));
          setCategorySlug(prod.categorySlug);
          setCondition(prod.condition);
          setLocation(prod.location);
          setImages(prod.images || []);
          setPassport(prod.conditionPassport || {});
        }
      } catch (err) {
        showToast((err as Error).message, 'error');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id, isEdit, showToast]);

  const activeCategory = categories.find((c) => c.slug === categorySlug);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const uploadedUrls = await productsApi.uploadImages(files);
      setImages((prev) => [...prev, ...uploadedUrls].slice(0, 6));
      showToast('Images uploaded', 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleAddImageUrl = () => {
    const url = imageUrlInput.trim();
    if (!url) return;
    setImages((prev) => [...prev, url].slice(0, 6));
    setImageUrlInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      showToast('Title must be at least 3 characters', 'error');
      return;
    }
    if (description.trim().length < 10) {
      showToast('Description must be at least 10 characters', 'error');
      return;
    }
    const numericPrice = Number(price);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      showToast('Please enter a valid price', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        price: numericPrice,
        categorySlug,
        condition,
        location: location.trim(),
        images,
        conditionPassport: passport,
      };
      if (isEdit && id) {
        await productsApi.update(id, payload);
        showToast('Listing updated successfully', 'success');
      } else {
        const res = await productsApi.create(payload);
        showToast(res.message || 'Listing created!', 'success');
      }
      navigate('/dashboard/listings');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout mode="user">
      <h1 style={{ fontSize: '1.55rem', marginBottom: '0.35rem' }}>
        {isEdit ? 'Edit Listing' : 'Create New Listing'}
      </h1>
      <p style={{ color: 'var(--ink-secondary)', marginBottom: '1.25rem' }}>
        Complete the product details and category-specific Condition Passport.
      </p>

      {loading ? (
        <LoadingState message="Loading form..." />
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1.25rem', maxWidth: 780 }}>
          <div className="card card-pad">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Basic Details</h2>

            <div className="form-group">
              <label className="form-label">Product Title *</label>
              <input
                type="text"
                className="form-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. MacBook Air M1 2020 - 8GB / 256GB"
                required
              />
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select
                  className="form-select"
                  value={categorySlug}
                  onChange={(e) => {
                    setCategorySlug(e.target.value);
                    if (!isEdit) setPassport({});
                  }}
                >
                  {categories.map((c) => (
                    <option key={c._id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Overall Condition *</label>
                <select
                  className="form-select"
                  value={condition}
                  onChange={(e) => setCondition(e.target.value as ProductCondition)}
                >
                  <option value="like_new">Like New</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                  <option value="needs_repair">Needs Repair</option>
                </select>
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Price ($) *</label>
                <input
                  type="number"
                  className="form-input"
                  min={0}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="450"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Location *</label>
                <input
                  type="text"
                  className="form-input"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Islamabad"
                  required
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Description *</label>
              <textarea
                className="form-textarea"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe usage history, reason for selling, and what is included..."
                required
              />
            </div>
          </div>

          {/* Condition Passport */}
          {activeCategory && (
            <div className="card card-pad">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                <FileCheck2 size={20} color="var(--brand-primary)" />
                <h2 style={{ fontSize: '1.15rem', margin: 0 }}>
                  Condition Passport — {activeCategory.name}
                </h2>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginBottom: '1rem' }}>
                Seller-declared condition details help buyers trust your listing.
              </p>

              <div className="grid-2">
                {activeCategory.passportFields.map((field) => (
                  <div key={field.key} className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">
                      {field.label} {field.required ? '*' : ''}
                    </label>
                    {field.type === 'select' && field.options ? (
                      <select
                        className="form-select"
                        value={passport[field.key] || ''}
                        required={field.required}
                        onChange={(e) =>
                          setPassport((prev) => ({
                            ...prev,
                            [field.key]: e.target.value,
                          }))
                        }
                      >
                        <option value="">Select...</option>
                        {field.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={field.type === 'number' ? 'number' : 'text'}
                        className="form-input"
                        value={passport[field.key] || ''}
                        required={field.required}
                        placeholder={field.placeholder || ''}
                        onChange={(e) =>
                          setPassport((prev) => ({
                            ...prev,
                            [field.key]: e.target.value,
                          }))
                        }
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Images */}
          <div className="card card-pad">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.85rem' }}>Product Images</h2>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={15} />
                {uploading ? 'Uploading...' : 'Upload Images (JPG/PNG/WebP)'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  hidden
                  onChange={handleFileUpload}
                  disabled={uploading}
                />
              </label>

              <div style={{ display: 'flex', gap: '0.4rem', flex: 1, minWidth: 240 }}>
                <input
                  type="url"
                  className="form-input"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  placeholder="Or paste an image URL..."
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleAddImageUrl}
                >
                  Add URL
                </button>
              </div>
            </div>

            {images.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                {images.map((img, idx) => (
                  <div
                    key={`${img}-${idx}`}
                    style={{
                      position: 'relative',
                      width: 96,
                      height: 76,
                      borderRadius: 'var(--radius-sm)',
                      overflow: 'hidden',
                      border: '1px solid var(--border-medium)',
                    }}
                  >
                    <img
                      src={resolveImageUrl(img)}
                      alt={`Upload ${idx + 1}`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setImages((prev) => prev.filter((_, i) => i !== idx))
                      }
                      style={{
                        position: 'absolute',
                        top: 4,
                        right: 4,
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        background: 'rgba(0,0,0,0.65)',
                        color: '#fff',
                        border: 'none',
                        display: 'grid',
                        placeItems: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              {submitting
                ? 'Saving...'
                : isEdit
                  ? 'Save Changes'
                  : 'Submit Listing'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
};

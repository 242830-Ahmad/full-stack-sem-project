import React, { useState } from 'react';
import { Mail, MapPin, Clock } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { contactApi } from '../../services/api';

export const ContactPage: React.FC = () => {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || message.trim().length < 10) {
      showToast('Please fill out all fields (message at least 10 characters).', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await contactApi.submit({
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
      });
      showToast('Thank you! Your inquiry has been saved for our team.', 'success');
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>Contact & Support</h1>
          <p>Questions about a listing, moderation, or your account? Reach out.</p>
        </div>
      </div>

      <div className="container" style={{ padding: '2.5rem 1.25rem' }}>
        <div className="grid-2">
          <div className="card card-pad">
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Send a Message</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Message</label>
                <textarea
                  className="form-textarea"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Sending...' : 'Send Inquiry'}
              </button>
            </form>
          </div>

          <div className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h2 style={{ fontSize: '1.25rem' }}>Marketplace Support</h2>
            <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
              <Mail size={18} color="var(--brand-primary)" />
              <span>support@relovo.marketplace</span>
            </div>
            <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
              <MapPin size={18} color="var(--brand-primary)" />
              <span>University Innovation Hub, Campus Marketplace</span>
            </div>
            <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
              <Clock size={18} color="var(--brand-primary)" />
              <span>Moderation team reviews reports daily</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

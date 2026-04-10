import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../lib/api.js';
import MinimalTemplate from '../templates/MinimalTemplate.jsx';
import CyberpunkTemplate from '../templates/CyberpunkTemplate.jsx';
import EmeraldTemplate from '../templates/EmeraldTemplate.jsx';
import StudioTemplate from '../templates/StudioTemplate.jsx';
import MonoTemplate from '../templates/MonoTemplate.jsx';

const templateMap = {
  minimal: MinimalTemplate,
  cyberpunk: CyberpunkTemplate,
  emerald: EmeraldTemplate,
  studio: StudioTemplate,
  mono: MonoTemplate,
};

function useDocumentMeta({ title, description }) {
  useEffect(() => {
    if (title) {
      document.title = title;
    }
    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'description';
        document.head.appendChild(meta);
      }
      meta.content = description;
    }
  }, [title, description]);
}

function PortfolioSkeleton() {
  return (
    <div className="layout-two-column">
      <div className="card-surface">
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
          <div className="skeleton skeleton-avatar" />
          <div style={{ flex: 1 }}>
            <div className="skeleton skeleton-heading" />
            <div className="skeleton skeleton-line short" />
            <div className="skeleton skeleton-line medium" />
          </div>
        </div>
        <div className="skeleton skeleton-card" />
        <div style={{ height: '0.75rem' }} />
        <div className="skeleton skeleton-card" style={{ height: '80px' }} />
      </div>
      <div className="card-surface soft">
        <div className="skeleton skeleton-heading" />
        <div className="skeleton skeleton-line" />
        <div style={{ height: '0.75rem' }} />
        <div className="skeleton skeleton-card" style={{ height: '150px' }} />
      </div>
    </div>
  );
}

function PublicPortfolioPage() {
  const { username } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [contactState, setContactState] = useState({
    submitting: false,
    success: '',
    error: '',
  });

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get(`/portfolio/public/${username}`);
        setData(res.data);
      } catch {
        setError('Portfolio not found.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [username]);

  useDocumentMeta({
    title: data?.name
      ? `${data.name} · CodeFolio`
      : `${username} · CodeFolio`,
    description:
      data?.bio ||
      `Developer portfolio for ${username} on CodeFolio – projects, skills, and contact.`,
  });

  const Template =
    templateMap[data?.templateId] || templateMap.minimal;

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* fallback: do nothing */
    }
  };

  const handleContact = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: formData.get('name'),
      email: formData.get('email'),
      message: formData.get('message'),
    };

    setContactState({ submitting: true, success: '', error: '' });

    try {
      await api.post(`/contact/${username}`, payload);
      setContactState({
        submitting: false,
        success: 'Message sent! 🎉',
        error: '',
      });
      form.reset();
    } catch (err) {
      setContactState({
        submitting: false,
        success: '',
        error:
          err.response?.data?.message ||
          'Unable to send message. Please try again later.',
      });
    }
  };

  if (loading) {
    return <PortfolioSkeleton />;
  }

  if (error) {
    return (
      <div className="card-surface auth-card" style={{ textAlign: 'center' }}>
        <h1 className="section-title">🔍 Not found</h1>
        <p className="section-subtitle">{error}</p>
        <p className="muted">
          This portfolio doesn't exist yet. Want to claim this username?
        </p>
      </div>
    );
  }

  return (
    <div className="layout-two-column">
      <div className="card-surface">
        <div className="public-portfolio-header">
          <div />
          <button type="button" className="share-btn" onClick={handleShare}>
            {copied ? '✓ Copied!' : '🔗 Share'}
          </button>
        </div>
        <Template data={data} />
      </div>
      <div className="card-surface soft">
        <h2 className="section-title">📬 Get in touch</h2>
        <p className="section-subtitle">
          Send a message directly to this developer without exposing their email.
        </p>
        <form className="form-vertical" onSubmit={handleContact}>
          <input
            type="text"
            name="name"
            placeholder="Your name"
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Your email"
            required
          />
          <textarea
            name="message"
            rows={4}
            placeholder="What would you like to say?"
            required
          />
          {contactState.error && (
            <p className="field-error">{contactState.error}</p>
          )}
          {contactState.success && (
            <p className="field-success">{contactState.success}</p>
          )}
          <button
            type="submit"
            className="primary-btn"
            disabled={contactState.submitting}
            style={{ width: '100%' }}
          >
            {contactState.submitting ? 'Sending…' : 'Send message →'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default PublicPortfolioPage;

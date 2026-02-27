import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../lib/api.js';
import MinimalTemplate from '../templates/MinimalTemplate.jsx';
import CyberpunkTemplate from '../templates/CyberpunkTemplate.jsx';

const templateMap = {
  minimal: MinimalTemplate,
  cyberpunk: CyberpunkTemplate,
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

function PublicPortfolioPage() {
  const { username } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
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
      } catch (_err) {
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
        success: 'Message sent!',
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
    return (
      <div className="card-surface">
        <p className="section-subtitle">Loading portfolio…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card-surface">
        <h1 className="section-title">Not found</h1>
        <p className="section-subtitle">{error}</p>
      </div>
    );
  }

  return (
    <div className="layout-two-column">
      <div className="card-surface">
        <Template data={data} />
      </div>
      <div className="card-surface soft">
        <h2 className="section-title">Contact</h2>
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
          >
            {contactState.submitting ? 'Sending…' : 'Send message'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default PublicPortfolioPage;


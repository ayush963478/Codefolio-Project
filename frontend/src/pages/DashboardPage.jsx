import { useEffect, useState, useCallback } from 'react';
import { useForm, useFieldArray, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api.js';
import FieldGroup from '../components/FieldGroup.jsx';
import PortfolioPreview from '../components/PortfolioPreview.jsx';
import FeedbackSupportPanel from '../components/FeedbackSupportPanel.jsx';

const defaultValues = {
  name: '',
  bio: '',
  avatarUrl: '',
  resumeUrl: '',
  socialLinks: {
    github: '',
    linkedin: '',
    twitter: '',
    website: '',
  },
  projects: [],
  skills: [
    { category: 'Frontend', skills: [] },
    { category: 'Backend', skills: [] },
    { category: 'DevOps', skills: [] },
  ],
  templateId: 'minimal',
  isPro: false,
  customDomain: '',
};

const templateOptions = [
  { id: 'minimal', name: 'Minimal', tagline: 'Clean and balanced', icon: '◻️' },
  { id: 'cyberpunk', name: 'Cyberpunk', tagline: 'Bold and neon', icon: '🌆' },
  { id: 'emerald', name: 'Emerald', tagline: 'Builder-inspired green', icon: '💎' },
  { id: 'studio', name: 'Studio', tagline: 'Modern product style', icon: '🎨' },
  { id: 'mono', name: 'Mono', tagline: 'Editorial black-white', icon: '📝' },
];

function Toast({ message, onDone }) {
  const [exiting, setExiting] = useState(false);
  useEffect(() => {
    const t1 = setTimeout(() => setExiting(true), 2400);
    const t2 = setTimeout(onDone, 2800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [onDone]);
  return (
    <div className="toast-container">
      <div className={`toast${exiting ? ' toast-exit' : ''}`}>
        <span className="toast-icon">✓</span>
        {message}
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="layout-two-column">
      <div className="card-surface">
        <div className="skeleton skeleton-heading" />
        <div className="skeleton skeleton-line medium" />
        <div className="skeleton skeleton-line short" />
        <div style={{ height: '1rem' }} />
        <div className="skeleton skeleton-card" />
        <div style={{ height: '0.75rem' }} />
        <div className="skeleton skeleton-card" />
      </div>
      <div className="card-surface soft">
        <div className="skeleton skeleton-heading" />
        <div className="skeleton skeleton-line" />
        <div style={{ height: '0.75rem' }} />
        <div className="skeleton skeleton-card" style={{ height: '200px' }} />
      </div>
    </div>
  );
}

function DashboardPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState(
    window.localStorage.getItem('codefolio_username') || '',
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const form = useForm({ defaultValues });
  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = form;

  const projectsArray = useFieldArray({ control, name: 'projects' });
  const skillsArray = useFieldArray({ control, name: 'skills' });

  const watched = useWatch({ control });

  useEffect(() => {
    const token = window.localStorage.getItem('codefolio_token');
    if (!token) {
      navigate('/login');
      return;
    }

    async function load() {
      try {
        const res = await api.get('/portfolio/me');
        const user = res.data;
        setUsername(user.username);
        window.localStorage.setItem('codefolio_username', user.username);

        reset({
          ...defaultValues,
          ...user,
        });
      } catch {
        // If token invalid, redirect to login
        navigate('/login');
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [navigate, reset]);

  const onSubmit = async (values) => {
    setSaving(true);
    try {
      await api.put('/portfolio/me', values);
      setToast('Changes saved successfully!');
    } finally {
      setSaving(false);
    }
  };

  const handleTemplateChange = (templateId) => {
    setValue('templateId', templateId);
  };

  // Simple Pro toggle: in a real app this would be gated by billing.
  const togglePro = () => {
    setValue('isPro', !watched.isPro);
  };

  const clearToast = useCallback(() => setToast(null), []);

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <>
      {toast && <Toast message={toast} onDone={clearToast} />}
      <div className="layout-two-column">
        <div className="card-surface">
          <div className="form-header">
            <div>
              <h1 className="section-title">Builder dashboard</h1>
              <p className="section-subtitle">
                Fill in your profile, projects, and skills. Changes appear in the
                preview instantly.
              </p>
            </div>
            <div className="template-gallery">
              {templateOptions.map((template) => (
                <button
                  key={template.id}
                  type="button"
                  className={`template-option ${
                    watched.templateId === template.id ? 'active' : ''
                  }`}
                  onClick={() => handleTemplateChange(template.id)}
                >
                  <span className="template-option-title">{template.icon} {template.name}</span>
                  <span className="template-option-tagline">{template.tagline}</span>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="form-vertical">
            <FieldGroup label="Profile" description="Basic info at the top of your page.">
              <div className="input-row">
                <div>
                  <input
                    type="text"
                    placeholder="Name"
                    {...register('name', { required: 'Required' })}
                  />
                  {errors.name && (
                    <p className="field-error">{errors.name.message}</p>
                  )}
                </div>
                <div>
                  <input
                    type="url"
                    placeholder="Avatar URL (optional)"
                    {...register('avatarUrl')}
                  />
                </div>
              </div>
              <textarea
                rows={3}
                placeholder="Short bio – 2–3 sentences about what you do."
                {...register('bio')}
              />
              <input
                type="url"
                placeholder="Resume URL (PDF, Notion, etc.)"
                {...register('resumeUrl')}
              />
            </FieldGroup>

            <hr className="section-divider" />

            <FieldGroup
              label="Social links"
              description="Paste full URLs for each profile you want to show."
            >
              <div className="input-row">
                <input
                  type="url"
                  placeholder="GitHub"
                  {...register('socialLinks.github')}
                />
                <input
                  type="url"
                  placeholder="LinkedIn"
                  {...register('socialLinks.linkedin')}
                />
              </div>
              <div className="input-row">
                <input
                  type="url"
                  placeholder="Twitter / X"
                  {...register('socialLinks.twitter')}
                />
                <input
                  type="url"
                  placeholder="Personal website"
                  {...register('socialLinks.website')}
                />
              </div>
            </FieldGroup>

            <hr className="section-divider" />

            <FieldGroup
              label="Projects"
              description="Highlight 2–6 projects that best represent your work."
            >
              {projectsArray.fields.map((field, index) => (
                <div key={field.id} className="project-editor">
                  <div className="project-editor-header">
                    <span>Project {index + 1}</span>
                    <button
                      type="button"
                      className="ghost-btn"
                      onClick={() => projectsArray.remove(index)}
                    >
                      ✕ Remove
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="Title"
                    {...register(`projects.${index}.title`)}
                  />
                  <textarea
                    rows={2}
                    placeholder="Description"
                    {...register(`projects.${index}.description`)}
                  />
                  <input
                    type="text"
                    placeholder="Tech stack (comma separated: React, Node, MongoDB)"
                    onChange={(e) => {
                      const value = e.target.value;
                      const parts = value
                        .split(',')
                        .map((p) => p.trim())
                        .filter(Boolean);
                      form.setValue(`projects.${index}.techStack`, parts);
                    }}
                  />
                  <div className="input-row">
                    <input
                      type="url"
                      placeholder="Repo link"
                      {...register(`projects.${index}.repoLink`)}
                    />
                    <input
                      type="url"
                      placeholder="Live link"
                      {...register(`projects.${index}.liveLink`)}
                    />
                  </div>
                </div>
              ))}
              <button
                type="button"
                className="secondary-btn"
                onClick={() =>
                  projectsArray.append({
                    title: '',
                    description: '',
                    techStack: [],
                    repoLink: '',
                    liveLink: '',
                  })
                }
              >
                + Add project
              </button>
            </FieldGroup>

            <hr className="section-divider" />

            <FieldGroup
              label="Skills"
              description="Tag your skills by category: Frontend, Backend, DevOps."
            >
              {skillsArray.fields.map((field, index) => (
                <div key={field.id} className="skills-editor-row">
                  <input
                    type="text"
                    placeholder="Category"
                    {...register(`skills.${index}.category`)}
                  />
                  <input
                    type="text"
                    placeholder="Skills (comma separated: React, TypeScript, Docker)"
                    onChange={(e) => {
                      const value = e.target.value;
                      const parts = value
                        .split(',')
                        .map((p) => p.trim())
                        .filter(Boolean);
                      form.setValue(`skills.${index}.skills`, parts);
                    }}
                  />
                </div>
              ))}
            </FieldGroup>

            <hr className="section-divider" />

            <FieldGroup
              label="Pro & custom domain"
              description="Mark your profile as Pro and optionally attach a custom domain."
            >
              <div className="input-row">
                <button
                  type="button"
                  className={`secondary-btn ${watched.isPro ? 'active' : ''}`}
                  style={watched.isPro ? { borderColor: 'var(--accent-orange)', color: '#fdba74' } : {}}
                  onClick={togglePro}
                >
                  {watched.isPro ? '✦ Pro enabled' : 'Enable Pro badge'}
                </button>
                <input
                  type="text"
                  placeholder="Custom domain (e.g. john.dev)"
                  {...register('customDomain')}
                />
              </div>
              <p className="muted">
                In a production deployment, you would map this via DNS CNAME to your
                hosting provider and route based on the Host header.
              </p>
            </FieldGroup>

            <div className="form-footer">
              <div>
                <p className="muted" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
                  🔗 codefolio.com/<strong>{username}</strong>
                </p>
              </div>
              <button
                className="primary-btn"
                type="submit"
                disabled={saving}
              >
                {saving ? 'Saving…' : '💾 Save changes'}
              </button>
            </div>
          </form>
          <FeedbackSupportPanel context={{ ...watched, username }} />
        </div>

        <div className="dashboard-right-column">
          <PortfolioPreview data={{ ...watched, username }} />
        </div>
      </div>
    </>
  );
}

export default DashboardPage;

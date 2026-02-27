import { useEffect, useState } from 'react';
import { useForm, useFieldArray, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api.js';
import FieldGroup from '../components/FieldGroup.jsx';
import PortfolioPreview from '../components/PortfolioPreview.jsx';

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

function DashboardPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState(
    window.localStorage.getItem('codefolio_username') || '',
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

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
      } catch (err) {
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

  if (loading) {
    return (
      <div className="card-surface">
        <p className="section-subtitle">Loading your dashboard…</p>
      </div>
    );
  }

  return (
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
          <div className="template-toggle">
            <button
              type="button"
              className={watched.templateId === 'minimal' ? 'active' : ''}
              onClick={() => handleTemplateChange('minimal')}
            >
              Minimal
            </button>
            <button
              type="button"
              className={watched.templateId === 'cyberpunk' ? 'active' : ''}
              onClick={() => handleTemplateChange('cyberpunk')}
            >
              Cyberpunk
            </button>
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
                    Remove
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
              Add project
            </button>
          </FieldGroup>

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

          <FieldGroup
            label="Pro & custom domain"
            description="Mark your profile as Pro and optionally attach a custom domain."
          >
            <div className="input-row">
              <button
                type="button"
                className={`secondary-btn ${watched.isPro ? 'active' : ''}`}
                onClick={togglePro}
              >
                {watched.isPro ? 'Pro enabled' : 'Enable Pro badge'}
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
              <p className="muted">
                Public URL: <strong>codefolio.com/{username}</strong>
              </p>
            </div>
            <button
              className="primary-btn"
              type="submit"
              disabled={saving}
            >
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>

      <PortfolioPreview data={{ ...watched, username }} />
    </div>
  );
}

export default DashboardPage;


import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import api from '../lib/api.js';
import FieldGroup from '../components/FieldGroup.jsx';

function RegisterPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    watch,
  } = useForm();
  const navigate = useNavigate();

  const watchedUsername = watch('username', '');

  const onSubmit = async (values) => {
    try {
      const res = await api.post('/auth/register', {
        username: values.username.toLowerCase(),
        email: values.email,
        password: values.password,
        name: values.name,
      });
      window.localStorage.setItem('codefolio_token', res.data.token);
      window.localStorage.setItem('codefolio_username', res.data.user.username);
      navigate('/dashboard');
    } catch (err) {
      const serverMsg = err.response?.data?.message;
      const fallback =
        err.code === 'ERR_NETWORK' || err.message === 'Network Error'
          ? 'Cannot reach the API. Is the backend running on port 5000?'
          : 'Unable to register. Try a different username/email.';
      setError('root', {
        type: 'server',
        message: serverMsg || fallback,
      });
    }
  };

  return (
    <div className="card-surface auth-card">
      <div className="auth-brand">
        <span className="brand-mark">⌘</span>
        <span className="brand-text">
          Code<span>Folio</span>
        </span>
      </div>

      <h1 className="section-title">Create your CodeFolio</h1>
      <p className="section-subtitle">
        Pick a username — it becomes your vanity URL.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="form-vertical">
        <FieldGroup label="Name" error={errors.name?.message}>
          <input
            type="text"
            placeholder="Jane Doe"
            {...register('name', { required: 'Required' })}
          />
        </FieldGroup>

        <FieldGroup
          label="Username"
          description="Lowercase letters and numbers only."
          error={errors.username?.message}
        >
          <input
            type="text"
            placeholder="janedoe"
            {...register('username', {
              required: 'Required',
              pattern: {
                value: /^[a-z0-9_-]+$/,
                message: 'Only lowercase letters, numbers, - and _',
              },
            })}
          />
          {watchedUsername && (
            <div className="username-live-preview">
              <span className="domain">codefolio.com/</span>
              <span className="slug">{watchedUsername.toLowerCase()}</span>
            </div>
          )}
        </FieldGroup>

        <FieldGroup label="Email" error={errors.email?.message}>
          <input
            type="email"
            autoComplete="email"
            placeholder="you@email.com"
            {...register('email', { required: 'Required' })}
          />
        </FieldGroup>

        <FieldGroup label="Password" error={errors.password?.message}>
          <input
            type="password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            {...register('password', { required: 'Required', minLength: { value: 6, message: 'At least 6 characters' } })}
          />
        </FieldGroup>

        {errors.root && (
          <p className="field-error">{errors.root.message}</p>
        )}

        <button className="primary-btn" type="submit" disabled={isSubmitting} style={{ width: '100%', marginTop: '0.5rem' }}>
          {isSubmitting ? (
            <>
              <span className="typing-indicator" style={{ padding: 0 }}>
                <span /><span /><span />
              </span>
              Creating…
            </>
          ) : (
            'Create account →'
          )}
        </button>
      </form>

      <p className="muted" style={{ marginTop: '1.25rem', textAlign: 'center' }}>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </div>
  );
}

export default RegisterPage;

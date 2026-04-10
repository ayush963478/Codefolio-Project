import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import api from '../lib/api.js';
import FieldGroup from '../components/FieldGroup.jsx';

function LoginPage() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm();
  const navigate = useNavigate();

  const onSubmit = async (values) => {
    try {
      const res = await api.post('/auth/login', {
        emailOrUsername: values.emailOrUsername,
        password: values.password,
      });
      window.localStorage.setItem('codefolio_token', res.data.token);
      window.localStorage.setItem('codefolio_username', res.data.user.username);
      navigate('/dashboard');
    } catch (err) {
      setError('root', {
        type: 'server',
        message:
          err.response?.data?.message || 'Unable to log in. Check credentials.',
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

      <h1 className="section-title">Welcome back</h1>
      <p className="section-subtitle">
        Log into your builder dashboard to tweak your portfolio.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="form-vertical">
        <FieldGroup
          label="Email or username"
          error={errors.emailOrUsername?.message}
        >
          <input
            type="text"
            autoComplete="username"
            placeholder="you@email.com or username"
            {...register('emailOrUsername', { required: 'Required' })}
          />
        </FieldGroup>

        <FieldGroup label="Password" error={errors.password?.message}>
          <input
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            {...register('password', { required: 'Required' })}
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
              Logging in…
            </>
          ) : (
            'Log in →'
          )}
        </button>
      </form>

      <p className="muted" style={{ marginTop: '1.25rem', textAlign: 'center' }}>
        New here? <Link to="/register">Create a free CodeFolio</Link>
      </p>
    </div>
  );
}

export default LoginPage;

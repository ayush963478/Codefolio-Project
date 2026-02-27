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
  } = useForm();
  const navigate = useNavigate();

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
      setError('root', {
        type: 'server',
        message:
          err.response?.data?.message ||
          'Unable to register. Try a different username/email.',
      });
    }
  };

  return (
    <div className="card-surface auth-card">
      <h1 className="section-title">Create your CodeFolio</h1>
      <p className="section-subtitle">
        Pick a username – it becomes your vanity URL at codefolio.com/username.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="form-vertical">
        <FieldGroup label="Name" error={errors.name?.message}>
          <input
            type="text"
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
            {...register('username', {
              required: 'Required',
              pattern: {
                value: /^[a-z0-9_-]+$/,
                message: 'Only lowercase letters, numbers, - and _',
              },
            })}
          />
        </FieldGroup>

        <FieldGroup label="Email" error={errors.email?.message}>
          <input
            type="email"
            autoComplete="email"
            {...register('email', { required: 'Required' })}
          />
        </FieldGroup>

        <FieldGroup label="Password" error={errors.password?.message}>
          <input
            type="password"
            autoComplete="new-password"
            {...register('password', { required: 'Required', minLength: 6 })}
          />
        </FieldGroup>

        {errors.root && (
          <p className="field-error">{errors.root.message}</p>
        )}

        <button className="primary-btn" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating…' : 'Create account'}
        </button>
      </form>

      <p className="muted" style={{ marginTop: '1rem' }}>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </div>
  );
}

export default RegisterPage;


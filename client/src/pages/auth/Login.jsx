import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import FormField from '../../components/FormField';
import PasswordField from '../../components/PasswordField';
import AuthLayout from '../../components/AuthLayout';
import Button from '../../components/Button';
import { emailOk } from '../../utils/validators';

const validate = (f) => {
  const e = {};
  if (!emailOk(f.email)) e.email = 'Please enter a valid email';
  if (f.password.length < 6) e.password = 'Password must be at least 6 characters';
  return e;
};

const demos = [
  { label: 'Customer', email: 'customer@mohalla.pk' },
  { label: 'Provider', email: 'provider@mohalla.pk' },
  { label: 'Admin', email: 'admin@mohalla.pk' },
];

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [connectionError, setConnectionError] = useState(false);
  const [loginAttempt, setLoginAttempt] = useState(0);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const fillDemo = (email) => { setForm({ email, password: '123456' }); setErrors({}); };

  const attemptLogin = async () => {
    const controller = new AbortController();
    const requestTimeout = setTimeout(() => controller.abort(), 30000);
    setLoginAttempt((attempt) => attempt + 1);
    setConnectionError(false);
    setLoading(true);
    try {
      const user = await login(form.email, form.password, { signal: controller.signal });
      toast.success(`Welcome ${user.name}`);
      const home = { admin: '/admin', provider: '/provider/dashboard', customer: '/dashboard' };
      // After login, send each role to its dashboard instead of a stale saved route.
      navigate(home[user.role] || '/', { replace: true });
    } catch (err) {
      const message = err.response?.data?.message || '';
      const networkFailure = !err.response || err.code === 'ECONNABORTED'
        || /ENOTFOUND|ECONN|ETIMEDOUT|getaddrinfo|network error/i.test(message);
      if (networkFailure) setConnectionError(true);
      else toast.error(message || 'Login failed');
    } finally {
      clearTimeout(requestTimeout);
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    await attemptLogin();
  };

  return (
    <AuthLayout title='Welcome back' subtitle='Login to book trusted providers near you.'>
      <p className='auth-demo-label'>Try a demo account</p>
      <div className='demo-chips'>
        {demos.map((d) => (
          <button key={d.email} type='button' onClick={() => fillDemo(d.email)}
            className={`demo-chip ${form.email === d.email ? 'active' : ''}`}>{d.label}</button>
        ))}
      </div>
      <form onSubmit={handleSubmit} noValidate className='auth-form'>
        <FormField label='Email' name='email' type='email' value={form.email} onChange={handleChange} error={errors.email} />
        <PasswordField label='Password' name='password' value={form.password} onChange={handleChange} error={errors.password} />
        <Button resetKey={loginAttempt} type='submit' loading={loading} loadingMode='connection' className='w-full'>Login</Button>
        {connectionError && (
          <div className='login-connection-error' role='alert'>
            <span>Check your internet connection and try again.</span>
            <button type='button' className='link' onClick={attemptLogin}>Try again</button>
          </div>
        )}
        <div className='auth-links auth-links-split'>
          <Link to='/reset-password' className='link'>Forgot password?</Link>
          <span>New here? <Link to='/register' className='link'>Create an account</Link></span>
        </div>
      </form>
    </AuthLayout>
  );
};

export default Login;

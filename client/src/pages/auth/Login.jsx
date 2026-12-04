import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import FormField from '../../components/FormField';
import Button from '../../components/Button';
import { emailOk } from '../../utils/validators';

const validate = (f) => {
  const e = {};
  if (!emailOk(f.email)) e.email = 'Please enter a valid email';
  if (f.password.length < 6) e.password = 'Password must be at least 6 characters';
  return e;
};

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();                          // page reload na ho
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;       // errors dikhao, API call mat karo
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome ${user.name}`);
      const home = { admin: '/admin', provider: '/provider/dashboard', customer: '/dashboard' };
      // protected page se aaya tha to wapas wahin, warna role ka home
      navigate(location.state?.from?.pathname || home[user.role], { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className='max-w-sm mx-auto mt-10 card bg-base-100 shadow p-6 space-y-3'>
      <h1 className='text-2xl font-bold'>Login</h1>
      <FormField label='Email' name='email' type='email' value={form.email} onChange={handleChange} error={errors.email} />
      <FormField label='Password' name='password' type='password' value={form.password} onChange={handleChange} error={errors.password} />
      <Button type='submit' loading={loading} className='w-full'>Login</Button>
      <Link to='/reset-password' className='link text-sm'>Forgot password?</Link>
      <p className='text-sm'>New here? <Link to='/register' className='link'>Create an account</Link></p>
      <p className='text-xs text-gray-600'>Demo: customer@mohalla.pk, provider@mohalla.pk, admin@mohalla.pk (password 123456)</p>
    </form>
  );
};

export default Login;
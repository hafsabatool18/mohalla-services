import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import FormField from '../../components/FormField';
import PasswordField from '../../components/PasswordField';
import PasswordStrength from '../../components/PasswordStrength';
import AuthLayout from '../../components/AuthLayout';
import Button from '../../components/Button';
import { emailOk, phoneOk } from '../../utils/validators';
import apiErrorMessage from '../../utils/apiErrorMessage';

const validate = (f) => {
  const e = {};
  if (!f.name.trim()) e.name = 'Name is required';
  if (!emailOk(f.email)) e.email = 'Please enter a valid email';
  if (!phoneOk(f.phone)) e.phone = 'Phone must be like 03001234567';
  if (f.password.length < 6) e.password = 'Password must be at least 6 characters';
  if (f.confirm !== f.password) e.confirm = 'Passwords do not match';
  return e;
};

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    setLoading(true);
    try {
      const { name, email, phone, password } = form;
      await register({ name, email, phone, password });
      toast.success('Account created');
      navigate('/dashboard');
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title='Create your account' subtitle='Join your mohalla in under a minute.' audience='customer'>
      <div className='role-switch'>
        <span className='role-card active' aria-current='page'>
          <span className='role-icon' aria-hidden='true'>&#128269;</span>
          <strong>I need a service</strong>
          <small>Book trusted providers</small>
        </span>
        <Link to='/provider/register' state={{ fromRegistration: true }} className='role-card'>
          <span className='role-icon' aria-hidden='true'>&#128295;</span>
          <strong>I offer services</strong>
          <small>Get new customers</small>
        </Link>
      </div>
      <form onSubmit={handleSubmit} noValidate className='auth-form'>
        <div className='auth-row'>
          <FormField label='Full name' name='name' value={form.name} onChange={handleChange} error={errors.name} />
          <FormField label='Phone' name='phone' value={form.phone} onChange={handleChange} error={errors.phone} placeholder='03001234567' />
        </div>
        <FormField label='Email' name='email' type='email' value={form.email} onChange={handleChange} error={errors.email} />
        <PasswordField label='Password' name='password' value={form.password} onChange={handleChange} error={errors.password} />
        <PasswordStrength value={form.password} />
        <PasswordField label='Confirm password' name='confirm' value={form.confirm} onChange={handleChange} error={errors.confirm} />
        <Button type='submit' loading={loading} className='w-full'>Create account</Button>
        <p className='auth-links'>Already have an account? <Link to='/login' className='link'>Login</Link></p>
      </form>
    </AuthLayout>
  );
};

export default Register;

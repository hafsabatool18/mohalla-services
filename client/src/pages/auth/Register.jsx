import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import FormField from '../../components/FormField';
import Button from '../../components/Button';
import { emailOk, phoneOk } from '../../utils/validators';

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
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className='max-w-sm mx-auto mt-10 card bg-base-100 shadow p-6 space-y-3'>
      <h1 className='text-2xl font-bold'>Create account</h1>
      <FormField label='Full name' name='name' value={form.name} onChange={handleChange} error={errors.name} />
      <FormField label='Email' name='email' type='email' value={form.email} onChange={handleChange} error={errors.email} />
      <FormField label='Phone' name='phone' value={form.phone} onChange={handleChange} error={errors.phone} placeholder='03001234567' />
      <FormField label='Password' name='password' type='password' value={form.password} onChange={handleChange} error={errors.password} />
      <FormField label='Confirm password' name='confirm' type='password' value={form.confirm} onChange={handleChange} error={errors.confirm} />
      <Button type='submit' loading={loading} className='w-full'>Register</Button>
      <p className='text-sm'>Already have an account? <Link to='/login' className='link'>Login</Link></p>
      <p className='text-sm'>Want to offer services? <Link to='/provider/register' className='link'>Register as a service provider</Link></p>
    </form>
  );
};

export default Register;
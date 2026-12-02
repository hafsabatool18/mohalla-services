import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { forgotPassword, resetPassword } from '../../services/authService';
import FormField from '../../components/FormField';
import Button from '../../components/Button';
import { emailOk } from '../../utils/validators';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token && !emailOk(value)) return setError('Please enter a valid email');
    if (token && value.length < 6) return setError('Password must be at least 6 characters');
    setError('');
    setLoading(true);
    try {
      if (token) {
        const res = await resetPassword(token, value);
        toast.success(res.message);
        navigate('/login');
      } else {
        const res = await forgotPassword(value);
        toast.success(res.message);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className='max-w-sm mx-auto mt-10 card bg-base-100 shadow p-6 space-y-3'>
      <h1 className='text-2xl font-bold'>{token ? 'Set a new password' : 'Forgot password'}</h1>
      <FormField label={token ? 'New password' : 'Email'} name='value' type={token ? 'password' : 'email'}
        value={value} onChange={(e) => setValue(e.target.value)} error={error} />
      <Button type='submit' loading={loading} className='w-full'>{token ? 'Save password' : 'Send reset link'}</Button>
    </form>
  );
};

export default ResetPassword;
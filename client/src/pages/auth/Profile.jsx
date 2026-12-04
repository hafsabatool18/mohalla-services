import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { updateProfile } from '../../services/authService';
import FormField from '../../components/FormField';
import Button from '../../components/Button';
import { phoneOk } from '../../utils/validators';
import { dashboardPath } from '../../utils/greeting';

const Profile = () => {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, phone: user.phone });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.name.trim()) found.name = 'Name is required';
    if (!phoneOk(form.phone)) found.phone = 'Phone must be like 03001234567';
    setErrors(found);
    if (Object.keys(found).length) return;
    setLoading(true);
    try {
      const updated = await updateProfile(form);
      setUser({ ...user, ...updated });
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='max-w-4xl mx-auto p-4 mt-6 profile-grid'>
      <aside className='card bg-base-100 shadow p-6 profile-side space-y-3'>
        <div className='avatar avatar-lg'>{user.name[0]}</div>
        <h1 className='text-xl font-bold'>{user.name}</h1>
        <span className='badge badge-outline capitalize'>{user.role}</span>
        <p className='info-line'>&#9993;&#65039; {user.email}</p>
        <p className='info-line'>&#128222; {user.phone}</p>
        <Link to={dashboardPath[user.role]} className='btn btn-primary w-full'>&#128202; Go to dashboard</Link>
      </aside>

      <form onSubmit={handleSubmit} noValidate className='card bg-base-100 shadow p-6 space-y-3'>
        <h2 className='text-2xl font-bold'>My profile</h2>
        <p className='text-sm text-gray-600'>Update your name and phone number. Email cannot be changed.</p>
        <FormField label='Email' name='email' value={user.email} disabled readOnly />
        <p className='text-sm'>Role: <span className='badge badge-outline capitalize'>{user.role}</span></p>
        <FormField label='Full name' name='name' value={form.name} onChange={handleChange} error={errors.name} />
        <FormField label='Phone' name='phone' value={form.phone} onChange={handleChange} error={errors.phone} />
        <Button type='submit' loading={loading}>Save changes</Button>
      </form>
    </div>
  );
};

export default Profile;

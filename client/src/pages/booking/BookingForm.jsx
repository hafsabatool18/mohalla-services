import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import useFetch from '../../hooks/useFetch';
import { getProviderById } from '../../services/providerService';
import { createBooking } from '../../services/bookingService';
import FormField from '../../components/FormField';
import Button from '../../components/Button';
import Loader from '../../components/Loader';

// datetime-local ko 'abhi' ki local value chahiye
const nowLocal = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);

const BookingForm = () => {
  const { providerId } = useParams();
  const navigate = useNavigate();
  const { data: p, loading, error } = useFetch(() => getProviderById(providerId), [providerId]);
  const [form, setForm] = useState({ problem: '', address: '', preferredDate: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const e = {};
    if (form.problem.trim().length < 10) e.problem = 'Please describe the problem (at least 10 characters)';
    if (!form.address.trim()) e.address = 'Address is required';
    if (!form.preferredDate) e.preferredDate = 'Choose a date and time';
    else if (new Date(form.preferredDate) < new Date()) e.preferredDate = 'Date must be in the future';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      await createBooking({ providerId, ...form, preferredDate: new Date(form.preferredDate).toISOString() });
      toast.success('Booking request sent');
      navigate('/bookings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create booking');   // form bhara rehta hai
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;
  if (error) return <div className='text-center py-10'><p className='text-error'>{error}</p><Link to='/search' className='link'>Back to search</Link></div>;

  return (
    <form onSubmit={handleSubmit} noValidate className='max-w-xl mx-auto my-8 card bg-base-100 shadow p-6 space-y-3'>
      <h1 className='text-2xl font-bold'>Book {p.user.name}</h1>
      <p className='text-sm'>{p.category.name} in {p.city.name}, Rs. {p.price} per visit</p>
      <FormField as='textarea' label='Describe the problem' name='problem' rows={3} value={form.problem} onChange={handleChange} error={errors.problem} />
      <FormField label='Address' name='address' value={form.address} onChange={handleChange} error={errors.address} />
      <FormField label='Preferred date and time' name='preferredDate' type='datetime-local' min={nowLocal()}
        value={form.preferredDate} onChange={handleChange} error={errors.preferredDate} />
      <Button type='submit' loading={saving} className='w-full'>Send booking request</Button>
    </form>
  );
};

export default BookingForm;
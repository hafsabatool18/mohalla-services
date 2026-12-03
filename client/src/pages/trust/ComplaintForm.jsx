import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import useFetch from '../../hooks/useFetch';
import { createComplaint, getMyComplaints } from '../../services/trustService';
import FormField from '../../components/FormField';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';

const ComplaintForm = () => {
  const [params] = useSearchParams();
  const bookingId = params.get('booking') || '';
  const [form, setForm] = useState({ subject: '', description: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const mine = useFetch(() => getMyComplaints(), []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!form.subject.trim()) found.subject = 'Subject is required';
    if (form.description.trim().length < 10) found.description = 'Please describe the problem (at least 10 characters)';
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      await createComplaint({ bookingId, ...form });
      toast.success('Complaint submitted');
      setForm({ subject: '', description: '' });
      mine.reload();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit complaint');
    } finally {
      setSaving(false);
    }
  };

  const list = mine.data || [];
  return (
    <div className='max-w-2xl mx-auto p-4 space-y-6'>
      <form onSubmit={handleSubmit} noValidate className='card bg-base-100 shadow p-5 space-y-3'>
        <h1 className='text-2xl font-bold'>Submit a complaint</h1>
        {bookingId && <p className='text-sm'>About booking: {bookingId}</p>}
        <FormField label='Subject' name='subject' value={form.subject} onChange={handleChange} error={errors.subject} />
        <FormField as='textarea' label='Description' name='description' rows={4} value={form.description}
          onChange={handleChange} error={errors.description} />
        <Button type='submit' loading={saving}>Submit complaint</Button>
      </form>

      <section>
        <h2 className='text-xl font-semibold mb-2'>My complaints</h2>
        {mine.loading ? <Loader /> : list.length === 0 ? <EmptyState message='No complaints yet' /> : (
          <ul className='space-y-3'>
            {list.map((c) => (
              <li key={c._id} className='card bg-base-100 shadow p-4 space-y-1'>
                <div className='flex items-center justify-between'>
                  <span className='font-semibold'>{c.subject}</span><StatusBadge status={c.status} />
                </div>
                <p className='text-sm'>{c.description}</p>
                {c.resolutionNote && <p className='text-sm'><b>Admin note:</b> {c.resolutionNote}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default ComplaintForm;
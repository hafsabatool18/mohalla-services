import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import useFetch from '../../hooks/useFetch';
import { getCategories, getCities, getMyProfile, resubmitProfile, updateMyProfile } from '../../services/providerService';
import FormField from '../../components/FormField';
import Button from '../../components/Button';
import Loader from '../../components/Loader';

const ProviderEditProfile = () => {
  const { data: p, loading, error, reload } = useFetch(() => getMyProfile(), []);
  const cats = useFetch(() => getCategories(), []);
  const cts = useFetch(() => getCities(), []);
  const [form, setForm] = useState(null);
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (p) setForm({ price: p.price, description: p.description || '', category: p.category._id, city: p.city._id });
  }, [p]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const check = () => {
    const found = {};
    if (!(Number(form.price) > 0)) found.price = 'Enter a valid price';
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const save = async (e) => {
    e.preventDefault();
    if (!check()) return;
    setSaving(true);
    try {
      await updateMyProfile(form);
      toast.success('Profile updated');
      reload();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update profile');
    } finally {
      setSaving(false);
    }
  };

  const resubmit = async () => {
    if (!check()) return;
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (file) fd.append('cnicImage', file);
    setSaving(true);
    try {
      await resubmitProfile(fd);
      toast.success('Sent for review again');
      reload();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not resubmit');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) return error ? <p className='text-error'>{error}</p> : <Loader />;

  return (
    <div className='max-w-xl space-y-4'>
      <h1 className='text-2xl font-bold'>My provider profile</h1>
      {p.verificationStatus === 'pending' && <div className='alert alert-warning' role='status'>Your profile is under review. You will appear in search after approval.</div>}
      {p.verificationStatus === 'approved' && <div className='alert alert-success' role='status'>Your profile is approved and visible in search.</div>}
      {p.verificationStatus === 'rejected' && (
        <div className='alert alert-error' role='alert'>Your profile was rejected: {p.rejectionReason}. Fix the details and resubmit.</div>
      )}
      <form onSubmit={save} noValidate className='card bg-base-100 shadow p-5 space-y-3'>
        <FormField as='select' label='Service (trade)' name='category' value={form.category} onChange={handleChange}>
          {(cats.data || []).map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </FormField>
        <FormField as='select' label='City' name='city' value={form.city} onChange={handleChange}>
          {(cts.data || []).map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </FormField>
        <FormField label='Price per visit (Rs.)' name='price' type='number' value={form.price} onChange={handleChange} error={errors.price} />
        <FormField as='textarea' label='Short description' name='description' rows={3} value={form.description} onChange={handleChange} />
        {p.verificationStatus === 'rejected' && (
          <div>
            <label htmlFor='field-newcnic' className='label-text mb-1 block'>New CNIC image (optional)</label>
            <input id='field-newcnic' type='file' accept='image/png,image/jpeg' className='file-input file-input-bordered w-full'
              onChange={(e) => setFile(e.target.files[0] || null)} />
          </div>
        )}
        <div className='flex gap-2'>
          <Button type='submit' loading={saving}>Save changes</Button>
          {p.verificationStatus === 'rejected' && <Button variant='outline' loading={saving} onClick={resubmit}>Resubmit for verification</Button>}
        </div>
      </form>
    </div>
  );
};

export default ProviderEditProfile;

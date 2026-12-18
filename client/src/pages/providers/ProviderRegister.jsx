import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useFetch from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { getCategories, getCities, registerProvider } from '../../services/providerService';
import FormField from '../../components/FormField';
import Button from '../../components/Button';
import AuthLayout from '../../components/AuthLayout';
import PasswordField from '../../components/PasswordField';
import { cnicOk, emailOk, phoneOk } from '../../utils/validators';
import apiErrorMessage from '../../utils/apiErrorMessage';

const empty = { name: '', email: '', phone: '', password: '', category: '', city: '', price: '', description: '', cnicNumber: '' };

const validate = (f, file) => {
  const e = {};
  if (!f.name.trim()) e.name = 'Name is required';
  if (!emailOk(f.email)) e.email = 'Please enter a valid email';
  if (!phoneOk(f.phone)) e.phone = 'Phone must be like 03001234567';
  if (f.password.length < 6) e.password = 'Password must be at least 6 characters';
  if (!f.category) e.category = 'Choose a service';
  if (!f.city) e.city = 'Choose a city';
  if (!(Number(f.price) > 0)) e.price = 'Enter a valid price';
  if (!cnicOk(f.cnicNumber)) e.cnicNumber = 'CNIC format: 12345-1234567-1';
  if (!file) e.cnicImage = 'Please upload your CNIC image';
  else if (!['image/jpeg', 'image/png'].includes(file.type)) e.cnicImage = 'Only JPG or PNG images are allowed';
  else if (file.size > 2 * 1024 * 1024) e.cnicImage = 'Image must be under 2 MB';
  return e;
};

const ProviderRegister = () => {
  const { saveAuth } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const cats = useFetch(() => getCategories(), []);
  const cts = useFetch(() => getCities(), []);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(form, file);
    setErrors(found);
    if (Object.keys(found).length) return;
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    fd.append('cnicImage', file);
    setLoading(true);
    try {
      saveAuth(await registerProvider(fd));          // Log the new provider in right away
      toast.success('Registered! Your profile is under review');
      navigate('/provider/profile');
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title='Register as a service provider' subtitle='Create your profile and connect with customers nearby.' audience='provider'>
      <form onSubmit={handleSubmit} noValidate className='provider-register-form space-y-3'>
        <FormField label='Full name' name='name' value={form.name} onChange={handleChange} error={errors.name} />
        <FormField label='Email' name='email' type='email' value={form.email} onChange={handleChange} error={errors.email} />
        <FormField label='Phone' name='phone' value={form.phone} onChange={handleChange} error={errors.phone} placeholder='03001234567' />
        <PasswordField label='Password' name='password' value={form.password} onChange={handleChange} error={errors.password} />
        <div className='grid gap-3 md:grid-cols-2'>
          <FormField as='select' label='Service (trade)' name='category' value={form.category} onChange={handleChange} error={errors.category}>
            <option value=''>Select</option>
            {(cats.data || []).map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </FormField>
          <FormField as='select' label='City' name='city' value={form.city} onChange={handleChange} error={errors.city}>
            <option value=''>Select</option>
            {(cts.data || []).map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </FormField>
        </div>
        <FormField label='Price per visit (Rs.)' name='price' type='number' value={form.price} onChange={handleChange} error={errors.price} />
        <FormField as='textarea' label='Short description' name='description' rows={3} value={form.description} onChange={handleChange} />
        <FormField label='CNIC number' name='cnicNumber' value={form.cnicNumber} onChange={handleChange} error={errors.cnicNumber} placeholder='12345-1234567-1' />
        <div>
          <label htmlFor='field-cnicImage' className='label-text mb-1 block'>CNIC image (JPG or PNG, max 2 MB)</label>
          <input id='field-cnicImage' type='file' accept='image/png,image/jpeg' className='file-input file-input-bordered w-full'
            onChange={(e) => setFile(e.target.files[0] || null)} aria-invalid={!!errors.cnicImage} />
          {errors.cnicImage && <p role='alert' className='text-error text-sm mt-1'>{errors.cnicImage}</p>}
          {preview && <img src={preview} alt='Preview of your CNIC' className='mt-2 max-h-40 rounded border' />}
        </div>
        <Button type='submit' loading={loading} className='w-full'>Submit for verification</Button>
        <p className='text-sm'>Already registered? <Link to='/login' className='link'>Login</Link></p>
        {location.state?.fromRegistration && <p className='text-sm'>Looking for a service? <Link to='/register' className='link'>Register as a customer</Link></p>}
      </form>
    </AuthLayout>
  );
};

export default ProviderRegister;

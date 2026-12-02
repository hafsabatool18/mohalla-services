// Contact.jsx
import { useState } from 'react';
import toast from 'react-hot-toast';
import FormField from '../components/FormField';
import Button from '../components/Button';
import { emailOk } from '../utils/validators';

const empty = { name: '', email: '', message: '' };

const Contact = () => {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = (e) => {
    e.preventDefault();
    const found = {};
    if (!form.name.trim()) found.name = 'Name is required';
    if (!emailOk(form.email)) found.email = 'Please enter a valid email';
    if (form.message.trim().length < 10) found.message = 'Message must be at least 10 characters';
    setErrors(found);
    if (Object.keys(found).length) return;
    toast.success('Message sent. We will contact you soon.');
    setForm(empty);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className='max-w-md mx-auto mt-10 card bg-base-100 shadow p-6 space-y-3'>
      <h1 className='text-2xl font-bold'>Contact us</h1>
      <FormField label='Name' name='name' value={form.name} onChange={handleChange} error={errors.name} />
      <FormField label='Email' name='email' type='email' value={form.email} onChange={handleChange} error={errors.email} />
      <FormField as='textarea' label='Message' name='message' rows={4} value={form.message} onChange={handleChange} error={errors.message} />
      <Button type='submit'>Send message</Button>
    </form>
  );
};
export default Contact;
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
    <div className='contact-page'>
      <div className='contact-layout'>
        <aside className='contact-info-panel'>
          <span className='contact-kicker'><span aria-hidden='true'></span> WE’RE HERE TO HELP</span>
          <h1>Let’s start a<br /><em>conversation.</em></h1>
          <p className='contact-intro'>Have a question about finding a provider or using Mohalla Services? Send us a message and we’ll be glad to hear from you.</p>
          <div className='contact-info-divider' />
          <div className='contact-info-item'>
            <span className='contact-info-icon' aria-hidden='true'>✉</span>
            <div><h2>Send us a note</h2><p>Use the form to tell us what you need help with.</p></div>
          </div>
          <div className='contact-info-item'>
            <span className='contact-info-icon' aria-hidden='true'>⌂</span>
            <div><h2>About your booking?</h2><p>Include any useful details in your message so we can understand your question.</p></div>
          </div>
          <div className='contact-panel-note'><span aria-hidden='true'></span><p>A little detail goes a long way. We’ll take it from there.</p></div>
        </aside>

        <form onSubmit={handleSubmit} noValidate className='contact-form-card'>
          <div className='contact-form-heading'>
            <span className='contact-form-step'>YOUR MESSAGE</span>
            <h2>How can we help?</h2>
            <p>Fill in the details below and send us a message.</p>
          </div>
          <div className='contact-form-fields'>
            <FormField label='Name' name='name' value={form.name} onChange={handleChange} error={errors.name} />
            <FormField label='Email' name='email' type='email' value={form.email} onChange={handleChange} error={errors.email} />
            <FormField as='textarea' label='Message' name='message' rows={5} value={form.message} onChange={handleChange} error={errors.message} />
          </div>
          <div className='contact-submit-row'>
            <Button type='submit' className='contact-submit'>Send message <span aria-hidden='true'>→</span></Button>
          </div>
        </form>
      </div>
    </div>
  );
};
export default Contact;

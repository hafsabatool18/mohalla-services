import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import { getCategories, getCities } from '../services/providerService';
import FormField from '../components/FormField';
import Button from '../components/Button';

const steps = [
  { n: 1, title: 'Search', text: 'Choose a service and your city.' },
  { n: 2, title: 'Book', text: 'Send a request to a verified provider.' },
  { n: 3, title: 'Review', text: 'Confirm the job and rate the provider.' },
];

const Home = () => {
  const navigate = useNavigate();
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('');
  const cats = useFetch(() => getCategories(), []);
  const cts = useFetch(() => getCities(), []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = new URLSearchParams();
    if (category) q.set('category', category);
    if (city) q.set('city', city);
    navigate(`/search?${q}`);                 // Search page par filters pehle se lage
  };

  return (
    <div>
      <section className='bg-primary text-primary-content py-12 px-4'>
        <div className='max-w-3xl mx-auto text-center space-y-4'>
          <h1 className='text-3xl md:text-4xl font-bold'>Find trusted plumbers, electricians and more near you</h1>
          <p>Verified providers, clear prices and real reviews.</p>
          <form onSubmit={handleSearch} className='bg-base-100 text-base-content rounded-lg p-4 grid gap-3 md:grid-cols-3 text-left'>
            <FormField as='select' label='Service' name='category' value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value=''>All services</option>
              {(cats.data || []).map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </FormField>
            <FormField as='select' label='City' name='city' value={city} onChange={(e) => setCity(e.target.value)}>
              <option value=''>All cities</option>
              {(cts.data || []).map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </FormField>
            <div className='flex items-end'><Button type='submit' className='w-full'>Search</Button></div>
          </form>
        </div>
      </section>

      <section className='max-w-5xl mx-auto py-10 px-4'>
        <h2 className='text-2xl font-bold text-center mb-6'>How it works</h2>
        <div className='grid gap-4 md:grid-cols-3'>
          {steps.map((s) => (
            <div key={s.n} className='card bg-base-100 shadow p-5 text-center'>
              <div className='text-3xl font-bold text-primary'>{s.n}</div>
              <h3 className='font-semibold'>{s.title}</h3>
              <p className='text-sm'>{s.text}</p>
            </div>
          ))}
        </div>
        <p className='text-center mt-8'>Are you a service provider? <Link to='/provider/register' className='link'>Join us</Link></p>
      </section>
    </div>
  );
};

export default Home;
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getProviders, getCategories, getCities } from '../../services/providerService';
import FormField from '../../components/FormField';
import ProviderCard from '../../components/ProviderCard';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';

const LIMIT = 9;

const Search = () => {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState({ providers: [], total: 0 });
  const [categories, setCategories] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {                             // Load filter options once.
    getCategories().then(setCategories);
    getCities().then(setCities);
  }, []);

  useEffect(() => {                             // Reload results when filters change.
    setLoading(true);
    getProviders(Object.fromEntries(params))
      .then(setData)
      .catch(() => toast.error('Could not load providers'))
      .finally(() => setLoading(false));
  }, [params]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    if (key !== 'page') next.set('page', 1);    // Reset pagination when a filter changes.
    setParams(next, { replace: true });
  };

  const page = Number(params.get('page')) || 1;
  const pages = Math.ceil(data.total / LIMIT);

  return (
    <div className='max-w-6xl mx-auto p-4 space-y-4'>
      <h1 className='text-2xl font-bold'>Find a service provider</h1>
      <div className='grid gap-3 md:grid-cols-4'>
        <FormField label='Search by name or skill' name='search' type='search' value={params.get('search') || ''}
          onChange={(e) => updateFilter('search', e.target.value)} placeholder='e.g. geyser' />
        <FormField as='select' label='Service' name='category' value={params.get('category') || ''}
          onChange={(e) => updateFilter('category', e.target.value)}>
          <option value=''>All services</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </FormField>
        <FormField as='select' label='City' name='city' value={params.get('city') || ''}
          onChange={(e) => updateFilter('city', e.target.value)}>
          <option value=''>All cities</option>
          {cities.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </FormField>
        <FormField as='select' label='Sort by' name='sort' value={params.get('sort') || 'rating'}
          onChange={(e) => updateFilter('sort', e.target.value)}>
          <option value='rating'>Best rated</option>
          <option value='price_low'>Price: low to high</option>
          <option value='price_high'>Price: high to low</option>
        </FormField>
      </div>

      {loading ? <Loader /> : data.providers.length === 0 ? (
        <EmptyState message='No providers found. Try a different search.' />
      ) : (
        <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
          {data.providers.map((p) => <ProviderCard key={p._id} provider={p} />)}
        </div>
      )}

      {pages > 1 && (
        <div className='flex justify-center items-center gap-3'>
          <Button variant='outline' disabled={page <= 1} onClick={() => updateFilter('page', page - 1)}>Previous</Button>
          <span>Page {page} of {pages}</span>
          <Button variant='outline' disabled={page >= pages} onClick={() => updateFilter('page', page + 1)}>Next</Button>
        </div>
      )}
    </div>
  );
};

export default Search;

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getProviders, getCategories, getCities } from '../../services/providerService';
import FormField from '../../components/FormField';
import ProviderCard from '../../components/ProviderCard';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import useOnlineStatus from '../../hooks/useOnlineStatus';

const LIMIT = 9;

const Search = () => {
  const [params, setParams] = useSearchParams();
  const [result, setResult] = useState({ key: null, data: { providers: [], total: 0 } });
  const [categories, setCategories] = useState([]);
  const [cities, setCities] = useState([]);
  const [requestError, setRequestError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const online = useOnlineStatus();
  const offline = !online;
  const queryKey = params.toString();
  const loading = result.key !== queryKey;   // Still loading until the results for the current filters arrive.
  const data = result.data;

  useEffect(() => {                             // Load filter options once.
    getCategories().then(setCategories).catch(() => {});
    getCities().then(setCities).catch(() => {});
  }, []);

  useEffect(() => {                             // Reload results when filters change.
    let ignore = false;
    getProviders(Object.fromEntries(params))
      .then((d) => {
        if (ignore) return;
        setResult({ key: queryKey, data: d });
        setRequestError('');
      })
      .catch(() => {
        if (ignore) return;
        setRequestError('We could not load providers just now. Please check your connection and try again.');
      });

    return () => {
      ignore = true;
    };
  }, [params, queryKey, retryCount]);

  useEffect(() => {
    if (!loading || requestError) return undefined;
    const wait = offline ? 15000 : 60000;
    const timer = setTimeout(() => {
      setRequestError('We could not load providers just now. Please check your connection and try again.');
    }, wait);
    return () => clearTimeout(timer);
  }, [loading, offline, queryKey, retryCount, requestError]);

  const updateFilter = (key, value) => {
    setRequestError('');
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

      {requestError ? (
        <div className='search-error' role='alert'>
          <p>{requestError}</p>
          <Button onClick={() => {
            setRequestError('');
            setResult((current) => ({ ...current, key: null }));
            setRetryCount((count) => count + 1);
          }}>Try again</Button>
        </div>
      ) : loading ? <Loader showConnectionHint={false} /> : data.providers.length === 0 ? (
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

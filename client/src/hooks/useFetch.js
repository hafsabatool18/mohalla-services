import { useCallback, useEffect, useState } from 'react';

// Re-run the request when one of the supplied dependencies changes.
const useFetch = (fetcher, deps = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    return fetcher()
      .then(setData)
      .catch((err) => setError(err.response?.data?.message || (
        err.code === 'ECONNABORTED' || !err.response
          ? 'We could not connect just now. Please check your internet connection and try again.'
          : 'Something went wrong. Please try again.'
      )))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => { load(); }, [load]);

  return { data, loading, error, reload: load, setData };
};

export default useFetch;

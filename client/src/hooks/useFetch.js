import { useCallback, useEffect, useState } from 'react';

// fetcher: ek function jo promise deta hai. deps: kab dobara chalana hai (useEffect ki dependency)
const useFetch = (fetcher, deps = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    return fetcher()
      .then(setData)
      .catch((err) => setError(err.response?.data?.message || 'Something went wrong'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => { load(); }, [load]);

  return { data, loading, error, reload: load, setData };
};

export default useFetch;
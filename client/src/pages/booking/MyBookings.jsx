import { useState } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import { getMyBookings } from '../../services/bookingService';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';

const tabs = [
  { key: '', label: 'All' }, { key: 'pending', label: 'Pending' }, { key: 'accepted', label: 'Accepted' },
  { key: 'in_progress', label: 'In progress' }, { key: 'completed', label: 'Completed' }, { key: 'confirmed', label: 'Confirmed' },
];

const MyBookings = () => {
  const [tab, setTab] = useState('');
  const { data, loading, error } = useFetch(() => getMyBookings(tab), [tab]);
  const list = data || [];

  return (
    <div className='max-w-4xl mx-auto p-4 space-y-4'>
      <h1 className='text-2xl font-bold'>My bookings</h1>
      <div role='tablist' className='tabs tabs-boxed w-fit max-w-full overflow-x-auto'>
        {tabs.map((t) => (
          <button key={t.key} role='tab' aria-selected={tab === t.key} onClick={() => setTab(t.key)}
            className={`tab whitespace-nowrap ${tab === t.key ? 'tab-active' : ''}`}>{t.label}</button>
        ))}
      </div>

      {loading ? <Loader /> : error ? <p className='text-error'>{error}</p> : list.length === 0 ? (
        <EmptyState message='No bookings yet' action={<Link to='/search' className='btn btn-primary mt-3'>Find a provider</Link>} />
      ) : (
        <ul className='space-y-3'>
          {list.map((b) => (
            <li key={b._id} className='card bg-base-100 shadow p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-2'>
              <div>
                <h2 className='font-semibold'>{b.provider.user.name} ({b.provider.category.name})</h2>
                <p className='text-sm line-clamp-1'>{b.problem}</p>
                <p className='text-xs text-gray-600'>{new Date(b.preferredDate).toLocaleString()}</p>
              </div>
              <div className='flex items-center gap-3'>
                <StatusBadge status={b.status} />
                <Link to={`/bookings/${b._id}`} className='btn btn-sm btn-outline'>Details</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default MyBookings;
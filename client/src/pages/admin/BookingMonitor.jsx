import { useState } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import { getAllBookings } from '../../services/bookingService';
import { getCities } from '../../services/providerService';
import FormField from '../../components/FormField';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';

const statuses = ['pending', 'accepted', 'rejected', 'cancelled', 'in_progress', 'completed', 'confirmed'];

const BookingMonitor = () => {
  const [filters, setFilters] = useState({ status: '', city: '', from: '', to: '' });
  const cities = useFetch(() => getCities(true), []);
  const { data, loading, error } = useFetch(() => getAllBookings(filters), [filters]);

  const handleChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });
  const list = data || [];

  return (
    <div className='space-y-4'>
      <h1 className='text-2xl font-bold'>All bookings</h1>
      <div className='grid gap-3 md:grid-cols-4'>
        <FormField as='select' label='Status' name='status' value={filters.status} onChange={handleChange}>
          <option value=''>All</option>
          {statuses.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </FormField>
        <FormField as='select' label='City' name='city' value={filters.city} onChange={handleChange}>
          <option value=''>All</option>
          {(cities.data || []).map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </FormField>
        <FormField label='From' name='from' type='date' value={filters.from} onChange={handleChange} />
        <FormField label='To' name='to' type='date' value={filters.to} onChange={handleChange} />
      </div>

      {loading ? <Loader /> : error ? <p className='text-error'>{error}</p> : list.length === 0 ? (
        <EmptyState message='No bookings match these filters' />
      ) : (
        <div className='overflow-x-auto'>
          <table className='table'>
            <thead><tr><th>Customer</th><th>Provider</th><th>City</th><th>Date</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {list.map((b) => (
                <tr key={b._id}>
                  <td>{b.customer.name}</td>
                  <td>{b.provider.user.name}</td>
                  <td>{b.provider.city.name}</td>
                  <td>{new Date(b.preferredDate).toLocaleDateString()}</td>
                  <td><StatusBadge status={b.status} /></td>
                  <td><Link to={`/bookings/${b._id}`} className='link'>View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default BookingMonitor;

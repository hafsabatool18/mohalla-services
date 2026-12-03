import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import { getStats } from '../../services/trustService';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';

const AdminDashboard = () => {
  const { data: s, loading, error } = useFetch(() => getStats(), []);
  if (loading) return <Loader />;
  if (error) return <p className='text-error'>{error}</p>;

  const cards = [
    { label: 'Customers', value: s.totalCustomers, to: '/admin/users' },
    { label: 'Providers', value: s.totalProviders, to: '/admin/users' },
    { label: 'Pending verifications', value: s.pendingVerifications, to: '/admin/providers' },
    { label: 'Open complaints', value: s.openComplaints, to: '/admin/complaints' },
    { label: 'Reviews', value: s.totalReviews, to: '/admin/reviews' },
  ];

  return (
    <div className='space-y-6'>
      <h1 className='text-2xl font-bold'>Admin dashboard</h1>
      <div className='grid gap-3 grid-cols-2 lg:grid-cols-5'>
        {cards.map((c) => (
          <Link key={c.label} to={c.to} className='card bg-base-100 shadow p-4 hover:shadow-md'>
            <span className='text-3xl font-bold text-primary'>{c.value}</span>
            <span className='text-sm'>{c.label}</span>
          </Link>
        ))}
      </div>

      <section className='card bg-base-100 shadow p-5'>
        <h2 className='text-lg font-semibold mb-2'>Bookings by status</h2>
        <ul className='flex flex-wrap gap-4'>
          {Object.entries(s.bookingsByStatus).map(([status, n]) => (
            <li key={status} className='flex items-center gap-2'><StatusBadge status={status} /> <b>{n}</b></li>
          ))}
        </ul>
      </section>

      <section className='card bg-base-100 shadow p-5'>
        <h2 className='text-lg font-semibold mb-2'>Recent bookings</h2>
        <div className='overflow-x-auto'>
          <table className='table'>
            <thead><tr><th>Customer</th><th>Provider</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {s.recentBookings.map((b) => (
                <tr key={b._id}>
                  <td>{b.customer.name}</td><td>{b.provider.user.name}</td>
                  <td><StatusBadge status={b.status} /></td>
                  <td><Link to={`/bookings/${b._id}`} className='link'>View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
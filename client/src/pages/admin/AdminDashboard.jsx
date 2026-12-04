import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { getStats } from '../../services/trustService';
import { greeting } from '../../utils/greeting';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';

const sections = [
  { to: '/admin/users', icon: '\u{1F465}', label: 'Users' },
  { to: '/admin/providers', icon: '\u2705', label: 'Verify providers' },
  { to: '/admin/categories', icon: '\u{1F3F7}\uFE0F', label: 'Categories & cities' },
  { to: '/admin/bookings', icon: '\u{1F4C5}', label: 'Bookings' },
  { to: '/admin/complaints', icon: '\u{1F6A9}', label: 'Complaints' },
  { to: '/admin/reviews', icon: '\u2B50', label: 'Reviews' },
];

const AdminDashboard = () => {
  const { user } = useAuth();
  const { data: s, loading, error } = useFetch(() => getStats(), []);
  if (loading) return <Loader />;
  if (error) return <p className='text-error'>{error}</p>;

  const cards = [
    { label: 'Customers', value: s.totalCustomers, icon: '\u{1F9D1}', cls: 'stat-teal', to: '/admin/users' },
    { label: 'Providers', value: s.totalProviders, icon: '\u{1F6E0}\uFE0F', cls: 'stat-blue', to: '/admin/users' },
    { label: 'Pending verifications', value: s.pendingVerifications, icon: '\u{1F552}', cls: 'stat-amber', to: '/admin/providers' },
    { label: 'Open complaints', value: s.openComplaints, icon: '\u{1F6A9}', cls: 'stat-red', to: '/admin/complaints' },
    { label: 'Reviews', value: s.totalReviews, icon: '\u2B50', cls: 'stat-purple', to: '/admin/reviews' },
  ];
  const entries = Object.entries(s.bookingsByStatus);
  const total = entries.reduce((sum, [, n]) => sum + n, 0) || 1;

  return (
    <div className='space-y-6 max-w-6xl'>
      <div className='dash-hero dash-hero-admin fade-up'>
        <div className='flex items-center gap-4'>
          <div className='avatar'>{user.name[0]}</div>
          <div>
            <p className='text-sm hero-sub'>{greeting()}, {user.name}</p>
            <h1 className='text-2xl font-bold'>Admin control center</h1>
            <p className='text-sm hero-sub'>Keep the marketplace safe, verified and running smoothly.</p>
          </div>
        </div>
        <Link to='/profile' className='btn btn-light-outline'>&#128100; My profile</Link>
      </div>

      {(s.pendingVerifications > 0 || s.openComplaints > 0) && (
        <div className='attention' role='status'>
          <span>&#9888;&#65039; Needs attention: {s.pendingVerifications} provider(s) waiting for verification, {s.openComplaints} open complaint(s).</span>
          <span className='flex gap-2'>
            {s.pendingVerifications > 0 && <Link to='/admin/providers' className='btn btn-sm btn-primary'>Verify</Link>}
            {s.openComplaints > 0 && <Link to='/admin/complaints' className='btn btn-sm btn-primary'>Complaints</Link>}
          </span>
        </div>
      )}

      <div className='stat-grid fade-up-2'>
        {cards.map((c) => (
          <Link key={c.label} to={c.to} className={`stat-card ${c.cls}`}>
            <span className='stat-icon'>{c.icon}</span>
            <span><span className='stat-num block'>{c.value}</span><span className='stat-label'>{c.label}</span></span>
          </Link>
        ))}
      </div>

      <section>
        <h2 className='text-lg font-bold mb-2'>Manage</h2>
        <div className='quick-grid'>
          {sections.map((q) => (
            <Link key={q.to} to={q.to} className='quick-link'><span className='quick-emoji'>{q.icon}</span>{q.label}</Link>
          ))}
        </div>
      </section>

      <div className='dash-cols'>
        <section className='panel-card'>
          <h2>Recent bookings</h2>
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

        <section className='panel-card'>
          <h2>Bookings by status</h2>
          {entries.map(([status, n]) => (
            <div key={status} className='bar-row'>
              <span className='bar-label'><StatusBadge status={status} /></span>
              <span className='bar'><span style={{ width: `${(n / total) * 100}%` }} /></span>
              <b>{n}</b>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
};

export default AdminDashboard;

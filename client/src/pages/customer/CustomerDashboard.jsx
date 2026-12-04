import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { getMyBookings } from '../../services/bookingService';
import { getUnreadCount } from '../../services/trustService';
import { greeting } from '../../utils/greeting';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';

const quick = [
  { to: '/search', icon: '\u{1F50D}', label: 'Find a provider' },
  { to: '/bookings', icon: '\u{1F4C5}', label: 'My bookings' },
  { to: '/notifications', icon: '\u{1F514}', label: 'Notifications' },
  { to: '/complaints/new', icon: '\u{1F6A9}', label: 'Raise a complaint' },
  { to: '/profile', icon: '\u{1F464}', label: 'My profile' },
];

const CustomerDashboard = () => {
  const { user } = useAuth();
  const bookings = useFetch(() => getMyBookings(), []);
  const unread = useFetch(() => getUnreadCount(), []);

  if (bookings.loading) return <Loader />;
  if (bookings.error) return <p className='text-error p-4'>{bookings.error}</p>;

  const list = bookings.data || [];
  const count = (...s) => list.filter((b) => s.includes(b.status)).length;
  const toConfirm = list.filter((b) => b.status === 'completed');

  const stats = [
    { label: 'Total bookings', value: list.length, icon: '\u{1F4D2}', cls: 'stat-teal', to: '/bookings' },
    { label: 'Waiting / in progress', value: count('pending', 'accepted', 'in_progress'), icon: '\u23F3', cls: 'stat-amber', to: '/bookings' },
    { label: 'Need your confirmation', value: toConfirm.length, icon: '\u{1F44D}', cls: 'stat-purple', to: '/bookings' },
    { label: 'Confirmed jobs', value: count('confirmed'), icon: '\u2705', cls: 'stat-green', to: '/bookings' },
    { label: 'Unread alerts', value: unread.data ?? 0, icon: '\u{1F514}', cls: 'stat-blue', to: '/notifications' },
  ];

  return (
    <div className='max-w-6xl mx-auto p-4 space-y-6'>
      <div className='dash-hero fade-up'>
        <div className='flex items-center gap-4'>
          <div className='avatar'>{user.name[0]}</div>
          <div>
            <p className='text-sm hero-sub'>{greeting()},</p>
            <h1 className='text-2xl font-bold'>{user.name}</h1>
            <p className='text-sm hero-sub'>What needs fixing at home today?</p>
          </div>
        </div>
        <Link to='/search' className='btn btn-light'>&#128269; Find a provider</Link>
      </div>

      {toConfirm.length > 0 && (
        <div className='attention' role='status'>
          <span>&#128077; {toConfirm.length} job(s) finished by the provider. Please confirm so you can leave a review.</span>
          <Link to={`/bookings/${toConfirm[0]._id}`} className='btn btn-sm btn-primary'>Review now</Link>
        </div>
      )}

      <div className='stat-grid fade-up-2'>
        {stats.map((s) => (
          <Link key={s.label} to={s.to} className={`stat-card ${s.cls}`}>
            <span className='stat-icon'>{s.icon}</span>
            <span><span className='stat-num block'>{s.value}</span><span className='stat-label'>{s.label}</span></span>
          </Link>
        ))}
      </div>

      <section>
        <h2 className='text-lg font-bold mb-2'>Quick actions</h2>
        <div className='quick-grid'>
          {quick.map((q) => (
            <Link key={q.to} to={q.to} className='quick-link'><span className='quick-emoji'>{q.icon}</span>{q.label}</Link>
          ))}
        </div>
      </section>

      <div className='dash-cols'>
        <section className='panel-card'>
          <div className='flex items-center justify-between'>
            <h2>Recent bookings</h2>
            <Link to='/bookings' className='link text-sm'>View all</Link>
          </div>
          {list.length === 0 ? (
            <EmptyState message='No bookings yet' action={<Link to='/search' className='btn btn-primary mt-3'>Book your first provider</Link>} />
          ) : (
            list.slice(0, 5).map((b) => (
              <div key={b._id} className='row-item'>
                <div>
                  <p className='font-semibold'>{b.provider.user.name} <span className='text-sm font-normal text-gray-600'>({b.provider.category.name})</span></p>
                  <p className='text-xs text-gray-600'>{new Date(b.preferredDate).toLocaleString()}</p>
                </div>
                <div className='flex items-center gap-3'>
                  <StatusBadge status={b.status} />
                  <Link to={`/bookings/${b._id}`} className='btn btn-sm btn-outline'>Details</Link>
                </div>
              </div>
            ))
          )}
        </section>

        <div className='space-y-4'>
          <section className='panel-card'>
            <h2>My profile</h2>
            <p className='info-line'>&#128100; {user.name}</p>
            <p className='info-line'>&#9993;&#65039; {user.email}</p>
            <p className='info-line'>&#128222; {user.phone}</p>
            <Link to='/profile' className='btn btn-sm btn-outline btn-primary mt-3'>View / edit profile</Link>
          </section>
          <section className='panel-card'>
            <h2>&#128161; Good to know</h2>
            <p className='text-sm text-gray-600'>The provider&apos;s phone number appears on the booking once they accept your request. After the job, confirm it and rate your provider.</p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;

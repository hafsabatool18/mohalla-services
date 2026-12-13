import { NavLink, Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';

const menus = {
  customer: [
    { to: '/dashboard', label: '\u{1F4CA} Dashboard' },
    { to: '/bookings', label: '\u{1F4C5} My Bookings' },
    { to: '/profile', label: '\u{1F464} Profile' },
  ],
  provider: [
    { to: '/provider/dashboard', label: '\u{1F4CA} Dashboard' },
    { to: '/provider/profile', label: '\u270F\uFE0F Edit Profile' },
    { to: '/profile', label: '\u{1F464} Profile' },
  ],
  admin: [
    { to: '/admin', label: '\u{1F4CA} Dashboard' }, { to: '/admin/users', label: '\u{1F465} Users' },
    { to: '/admin/providers', label: '\u2705 Verify Providers' }, { to: '/admin/categories', label: '\u{1F3F7}\uFE0F Categories and Cities' },
    { to: '/admin/bookings', label: '\u{1F4C5} Bookings' }, { to: '/admin/complaints', label: '\u{1F6A9} Complaints' },
    { to: '/admin/reviews', label: '\u2B50 Reviews' }, { to: '/profile', label: '\u{1F464} Profile' },
  ],
};
const cls = ({ isActive }) =>
  `block px-3 py-2 rounded text-sm md:text-base ${isActive ? 'bg-primary text-primary-content font-semibold' : 'hover:bg-base-300'}`;

const DashboardLayout = () => {
  const { user } = useAuth();
  return (
    <div className='min-h-screen flex flex-col'>
      <Navbar />
      <div className='flex flex-col md:flex-row flex-1'>
        <aside className='dash-aside md:w-56 bg-base-200 p-3'>
          <ul className='grid grid-cols-2 gap-1 md:flex md:flex-col'>
            {(menus[user?.role] || []).map((l) => (
              <li key={l.to}><NavLink to={l.to} end className={cls}>{l.label}</NavLink></li>
            ))}
          </ul>
        </aside>
        <main className='flex-1 p-4'><Outlet /></main>
      </div>
      <Footer />
    </div>
  );
};

export default DashboardLayout;

import { NavLink, Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const menus = {
  provider: [
    { to: '/provider/dashboard', label: 'Dashboard' },
    { to: '/provider/profile', label: 'Edit Profile' },
  ],
  admin: [
    { to: '/admin', label: 'Dashboard' }, { to: '/admin/users', label: 'Users' },
    { to: '/admin/providers', label: 'Verify Providers' }, { to: '/admin/categories', label: 'Categories and Cities' },
    { to: '/admin/bookings', label: 'Bookings' }, { to: '/admin/complaints', label: 'Complaints' },
    { to: '/admin/reviews', label: 'Reviews' },
  ],
};
const cls = ({ isActive }) =>
  `block whitespace-nowrap px-3 py-2 rounded ${isActive ? 'bg-primary text-primary-content font-semibold' : 'hover:bg-base-300'}`;

const DashboardLayout = () => {
  const { user } = useAuth();
  return (
    <div className='min-h-screen flex flex-col'>
      <Navbar />
      <div className='flex flex-col md:flex-row flex-1'>
        <aside className='md:w-56 bg-base-200 p-3'>
          <ul className='flex md:flex-col gap-1 overflow-x-auto'>
            {(menus[user?.role] || []).map((l) => (
              <li key={l.to}><NavLink to={l.to} end className={cls}>{l.label}</NavLink></li>
            ))}
          </ul>
        </aside>
        <main className='flex-1 p-4'><Outlet /></main>
      </div>
    </div>
  );
};

export default DashboardLayout;
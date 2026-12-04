import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardPath } from '../utils/greeting';
import NotificationBell from './NotificationBell';
import ConfirmModal from './ConfirmModal';

const links = [
  { to: '/', label: 'Home' }, { to: '/search', label: 'Find a Provider' },
  { to: '/about', label: 'About' }, { to: '/contact', label: 'Contact' }, { to: '/help', label: 'Help' },
];
// role ke hisaab se extra link (provider aur admin ke liye sirf Dashboard kaafi hai)
const roleExtra = {
  customer: [{ to: '/bookings', label: 'My Bookings' }],
  provider: [],
  admin: [],
};
const linkClass = ({ isActive }) =>
  isActive ? 'font-bold text-primary border-b-2 border-primary' : 'hover:text-primary';

const Navbar = () => {
  const [open, setOpen] = useState(false); 
  const [askLogout, setAskLogout] = useState(false);      // mobile menu khula ya band
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const close = () => setOpen(false);
  const handleLogout = () => { setAskLogout(false); logout(); close(); navigate('/'); };

  // login ke baad: Dashboard sabse pehle, phir baqi links, aakhir mein Profile
  const items = user
    ? [{ to: dashboardPath[user.role], label: 'Dashboard' }, ...links, ...roleExtra[user.role], { to: '/profile', label: 'Profile' }]
    : links;
  const menu = items.map((l) => (
    <li key={l.to}><NavLink to={l.to} end={l.to === '/'} className={linkClass} onClick={close}>{l.label}</NavLink></li>
  ));
  const auth = user ? (
    <li><button type='button' className='btn btn-sm btn-outline' onClick={() => setAskLogout(true)}>Logout</button></li>
  ) : (
    <>
      <li><NavLink to='/login' className={linkClass} onClick={close}>Login</NavLink></li>
      <li><Link to='/register' className='btn btn-sm btn-primary' onClick={close}>Register</Link></li>
    </>
  );

  return (
    <>
    <nav className='site-nav bg-base-100 shadow px-4 py-3'>
      <div className='flex items-center justify-between gap-4'>
        <Link to='/' className='brand'><span className='brand-logo'>&#127968;</span>Mohalla Services</Link>
        <ul className='hidden md:flex items-center gap-5'>{menu}</ul>
        <div className='flex items-center gap-2'>
          {user && <NotificationBell />}
          <ul className='hidden md:flex items-center gap-3'>{auth}</ul>
          <button type='button' className='md:hidden btn btn-ghost' aria-label='Toggle menu'
            aria-expanded={open} onClick={() => setOpen(!open)}>&#9776;</button>
        </div>
      </div>
      {open && <ul className='md:hidden mt-3 space-y-3'>{menu}{auth}</ul>}
    </nav>
    <ConfirmModal open={askLogout} message='Do you really want to log out?' confirmText='Yes, logout'
      cancelText='No' onConfirm={handleLogout} onCancel={() => setAskLogout(false)} />
    </>
  );
};

export default Navbar;

import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

const links = [
  { to: '/', label: 'Home' }, { to: '/search', label: 'Find a Provider' },
  { to: '/about', label: 'About' }, { to: '/contact', label: 'Contact' }, { to: '/help', label: 'Help' },
];
const roleLink = {
  customer: { to: '/bookings', label: 'My Bookings' },
  provider: { to: '/provider/dashboard', label: 'Dashboard' },
  admin: { to: '/admin', label: 'Admin' },
};
const linkClass = ({ isActive }) =>
  isActive ? 'font-bold text-primary border-b-2 border-primary' : 'hover:text-primary';

const Navbar = () => {
  const [open, setOpen] = useState(false);       // mobile menu khula ya band
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const close = () => setOpen(false);
  const handleLogout = () => { logout(); close(); navigate('/'); };

  const items = [...links, ...(user ? [roleLink[user.role], { to: '/profile', label: 'Profile' }] : [])];
  const menu = items.map((l) => (
    <li key={l.to}><NavLink to={l.to} end={l.to === '/'} className={linkClass} onClick={close}>{l.label}</NavLink></li>
  ));
  const auth = user ? (
    <li><button type='button' className='btn btn-sm btn-outline' onClick={handleLogout}>Logout</button></li>
  ) : (
    <>
      <li><NavLink to='/login' className={linkClass} onClick={close}>Login</NavLink></li>
      <li><Link to='/register' className='btn btn-sm btn-primary' onClick={close}>Register</Link></li>
    </>
  );

  return (
    <nav className='bg-base-100 shadow px-4 py-3'>
      <div className='flex items-center justify-between gap-4'>
        <Link to='/' className='text-xl font-bold text-primary'>Mohalla Services</Link>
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
  );
};

export default Navbar;
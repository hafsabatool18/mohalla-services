import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getNotifications, getUnreadCount, markRead } from '../services/trustService';

const NotificationBell = () => {
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const navigate = useNavigate();

  const refresh = () => getUnreadCount().then(setCount).catch(() => {});

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 30000);
    return () => clearInterval(t);                 // cleanup
  }, []);

  const toggle = async () => {
    const next = !open;
    setOpen(next);
    if (next) setItems((await getNotifications()).slice(0, 5));
  };

  const openItem = async (n) => {
    if (!n.isRead) await markRead(n._id);
    setOpen(false);
    refresh();
    if (n.link) navigate(n.link);
  };

  return (
    <div className='relative'>
      <button type='button' onClick={toggle} className='btn btn-ghost btn-circle relative'
        aria-label={`Notifications, ${count} unread`} aria-expanded={open}>
        <span aria-hidden='true'>&#128276;</span>
        {count > 0 && <span className='badge badge-error badge-sm absolute -top-1 -right-1'>{count}</span>}
      </button>
      {open && (
        <div className='absolute right-0 mt-2 w-72 bg-base-100 shadow-lg rounded-lg z-20'>
          {items.length === 0 ? (
            <p className='p-3 text-sm'>No notifications</p>
          ) : (
            <ul className='divide-y'>
              {items.map((n) => (
                <li key={n._id}>
                  <button type='button' onClick={() => openItem(n)}
                    className={`w-full text-left p-3 text-sm hover:bg-base-200 ${n.isRead ? '' : 'font-semibold'}`}>
                    {n.message}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <Link to='/notifications' onClick={() => setOpen(false)} className='block text-center p-2 text-sm link'>View all</Link>
        </div>
      )}
    </div>
  );
};
export default NotificationBell;
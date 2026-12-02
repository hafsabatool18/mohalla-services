import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useFetch from '../../hooks/useFetch';
import { getNotifications, markAllRead, markRead } from '../../services/trustService';
import Button from '../../components/Button';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';

const NotificationList = () => {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useFetch(() => getNotifications(), []);
  const list = data || [];

  const openItem = async (n) => {
    if (!n.isRead) await markRead(n._id);
    if (n.link) navigate(n.link); else reload();
  };

  const readAll = async () => {
    try {
      await markAllRead();
      toast.success('All notifications marked as read');
      reload();
    } catch (err) {
      toast.error('Could not update notifications');
    }
  };

  return (
    <div className='max-w-2xl mx-auto p-4 space-y-4'>
      <div className='flex items-center justify-between'>
        <h1 className='text-2xl font-bold'>Notifications</h1>
        {list.some((n) => !n.isRead) && <Button variant='outline' className='btn-sm' onClick={readAll}>Mark all as read</Button>}
      </div>
      {loading ? <Loader /> : error ? <p className='text-error'>{error}</p> : list.length === 0 ? (
        <EmptyState message='No notifications yet' />
      ) : (
        <ul className='space-y-2'>
          {list.map((n) => (
            <li key={n._id}>
              <button type='button' onClick={() => openItem(n)}
                className={`w-full text-left card bg-base-100 shadow p-4 ${n.isRead ? '' : 'border-l-4 border-primary font-semibold'}`}>
                <span>{n.message}</span>
                <span className='block text-xs text-gray-600 font-normal'>{new Date(n.createdAt).toLocaleString()}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default NotificationList;
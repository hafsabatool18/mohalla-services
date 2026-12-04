import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import useFetch from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { greeting } from '../../utils/greeting';
import { getProviderBookings, updateBookingStatus } from '../../services/bookingService';
import { getMyProfile } from '../../services/providerService';
import { getProviderReviews } from '../../services/trustService';
import { ACTION_LABELS, nextActions } from '../../utils/bookingStatus';
import StatusBadge from '../../components/StatusBadge';
import StarRating from '../../components/StarRating';
import FormField from '../../components/FormField';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';

const groups = {
  requests: ['pending'],
  active: ['accepted', 'in_progress'],
  history: ['completed', 'confirmed', 'rejected', 'cancelled'],
};
const tabNames = [['requests', 'Requests'], ['active', 'Active jobs'], ['history', 'History'], ['reviews', 'My reviews']];

const ProviderDashboard = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState('requests');
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  const [saving, setSaving] = useState(false);
  const profile = useFetch(() => getMyProfile(), []);
  const bookings = useFetch(() => getProviderBookings(), []);
  const reviews = useFetch(
    () => (profile.data ? getProviderReviews(profile.data._id) : Promise.resolve([])),
    [profile.data?._id]
  );

  const list = bookings.data || [];
  const count = (k) => list.filter((b) => groups[k].includes(b.status)).length;
  const shown = groups[tab] ? list.filter((b) => groups[tab].includes(b.status)) : [];

  const act = async (b, status, why = '') => {
    setSaving(true);
    try {
      await updateBookingStatus(b._id, status, why);
      toast.success('Booking updated');
      setRejecting(null);
      setReason('');
      bookings.reload();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update booking');
    } finally {
      setSaving(false);
    }
  };

  const submitReject = (e) => {
    e.preventDefault();
    if (!reason.trim()) return setReasonError('Please give a reason');
    setReasonError('');
    act(rejecting, 'rejected', reason.trim());
  };

  if (bookings.loading || profile.loading) return <Loader />;
  const p = profile.data;
  const doneJobs = list.filter((b) => b.status === 'confirmed').length;

  return (
    <div className='space-y-4'>
      <div className='dash-hero dash-hero-provider fade-up'>
        <div className='flex items-center gap-4'>
          <div className='avatar'>{user.name[0]}</div>
          <div>
            <p className='text-sm hero-sub'>{greeting()},</p>
            <h1 className='text-2xl font-bold'>{user.name}</h1>
            <p className='text-sm hero-sub'>{p ? `${p.category.name} \u00B7 ${p.city.name} \u00B7 Rs ${p.price}` : 'Provider'}</p>
          </div>
        </div>
        <div className='flex flex-wrap items-center gap-2'>
          {p && <StatusBadge status={p.verificationStatus} />}
          <Link to='/provider/profile' className='btn btn-light'>&#9999;&#65039; Edit profile</Link>
          <Link to='/profile' className='btn btn-light-outline'>&#128100; My account</Link>
        </div>
      </div>

      {p && p.verificationStatus !== 'approved' && (
        <div className='alert alert-warning' role='status'>
          Your profile is {p.verificationStatus}. You will receive requests after approval. <Link to='/provider/profile' className='link'>View profile</Link>
        </div>
      )}

      <div className='stat-grid fade-up-2'>
        <div className='stat-card stat-amber'><span className='stat-icon'>&#128236;</span><span><span className='stat-num block'>{count('requests')}</span><span className='stat-label'>New requests</span></span></div>
        <div className='stat-card stat-blue'><span className='stat-icon'>&#128295;</span><span><span className='stat-num block'>{count('active')}</span><span className='stat-label'>Active jobs</span></span></div>
        <div className='stat-card stat-green'><span className='stat-icon'>&#9989;</span><span><span className='stat-num block'>{doneJobs}</span><span className='stat-label'>Completed jobs</span></span></div>
        <div className='stat-card stat-purple'><span className='stat-icon'>&#11088;</span><span><span className='stat-num block'>{p?.avgRating || 'New'}</span><span className='stat-label'>Rating</span></span></div>
        <div className='stat-card stat-teal'><span className='stat-icon'>&#128176;</span><span><span className='stat-num block'>Rs {doneJobs * (p?.price || 0)}</span><span className='stat-label'>Est. earnings (jobs x rate)</span></span></div>
      </div>

      <div role='tablist' className='tabs tabs-boxed w-fit max-w-full overflow-x-auto'>
        {tabNames.map(([k, label]) => (
          <button key={k} role='tab' aria-selected={tab === k} onClick={() => setTab(k)}
            className={`tab whitespace-nowrap ${tab === k ? 'tab-active' : ''}`}>{label}</button>
        ))}
      </div>

      {tab === 'reviews' ? (
        reviews.loading ? <Loader /> : (reviews.data || []).length === 0 ? <EmptyState message='No reviews yet' /> : (
          <ul className='space-y-3'>
            {reviews.data.map((r) => (
              <li key={r._id} className='card bg-base-100 shadow p-4'>
                <div className='flex items-center justify-between'><span className='font-medium'>{r.customer.name}</span><StarRating value={r.rating} size='text-base' /></div>
                <p className='text-sm mt-1'>{r.comment}</p>
              </li>
            ))}
          </ul>
        )
      ) : shown.length === 0 ? (
        <EmptyState message='No bookings here yet' />
      ) : (
        <ul className='space-y-3'>
          {shown.map((b) => (
            <li key={b._id} className='card bg-base-100 shadow p-4 space-y-2'>
              <div className='flex items-center justify-between'>
                <h2 className='font-semibold'>{b.customer.name}</h2>
                <StatusBadge status={b.status} />
              </div>
              <p className='text-sm'>{b.problem}</p>
              <p className='text-xs text-gray-600'>{b.address} | {new Date(b.preferredDate).toLocaleString()}</p>
              <div className='flex flex-wrap gap-2'>
                {nextActions(b.status, 'provider').map((a) => (
                  <Button key={a} className='btn-sm' variant={a === 'rejected' ? 'danger' : 'primary'} loading={saving}
                    onClick={() => (a === 'rejected' ? setRejecting(b) : act(b, a))}>{ACTION_LABELS[a]}</Button>
                ))}
                <Link to={`/bookings/${b._id}`} className='btn btn-sm btn-outline'>Details</Link>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={!!rejecting} title='Reject request' onClose={() => { setRejecting(null); setReason(''); setReasonError(''); }}>
        <form onSubmit={submitReject} noValidate className='space-y-3'>
          <FormField as='textarea' label='Reason (required)' name='reason' rows={3} value={reason}
            onChange={(e) => setReason(e.target.value)} error={reasonError} />
          <Button type='submit' variant='danger' loading={saving}>Reject</Button>
        </form>
      </Modal>
    </div>
  );
};

export default ProviderDashboard;

import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import useFetch from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { getBookingById, updateBookingStatus } from '../../services/bookingService';
import { getBookingReview } from '../../services/trustService';
import { ACTION_LABELS, nextActions } from '../../utils/bookingStatus';
import StatusBadge from '../../components/StatusBadge';
import StarRating from '../../components/StarRating';
import ReviewForm from '../../components/ReviewForm';
import FormField from '../../components/FormField';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import ConfirmModal from '../../components/ConfirmModal';
import Loader from '../../components/Loader';

const BookingDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { data: b, loading, error, reload } = useFetch(() => getBookingById(id), [id]);
  const rev = useFetch(() => getBookingReview(id), [id]);
  const [reasonFor, setReasonFor] = useState(null);     // The status requiring a reason.
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmFor, setConfirmFor] = useState(null);   // The status awaiting confirmation.

  const change = async (status, why = '') => {
    setSaving(true);
    try {
      await updateBookingStatus(id, status, why);
      toast.success('Booking updated');
      setReasonFor(null);
      setReason('');
      reload();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update booking');
    } finally {
      setSaving(false);
    }
  };

  // Ask for confirmation before cancelling or rejecting a booking.

  const onAction = (status) => {
  if (status === 'cancelled' || status === 'rejected') setConfirmFor(status);
  else change(status);
};
  const submitReason = (e) => {
    e.preventDefault();
    if (reasonFor === 'rejected' && !reason.trim()) return setReasonError('Please give a reason');
    setReasonError('');
    change(reasonFor, reason.trim());
  };

  if (loading) return <Loader />;
  if (error) return <div className='text-center py-10'><p className='text-error'>{error}</p><Link to='/' className='link'>Back to Home</Link></div>;

  const actor = user.role === 'customer' ? 'customer' : user.role === 'provider' ? 'provider' : null;   // Admins can view but not change booking status.
  const actions = actor ? nextActions(b.status, actor) : [];
  const review = rev.data;

  return (
    <div className='max-w-3xl mx-auto p-4 space-y-4'>
      <div className='card bg-base-100 shadow p-5 space-y-2'>
        <div className='flex items-center justify-between'>
          <h1 className='text-2xl font-bold'>Booking details</h1>
          <StatusBadge status={b.status} />
        </div>
        <p><b>Customer:</b> {b.customer.name}</p>
        <p><b>Provider:</b> {b.provider.user.name} ({b.provider.category.name}, {b.provider.city.name})</p>
        {b.provider.user.phone && <p><b>Provider phone:</b> {b.provider.user.phone}</p>}
        <p><b>Problem:</b> {b.problem}</p>
        <p><b>Address:</b> {b.address}</p>
        <p><b>Preferred time:</b> {new Date(b.preferredDate).toLocaleString()}</p>
        {b.cancelReason && <p><b>Reason:</b> {b.cancelReason}</p>}

        {actions.length > 0 && (
          <div className='flex flex-wrap gap-2 pt-2'>
            {actions.map((a) => (
              <Button key={a} variant={a === 'cancelled' || a === 'rejected' ? 'danger' : 'primary'} loading={saving} onClick={() => onAction(a)}>
                {ACTION_LABELS[a]}
              </Button>
            ))}
          </div>
        )}
        {actor && b.status !== 'pending' && (
          <Link to={`/complaints/new?booking=${b._id}`} className='link text-sm'>Report a problem with this booking</Link>
        )}
      </div>

      <div className='card bg-base-100 shadow p-5'>
        <h2 className='text-lg font-semibold mb-2'>Status history</h2>
        <ul className='space-y-1'>
          {b.statusHistory.map((h, i) => (
            <li key={i} className='flex items-center gap-2 text-sm'>
              <StatusBadge status={h.status} /> <span>{new Date(h.at).toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </div>

      {b.status === 'confirmed' && (
        <div className='card bg-base-100 shadow p-5'>
          <h2 className='text-lg font-semibold mb-2'>Review</h2>
          {review ? (
            <div>
              <StarRating value={review.rating} />
              <p className='text-sm mt-1'>{review.comment}</p>
            </div>
          ) : actor === 'customer' ? (
            <ReviewForm bookingId={b._id} onDone={rev.reload} />
          ) : (
            <p className='text-sm'>No review yet</p>
          )}
        </div>
      )}
      <ConfirmModal
        open={!!confirmFor}
        message={confirmFor === 'rejected' ? 'Do you really want to reject this booking?' : 'Do you really want to cancel this booking?'}
        onCancel={() => setConfirmFor(null)}
        onConfirm={() => { setReasonFor(confirmFor); setConfirmFor(null); }}
      />
      <Modal open={!!reasonFor} title={reasonFor === 'rejected' ? 'Reject booking' : 'Cancel booking'}
        onClose={() => { setReasonFor(null); setReason(''); setReasonError(''); }}>
        <form onSubmit={submitReason} noValidate className='space-y-3'>
          <FormField as='textarea' label={reasonFor === 'rejected' ? 'Reason (required)' : 'Reason (optional)'} name='reason' rows={3}
            value={reason} onChange={(e) => setReason(e.target.value)} error={reasonError} />
          <Button type='submit' variant='danger' loading={saving}>Confirm</Button>
        </form>
      </Modal>
    </div>
  );
};

export default BookingDetail;

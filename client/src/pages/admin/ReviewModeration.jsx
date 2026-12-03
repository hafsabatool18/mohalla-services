import { useState } from 'react';
import toast from 'react-hot-toast';
import useFetch from '../../hooks/useFetch';
import { deleteReview, getAllReviews } from '../../services/trustService';
import StarRating from '../../components/StarRating';
import Button from '../../components/Button';
import ConfirmModal from '../../components/ConfirmModal';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';

const ReviewModeration = () => {
  const { data, loading, error, reload } = useFetch(() => getAllReviews(), []);
  const [target, setTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const remove = async () => {
    setSaving(true);
    try {
      await deleteReview(target._id);
      toast.success('Review deleted');
      reload();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete review');
    } finally {
      setSaving(false);
      setTarget(null);
    }
  };

  const list = data || [];
  return (
    <div className='space-y-4'>
      <h1 className='text-2xl font-bold'>Review moderation</h1>
      {loading ? <Loader /> : error ? <p className='text-error'>{error}</p> : list.length === 0 ? (
        <EmptyState message='No reviews yet' />
      ) : (
        <div className='overflow-x-auto'>
          <table className='table'>
            <thead><tr><th>Provider</th><th>Customer</th><th>Rating</th><th>Comment</th><th></th></tr></thead>
            <tbody>
              {list.map((r) => (
                <tr key={r._id}>
                  <td>{r.provider.name}</td>
                  <td>{r.customer.name}</td>
                  <td><StarRating value={r.rating} size='text-base' /></td>
                  <td>{r.comment}</td>
                  <td><Button variant='danger' className='btn-sm' onClick={() => setTarget(r)}>Delete</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmModal open={!!target} loading={saving} confirmText='Delete' onCancel={() => setTarget(null)} onConfirm={remove}
        message='This review will be removed and the provider rating will be recalculated.' />
    </div>
  );
};

export default ReviewModeration;
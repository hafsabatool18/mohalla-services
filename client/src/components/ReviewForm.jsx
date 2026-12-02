import { useState } from 'react';
import toast from 'react-hot-toast';
import { createReview } from '../services/trustService';
import StarRating from './StarRating';
import FormField from './FormField';
import Button from './Button';

const ReviewForm = ({ bookingId, onDone }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) return setError('Please select a rating');
    setError('');
    setSubmitting(true);
    try {
      await createReview({ bookingId, rating, comment });
      toast.success('Thanks for your review');
      onDone?.();                                  // parent (BookingDetail) review dobara mangwata hai
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className='space-y-3'>
      <div>
        <span className='label-text block mb-1'>Your rating</span>
        <StarRating value={rating} onChange={setRating} size='text-3xl' />
        {error && <p role='alert' className='text-error text-sm mt-1'>{error}</p>}
      </div>
      <FormField as='textarea' label='Comment (optional)' name='comment' rows={3} maxLength={500}
        value={comment} onChange={(e) => setComment(e.target.value)} />
      <Button type='submit' loading={submitting}>Submit review</Button>
    </form>
  );
};

export default ReviewForm;
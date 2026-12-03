import { Link, useNavigate, useParams } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import { getProviderById } from '../../services/providerService';
import { getProviderReviews } from '../../services/trustService';
import StarRating from '../../components/StarRating';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';

const ProviderProfile = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const prov = useFetch(() => getProviderById(id), [id]);
  const revs = useFetch(() => getProviderReviews(id), [id]);

  const handleBook = () => {
    // login nahi to Login par bhejo, login ke baad wapas booking page par
    if (!user) return navigate('/login', { state: { from: { pathname: `/book/${id}` } } });
    navigate(`/book/${id}`);
  };

  if (prov.loading) return <Loader />;
  if (prov.error) {
    return (
      <div className='text-center py-10 space-y-2'>
        <p className='text-error'>{prov.error}</p>
        <Link to='/search' className='link'>Back to search</Link>
      </div>
    );
  }
  const p = prov.data;
  const reviews = revs.data || [];

  return (
    <div className='max-w-3xl mx-auto p-4 space-y-4'>
      <div className='card bg-base-100 shadow p-5 space-y-2'>
        <h1 className='text-2xl font-bold'>{p.user.name}</h1>
        <p>{p.category.name} in {p.city.name}</p>
        <div className='flex items-center gap-2'>
          <StarRating value={p.avgRating} />
          <span>{p.avgRating || 'New'} ({p.reviewCount} reviews)</span>
        </div>
        <p className='font-semibold'>Rs. {p.price} per visit</p>
        <p>{p.description}</p>
        {(!user || user.role === 'customer') && <Button onClick={handleBook} className='w-fit'>Book Now</Button>}
      </div>

      <h2 className='text-xl font-semibold'>Reviews</h2>
      {revs.loading ? <Loader /> : reviews.length === 0 ? (
        <EmptyState message='No reviews yet' />
      ) : (
        <ul className='space-y-3'>
          {reviews.map((r) => (
            <li key={r._id} className='card bg-base-100 shadow p-4'>
              <div className='flex items-center justify-between'>
                <span className='font-medium'>{r.customer.name}</span>
                <StarRating value={r.rating} size='text-base' />
              </div>
              <p className='text-sm mt-1'>{r.comment}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ProviderProfile;
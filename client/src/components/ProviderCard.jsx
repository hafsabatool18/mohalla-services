import { Link } from 'react-router-dom';
import StarRating from './StarRating';

const ProviderCard = ({ provider }) => (
  <article className='card bg-base-100 shadow p-4 space-y-2'>
    <div className='flex items-center gap-3'>
      <div className='w-12 h-12 rounded-full bg-primary text-primary-content flex items-center justify-center text-xl font-bold' aria-hidden='true'>
        {provider.user.name[0]}
      </div>
      <div>
        <h3 className='font-semibold'>{provider.user.name}</h3>
        <p className='text-sm text-gray-600'>{provider.category.name} in {provider.city.name}</p>
      </div>
    </div>
    <div className='flex items-center gap-2'>
      <StarRating value={provider.avgRating} size='text-base' />
      <span className='text-sm'>{provider.avgRating || 'New'} ({provider.reviewCount})</span>
    </div>
    <p className='text-sm line-clamp-2'>{provider.description}</p>
    <div className='flex items-center justify-between'>
      <span className='font-semibold'>Rs. {provider.price} per visit</span>
      <Link to={`/providers/${provider._id}`} className='btn btn-sm btn-primary'>View profile</Link>
    </div>
  </article>
);

export default ProviderCard;

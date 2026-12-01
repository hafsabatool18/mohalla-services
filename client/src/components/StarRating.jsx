const StarRating = ({ value = 0, onChange, size = 'text-xl' }) => (
  <div className='flex gap-0.5' role={onChange ? 'group' : 'img'} aria-label={`Rating ${value} out of 5`}>
    {[1, 2, 3, 4, 5].map((s) =>
      onChange ? (
        <button key={s} type='button' onClick={() => onChange(s)} aria-label={`${s} star${s > 1 ? 's' : ''}`}
          className={`${size} ${s <= value ? 'text-amber-500' : 'text-gray-300'}`}>&#9733;</button>
      ) : (
        <span key={s} aria-hidden='true' className={`${size} ${s <= Math.round(value) ? 'text-amber-500' : 'text-gray-300'}`}>&#9733;</span>
      )
    )}
  </div>
);

export default StarRating;
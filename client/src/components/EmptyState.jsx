const EmptyState = ({ message = 'No items yet', action }) => (
  <div className='text-center py-10 text-gray-600'>
    <p>{message}</p>
    {action}
  </div>
);

export default EmptyState;
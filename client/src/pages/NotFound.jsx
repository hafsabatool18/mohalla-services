// NotFound.jsx
import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className='text-center py-20 space-y-3'>
    <h1 className='text-6xl font-bold text-primary'>404</h1>
    <p className='text-lg'>Sorry, this page does not exist.</p>
    <Link to='/' className='btn btn-primary'>Back to Home</Link>
  </div>
);
export default NotFound;
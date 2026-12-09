import { Route, Routes } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './routes/ProtectedRoute';
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import FAQs from './pages/FAQs';
import NotFound from './pages/NotFound';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ResetPassword from './pages/auth/ResetPassword';
import Profile from './pages/auth/Profile';
import Search from './pages/providers/Search';
import ProviderProfile from './pages/providers/ProviderProfile';
import ProviderRegister from './pages/providers/ProviderRegister';
import ProviderEditProfile from './pages/providers/ProviderEditProfile';
import BookingForm from './pages/booking/BookingForm';
import MyBookings from './pages/booking/MyBookings';
import CustomerDashboard from './pages/customer/CustomerDashboard';
import BookingDetail from './pages/booking/BookingDetail';
import ProviderDashboard from './pages/booking/ProviderDashboard';
import ComplaintForm from './pages/trust/ComplaintForm';
import NotificationList from './pages/trust/NotificationList';
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import VerifyProviders from './pages/admin/VerifyProviders';
import ManageCategoriesCities from './pages/admin/ManageCategoriesCities';
import BookingMonitor from './pages/admin/BookingMonitor';
import ComplaintManagement from './pages/admin/ComplaintManagement';
import ReviewModeration from './pages/admin/ReviewModeration';

const App = () => (
  <Routes>
    <Route element={<MainLayout />}>
      {/* Public routes */}
      <Route path='/' element={<Home />} />
      <Route path='/about' element={<About />} />
      <Route path='/contact' element={<Contact />} />
      <Route path='/help' element={<FAQs />} />
      <Route path='/login' element={<Login />} />
      <Route path='/register' element={<Register />} />
      <Route path='/reset-password/:token?' element={<ResetPassword />} />
      <Route path='/search' element={<Search />} />
      <Route path='/providers/:id' element={<ProviderProfile />} />
      <Route path='/provider/register' element={<ProviderRegister />} />

      {/* Any authenticated user */}
      <Route element={<ProtectedRoute />}>
        <Route path='/profile' element={<Profile />} />
        <Route path='/notifications' element={<NotificationList />} />
        <Route path='/bookings/:id' element={<BookingDetail />} />
        <Route path='/complaints/new' element={<ComplaintForm />} />
      </Route>

      {/* Customer only */}
      <Route element={<ProtectedRoute roles={['customer']} />}>
        <Route path='/book/:providerId' element={<BookingForm />} />
      </Route>
    </Route>

    {/* Provider and admin dashboard layout */}
    <Route element={<DashboardLayout />}>
      <Route element={<ProtectedRoute roles={['customer']} />}>
        <Route path='/dashboard' element={<CustomerDashboard />} />
        <Route path='/bookings' element={<MyBookings />} />
      </Route>
      <Route element={<ProtectedRoute roles={['provider']} />}>
        <Route path='/provider/dashboard' element={<ProviderDashboard />} />
        <Route path='/provider/profile' element={<ProviderEditProfile />} />
      </Route>
      <Route element={<ProtectedRoute roles={['admin']} />}>
        <Route path='/admin' element={<AdminDashboard />} />
        <Route path='/admin/users' element={<UserManagement />} />
        <Route path='/admin/providers' element={<VerifyProviders />} />
        <Route path='/admin/categories' element={<ManageCategoriesCities />} />
        <Route path='/admin/bookings' element={<BookingMonitor />} />
        <Route path='/admin/complaints' element={<ComplaintManagement />} />
        <Route path='/admin/reviews' element={<ReviewModeration />} />
      </Route>
    </Route>

    {/* Show the not-found page for unmatched routes */}
    <Route path='*' element={<NotFound />} />
  </Routes>
);

export default App;

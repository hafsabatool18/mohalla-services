import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardPath } from '../utils/greeting';

const TAGLINE = 'Trusted help, right in your mohalla.';   // yahan apna jumla likh do

const Item = ({ to, icon, children }) => (
  <li><Link to={to}><span className='footer-ico' aria-hidden='true'>{icon}</span>{children}</Link></li>
);

const Footer = () => {
  const { user } = useAuth();
  return (
    <footer className='footer'>
      <div className='footer-inner'>
        <div>
          <div className='footer-brand'><span className='brand-logo'>&#127968;</span>Mohalla Services</div>
          <p className='footer-tagline'>{TAGLINE}</p>
          <p className='footer-text'>Verified plumbers, electricians and more, one tap away.</p>
        </div>

        <div>
          <h4>Explore</h4>
          <ul className='footer-links'>
            <Item to='/' icon='&#127968;'>Home</Item>
            <Item to='/search' icon='&#128269;'>Find a Provider</Item>
            <Item to='/about' icon='&#8505;&#65039;'>About</Item>
          </ul>
        </div>

        <div>
          <h4>Support</h4>
          <ul className='footer-links'>
            <Item to='/contact' icon='&#9993;&#65039;'>Contact</Item>
            <Item to='/help' icon='&#10067;'>Help</Item>
            <Item to='/provider/register' icon='&#128736;&#65039;'>Become a provider</Item>
          </ul>
        </div>

        <div>
          <h4>Account</h4>
          <ul className='footer-links'>
            {user ? (
              <>
                <Item to={dashboardPath[user.role]} icon='&#128202;'>Dashboard</Item>
                <Item to='/profile' icon='&#128100;'>Profile</Item>
                <Item to='/notifications' icon='&#128276;'>Notifications</Item>
              </>
            ) : (
              <>
                <Item to='/login' icon='&#128273;'>Login</Item>
                <Item to='/register' icon='&#128221;'>Register</Item>
              </>
            )}
          </ul>
        </div>
      </div>
      <div className='footer-bottom'>
        &copy; {new Date().getFullYear()} Mohalla Services &middot; Web Frameworks project
      </div>
    </footer>
  );
};

export default Footer;

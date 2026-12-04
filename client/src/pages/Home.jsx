import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import { useAuth } from '../context/AuthContext';
import { getCategories, getCities } from '../services/providerService';
import { dashboardPath } from '../utils/greeting';
import FormField from '../components/FormField';
import Button from '../components/Button';

const steps = [
  { n: 1, icon: '\u{1F50D}', title: 'Search', text: 'Choose a service and your city.' },
  { n: 2, icon: '\u{1F4DD}', title: 'Book', text: 'Send a request to a verified provider.' },
  { n: 3, icon: '\u2B50', title: 'Review', text: 'Confirm the job and rate the provider.' },
];
const emoji = { Plumber: '\u{1F527}', Electrician: '\u26A1', Carpenter: '\u{1FA9A}', Painter: '\u{1F3A8}', 'AC Technician': '\u2744\uFE0F', Cleaner: '\u{1F9F9}' };
const flow = ['Pending', 'Accepted', 'In progress', 'Completed', 'Confirmed'];

const forCustomer = [
  'Search by service and city, then compare price and rating',
  'Send a booking request with your problem, address and date',
  'Track the job: pending, accepted, in progress, completed',
  'See the provider\u2019s phone number once they accept',
  'Confirm the finished job and leave a review',
  'Raise a complaint if something goes wrong',
];
const forProvider = [
  'Register with your CNIC so the admin can verify you',
  'Get booking requests from nearby customers',
  'Accept or reject each request (with a reason)',
  'Update the job: start work, mark completed',
  'Build your name with real ratings and reviews',
  'Watch requests, active jobs and rating on your dashboard',
];
const features = [
  { icon: '\u2705', title: 'Verified providers', text: 'Every provider is checked by an admin before they appear in search.' },
  { icon: '\u{1F4B0}', title: 'Clear prices', text: 'See each provider\u2019s rate up front. No surprises later.' },
  { icon: '\u{1F4CD}', title: 'Status tracking', text: 'Follow every booking from request to confirmation.' },
  { icon: '\u{1F514}', title: 'Instant notifications', text: 'Get alerts when a booking changes, with an unread counter.' },
  { icon: '\u2B50', title: 'Honest reviews', text: 'Only customers with a confirmed job can review, so ratings are real.' },
  { icon: '\u{1F512}', title: 'Privacy first', text: 'The provider\u2019s phone is shared only after they accept your request.' },
];
const adminItems = [
  { icon: '\u{1F6E1}\uFE0F', title: 'Provider verification', text: 'Approve or reject providers after checking their CNIC.' },
  { icon: '\u{1F6A9}', title: 'Complaint handling', text: 'Complaints are reviewed and resolved with a note.' },
  { icon: '\u{1F4DD}', title: 'Review moderation', text: 'Unfair or abusive reviews can be removed.' },
  { icon: '\u{1F3F7}\uFE0F', title: 'Services and cities', text: 'Admins manage which categories and cities are available.' },
];

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('');
  const cats = useFetch(() => getCategories(), []);
  const cts = useFetch(() => getCities(), []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = new URLSearchParams();
    if (category) q.set('category', category);
    if (city) q.set('city', city);
    navigate(`/search?${q}`);                 // Search page par filters pehle se lage
  };

  return (
    <div>
      {/* 1. Hero + search */}
      <section className='hero'>
        <span className='hero-float' style={{ top: '18%', left: '8%' }}>&#128295;</span>
        <span className='hero-float' style={{ top: '55%', left: '4%' }}>&#9889;</span>
        <span className='hero-float' style={{ top: '20%', right: '7%' }}>&#127912;</span>
        <span className='hero-float' style={{ top: '58%', right: '5%' }}>&#10052;&#65039;</span>
        <div className='hero-inner'>
          <span className='hero-pill fade-up'>&#127968; Your neighbourhood, your trusted experts</span>
          <h1 className='fade-up-2'>Find trusted plumbers, electricians and more near you</h1>
          <p className='hero-sub fade-up-2'>Verified providers, clear prices and real reviews.</p>
          <div className='hero-chips fade-up-3'>
            <span className='hero-chip'>&#9989; Verified</span>
            <span className='hero-chip'>&#128176; Clear prices</span>
            <span className='hero-chip'>&#11088; Real reviews</span>
          </div>
          <form onSubmit={handleSearch} className='hero-search fade-up-3 bg-base-100 text-base-content rounded-lg p-4 grid gap-3 md:grid-cols-3 text-left'>
            <FormField as='select' label='Service' name='category' value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value=''>All services</option>
              {(cats.data || []).map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </FormField>
            <FormField as='select' label='City' name='city' value={city} onChange={(e) => setCity(e.target.value)}>
              <option value=''>All cities</option>
              {(cts.data || []).map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </FormField>
            <div className='flex items-end'><Button type='submit' className='w-full'>Search</Button></div>
          </form>
          {user && <p className='mt-6'><Link to={dashboardPath[user.role]} className='btn btn-light'>&#128202; Go to my dashboard</Link></p>}
        </div>
      </section>

      {/* 2. Popular services */}
      {(cats.data || []).length > 0 && (
        <section className='section'>
          <p className='eyebrow'>Services</p>
          <h2 className='section-title'>What do you need help with?</h2>
          <p className='section-sub'>Pick a service and see verified providers right away.</p>
          <div className='service-grid'>
            {cats.data.map((c) => (
              <Link key={c._id} to={`/search?category=${c._id}`} className='service-card'>
                <span className='service-emoji'>{emoji[c.name] || '\u{1F6E0}\uFE0F'}</span>{c.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 3. How it works */}
      <section className='section-alt'>
        <div className='section'>
          <p className='eyebrow'>How it works</p>
          <h2 className='section-title'>Three simple steps</h2>
          <p className='section-sub'>From a broken tap to a happy review in minutes.</p>
          <div className='step-grid'>
            {steps.map((s) => (
              <div key={s.n} className='step-card'>
                <span className='step-num'>{s.n}</span>
                <div className='step-icon'>{s.icon}</div>
                <h3 className='font-semibold text-lg'>{s.title}</h3>
                <p className='text-sm text-gray-600'>{s.text}</p>
              </div>
            ))}
          </div>
          <div className='flow' aria-label='Booking stages'>
            {flow.map((f, i) => (
              <span key={f} className='flex items-center gap-2'>
                <span className='flow-chip'>{f}</span>{i < flow.length - 1 && <span className='flow-arrow'>&rarr;</span>}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Customer side vs provider side */}
      <section className='section'>
        <p className='eyebrow'>Two sides, one app</p>
        <h2 className='section-title'>Made for customers and providers</h2>
        <p className='section-sub'>Here is what you can do, depending on who you are.</p>
        <div className='split'>
          <div className='panel'>
            <h3>&#129489; For customers</h3>
            <p className='panel-intro'>Get your home problems solved without the phone-call hassle.</p>
            <ul className='ticks'>{forCustomer.map((t) => <li key={t}>{t}</li>)}</ul>
            {!user && <Link to='/register' className='btn btn-primary mt-3'>Create customer account</Link>}
          </div>
          <div className='panel panel-provider'>
            <h3>&#128119; For service providers</h3>
            <p className='panel-intro'>Reach more customers and grow your reputation.</p>
            <ul className='ticks'>{forProvider.map((t) => <li key={t}>{t}</li>)}</ul>
            {!user && <Link to='/provider/register' className='btn btn-primary mt-3'>Join as a provider</Link>}
          </div>
        </div>
      </section>

      {/* 5. Why this app */}
      <section className='section-alt'>
        <div className='section'>
          <p className='eyebrow'>Why Mohalla Services</p>
          <h2 className='section-title'>Built on trust</h2>
          <p className='section-sub'>Features that make hiring someone for your home feel safe.</p>
          <div className='feature-grid'>
            {features.map((f) => (
              <div key={f.title} className='feature-card'>
                <div className='feature-ico'>{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Admin side */}
      <section className='admin-band'>
        <div className='section'>
          <p className='eyebrow'>Behind the scenes</p>
          <h2 className='section-title'>A platform that is looked after</h2>
          <p className='section-sub'>An admin team keeps everything fair and safe for everyone.</p>
          <div className='feature-grid'>
            {adminItems.map((a) => (
              <div key={a.title} className='admin-item'>
                <span className='quick-emoji'>{a.icon}</span>
                <h3>{a.title}</h3>
                <p>{a.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Call to action */}
      <section className='section'>
        <div className='cta'>
          <h2>Ready to get started?</h2>
          <p className='hero-sub'>Book a trusted provider today, or start earning with your skills.</p>
          <div className='cta-actions'>
            {user ? (
              <Link to={dashboardPath[user.role]} className='btn btn-light'>Go to my dashboard</Link>
            ) : (
              <>
                <Link to='/register' className='btn btn-light'>Get started</Link>
                <Link to='/provider/register' className='btn btn-light-outline'>Join as a provider</Link>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

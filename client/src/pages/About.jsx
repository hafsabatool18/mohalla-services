import { Link } from 'react-router-dom';

const features = [
  { icon: '\u2705', title: 'Verified providers', text: 'Every provider is checked by an admin before they appear in search.' },
  { icon: '\u{1F4B0}', title: 'Clear prices', text: 'See each provider\u2019s rate up front. No surprises later.' },
  { icon: '\u{1F4CD}', title: 'Status tracking', text: 'Follow every booking from request to confirmation.' },
  { icon: '\u{1F514}', title: 'Instant notifications', text: 'Get alerts when a booking changes, with an unread counter.' },
  { icon: '\u2B50', title: 'Honest reviews', text: 'Only customers with a confirmed job can review, so ratings are real.' },
  { icon: '\u{1F512}', title: 'Privacy first', text: 'The provider\u2019s phone is shared only after they accept your request.' },
];

const About = () => (
  <div className='about-basic-page'>
    <section className='about-why'>
      <p className='about-label'>WHY MOHALLA SERVICES</p>
      <h1>Built on trust</h1>
      <p className='about-why-intro'>Features that make hiring someone for your home feel safe.</p>
      <div className='about-why-grid'>
        {features.map((feature) => (
          <div key={feature.title} className='about-why-card'>
            <span className='about-why-icon' aria-hidden='true'>{feature.icon}</span>
            <h2>{feature.title}</h2>
            <p>{feature.text}</p>
          </div>
        ))}
      </div>
    </section>

    <section className='about-mission-vision'>
      <h2>Mission &amp; Vision</h2>
      <div className='about-cards'>
        <div className='about-card about-card-green'>
          <span className='about-card-icon' aria-hidden='true'>✓</span>
          <h3>Our Mission</h3>
          <p>Connect people who need home services with skilled local professionals through a simple way to discover and request help.</p>
        </div>
        <div className='about-card about-card-cream'>
          <span className='about-card-icon' aria-hidden='true'>⌂</span>
          <h3>Our Vision</h3>
          <p>Help neighbourhoods feel more connected by making it easier to find local skills and share services with the people nearby.</p>
        </div>
      </div>
    </section>

    <section className='about-community'>
      <div className='about-community-text'>
        <p className='about-label'>OUR COMMUNITY</p>
        <h2>Local help starts with a connection.</h2>
        <p>Mohalla Services helps customers discover skilled professionals in their city and gives providers a place to share their services. It brings people looking for help and people ready to offer their skills a little closer together.</p>
      </div>
    </section>

    <section className='about-basic-cta'>
      <div>
        <h2>Explore Services</h2>
        <p>Discover services available in your neighborhood.</p>
      </div>
      <Link to='/search' className='about-basic-cta-button'>Explore Services <span aria-hidden='true'>→</span></Link>
    </section>
  </div>
);

export default About;

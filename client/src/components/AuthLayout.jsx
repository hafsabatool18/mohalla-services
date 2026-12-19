const customerContent = {
  tagline: 'Find trusted help for the jobs that matter at home.',
  points: ['Browse nearby service providers', 'Compare prices and real reviews', 'Book with confidence'],
  noteTitle: 'The right help, close to home.',
  note: 'Discover local professionals for everyday repairs and home services.',
  detailTitle: 'A simpler way to get help',
  detailIntro: 'Mohalla Services makes it easier to find dependable help in your own area.',
  details: [
    ['Find nearby providers', 'Explore local skills for the service you need.'],
    ['Make an informed choice', 'Review prices, profiles and customer feedback.'],
    ['Keep it local', 'Connect with professionals serving your community.'],
  ],
};

const providerContent = {
  tagline: 'Turn your skills into trusted local service.',
  points: ['Showcase your service and experience', 'Set your trade, city and visit price', 'Build trust with customer reviews', 'Help nearby customers find your work'],
  noteTitle: 'Grow your local service.',
  note: 'Create a clear profile so people nearby can understand what you offer, where you work and how to get started.',
  detailTitle: 'Your skills deserve to be found',
  detailIntro: 'Mohalla Services helps independent professionals present their work and connect with customers in their own community.',
  details: [
    ['Tell customers what you do', 'Choose your trade and city, set a visit price and describe your service.'],
    ['Build trust from the start', 'Complete identity verification so customers can feel more confident choosing you.'],
    ['Be easier to discover', 'A complete profile helps nearby customers understand your skills and reach out.'],
    ['Grow through good work', 'Great service can lead to positive reviews and stronger word of mouth in your area.'],
    ['Keep your profile up to date', 'Refresh your services and details so customers always see accurate information.'],
  ],
};

const AuthLayout = ({ title, subtitle, children, audience = 'login' }) => {
  const content = audience === 'provider' ? providerContent : customerContent;
  return (
  <div className={`auth-page auth-page-${audience}`} data-auth-page>
    <aside className='auth-side'>
      <div>
        <p className='auth-tagline'>{audience === 'login' ? 'Find trusted plumbers, electricians and more near you' : content.tagline}</p>
        <ul className='auth-points'>
          {(audience === 'login' ? ['Verified providers', 'Clear prices', 'Real reviews'] : content.points).map((p) => (
            <li key={p}><span className='auth-tick' aria-hidden='true'>&#10003;</span>{p}</li>
          ))}
        </ul>
      </div>
      <div className='auth-side-note'>
        <span className='auth-note-icon' aria-hidden='true'>&#127968;</span>
        <p className='auth-side-note-title'>{audience === 'login' ? 'Good work starts nearby.' : content.noteTitle}</p>
        <p>{audience === 'login' ? 'Find trusted local help or grow your service with customers in your own community.' : content.note}</p>
      </div>
      {audience !== 'login' && <div className='auth-side-details'>
        <p className='auth-side-details-title'>{content.detailTitle}</p>
        <p>{content.detailIntro}</p>
        <div className='auth-detail-grid'>
          {content.details.map(([heading, description]) => (
            <div key={heading}><strong>{heading}</strong><span>{description}</span></div>
          ))}
        </div>
      </div>}
      <p className='auth-foot'>Trusted help, right in your mohalla.</p>
    </aside>
    <section className='auth-main'>
      <div className='auth-card fade-up'>
        <h1 className='auth-title'>{title}</h1>
        <p className='auth-subtitle'>{subtitle}</p>
        {children}
      </div>
    </section>
  </div>
  );
};

export default AuthLayout;

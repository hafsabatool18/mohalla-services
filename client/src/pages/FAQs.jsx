import { Link } from 'react-router-dom';

const faqs = [
  { q: 'How do I book a provider?', a: 'Search for a service, open a provider profile and click Book Now.' },
  { q: 'Can I cancel a booking?', a: 'Yes, while it is still pending. After the provider accepts, file a complaint if there is a problem.' },
  { q: 'When can I see the provider phone number?', a: 'After the provider accepts your booking.' },
  { q: 'How is payment done?', a: 'Payment is settled directly between you and the provider.' },
];

const FAQs = () => (
  <div className='faqs-page'>
    <section className='faqs-accordion' aria-label='Frequently asked questions'>
      {faqs.map((faq) => (
        <details key={faq.q}>
          <summary>{faq.q}</summary>
          <p>{faq.a}</p>
        </details>
      ))}
    </section>

    <section className='faqs-contact'>
      <h1>Still have questions?</h1>
      <p>We&apos;re here to help you with your Mohalla Services experience.</p>
      <Link to='/contact' className='faqs-contact-button'>Contact Us</Link>
    </section>
  </div>
);

export default FAQs;

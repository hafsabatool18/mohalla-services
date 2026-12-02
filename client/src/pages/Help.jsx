// Help.jsx (details/summary: browser ka apna accordion, keyboard se bhi chalta hai)
const faqs = [
  { q: 'How do I book a provider?', a: 'Search for a service, open a provider profile and click Book Now.' },
  { q: 'Can I cancel a booking?', a: 'Yes, while it is still pending. After the provider accepts, file a complaint if there is a problem.' },
  { q: 'When can I see the provider phone number?', a: 'After the provider accepts your booking.' },
  { q: 'How is payment done?', a: 'Payment is settled directly between you and the provider.' },
];

const Help = () => (
  <div className='max-w-3xl mx-auto p-6 space-y-3'>
    <h1 className='text-2xl font-bold mb-2'>Help</h1>
    {faqs.map((f, i) => (
      <details key={f.q} open={i === 0}>
        <summary>{f.q}</summary>
        <p>{f.a}</p>
      </details>
    ))}
  </div>
);
export default Help;
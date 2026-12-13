
const BASE = process.env.API_URL || 'http://localhost:5000/api';
let passed = 0;
let failed = 0;

const call = async (method, path, { token, body } = {}) => {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, ...json };
};

const check = (label, condition) => {
  if (condition) {
    passed += 1;
    console.log(`PASS ${label}`);
  } else {
    failed += 1;
    console.log(`FAIL ${label}`);
  }
};

const loginAs = async (email) => (await call('POST', '/auth/login', { body: { email, password: '123456' } })).data.token;
const future = (days) => new Date(Date.now() + days * 86400000).toISOString();

const run = async () => {
  check('health: server is up', (await call('GET', '/health')).status === 200);

  
  const wrong = await call('POST', '/auth/login', { body: { email: 'customer@mohalla.pk', password: 'wrong' } });
  check('auth: wrong password gives 401', wrong.status === 401 && wrong.message === 'Invalid email or password');
  const blocked = await call('POST', '/auth/login', { body: { email: 'kamran@mohalla.pk', password: '123456' } });
  check('auth: deactivated user gets 403', blocked.status === 403);
  check('auth: me without token gives 401', (await call('GET', '/auth/me')).status === 401);

  const admin = await loginAs('admin@mohalla.pk');
  const customer = await loginAs('customer@mohalla.pk');
  const provider = await loginAs('provider@mohalla.pk');
  const usman = await loginAs('usman@mohalla.pk');

  const me = await call('GET', '/auth/me', { token: customer });
  check('auth: me returns user without password', me.status === 200 && me.data.role === 'customer' && !('password' in me.data));
  check('users: customer cannot open admin route', (await call('GET', '/users', { token: customer })).status === 403);
  const users = await call('GET', '/users', { token: admin });
  check('users: admin sees the users', users.status === 200 && users.data.total >= 7);

  const email = `smoke${Date.now()}@example.com`;
  const person = { name: 'Smoke Tester', email, password: 'secret1', phone: '03001234567' };
  const reg = await call('POST', '/auth/register', { body: person });
  check('auth: register gives token and customer role', reg.status === 201 && !!reg.data.token && reg.data.user.role === 'customer');
  const again = await call('POST', '/auth/register', { body: person });
  check('auth: duplicate email gives 409', again.status === 409 && again.message === 'Email already registered');
  const sneaky = await call('POST', '/auth/register', { body: { ...person, email: `s${Date.now()}@example.com`, role: 'admin' } });
  check('auth: role sent in body is ignored', sneaky.status === 201 && sneaky.data.user.role === 'customer');

  
  const cats = await call('GET', '/categories');
  check('catalog: public sees 5 active categories', cats.status === 200 && cats.data.length === 5);
  const allCats = await call('GET', '/categories?all=true', { token: admin });
  check('catalog: admin sees all 6 categories', allCats.data.length === 6);
  check('catalog: duplicate name in other case gives 409', (await call('POST', '/categories', { token: admin, body: { name: 'plumber' } })).status === 409);
  check('catalog: customer cannot add category', (await call('POST', '/cities', { token: customer, body: { name: 'Multan' } })).status === 403);

  
  const list = await call('GET', '/providers');
  check('providers: 2 approved providers are public', list.status === 200 && list.data.total === 2);
  check('providers: CNIC is hidden in public list', !('cnicNumber' in list.data.providers[0]) && !('cnicImage' in list.data.providers[0]));
  const pending = await call('GET', '/providers/admin/list?status=pending', { token: admin });
  check('providers: admin sees 1 pending provider', pending.status === 200 && pending.data.length === 1);
  check('providers: pending profile is not public', (await call('GET', `/providers/${pending.data[0]._id}`)).status === 404);
  const mine = await call('GET', '/providers/me', { token: provider });
  check('providers: provider sees own CNIC', mine.status === 200 && !!mine.data.cnicNumber);
  check('providers: reject without reason gives 400', (await call('PATCH', `/providers/${pending.data[0]._id}/reject`, { token: admin, body: {} })).status === 400);
  check('providers: admin approves', (await call('PATCH', `/providers/${pending.data[0]._id}/approve`, { token: admin })).status === 200);
  check('providers: approved provider appears in search', (await call('GET', '/providers')).data.total === 3);

  
  const bilal = list.data.providers.find((p) => p.user.name === 'Bilal Ahmed');
  const form = { providerId: bilal._id, problem: 'Kitchen sink is leaking badly', address: 'Street 5, Rawalpindi' };
  check('bookings: past date gives 400', (await call('POST', '/bookings', { token: customer, body: { ...form, preferredDate: '2020-01-01T10:00:00Z' } })).status === 400);
  check('bookings: provider cannot create a booking', (await call('POST', '/bookings', { token: provider, body: form })).status === 403);
  const created = await call('POST', '/bookings', { token: customer, body: { ...form, preferredDate: future(3) } });
  check('bookings: customer creates a pending booking', created.status === 201 && created.data.status === 'pending');
  const id = created.data._id;

  const hidden = await call('GET', `/bookings/${id}`, { token: customer });
  check('bookings: provider phone hidden until accepted', hidden.status === 200 && !('phone' in hidden.data.provider.user));
  check('bookings: customer cannot accept', (await call('PATCH', `/bookings/${id}/status`, { token: customer, body: { status: 'accepted' } })).status === 400);
  const accepted = await call('PATCH', `/bookings/${id}/status`, { token: provider, body: { status: 'accepted' } });
  check('bookings: provider accepts', accepted.status === 200 && accepted.data.status === 'accepted' && accepted.data.statusHistory.length === 2);
  check('bookings: customer cannot cancel after accept', (await call('PATCH', `/bookings/${id}/status`, { token: customer, body: { status: 'cancelled' } })).status === 400);
  const shown = await call('GET', `/bookings/${id}`, { token: customer });
  check('bookings: provider phone visible after accept', !!shown.data.provider.user.phone);
  check('bookings: another provider gets 403', (await call('GET', `/bookings/${id}`, { token: usman })).status === 403);
  const adminList = await call('GET', '/bookings/admin/all?status=accepted', { token: admin });
  check('bookings: admin list filters by status', adminList.status === 200 && adminList.data.every((b) => b.status === 'accepted'));

  
  const unread = await call('GET', '/notifications/unread-count', { token: provider });
  check('notifications: provider has unread ones', unread.status === 200 && unread.data.count >= 2);
  await call('PATCH', '/notifications/read-all', { token: provider });
  check('notifications: read-all makes count 0', (await call('GET', '/notifications/unread-count', { token: provider })).data.count === 0);

  
  const confirmed = await call('GET', '/bookings/my?status=confirmed', { token: customer });
  let target = null;
  for (const b of confirmed.data) {
    const found = await call('GET', `/reviews/booking/${b._id}`, { token: customer });
    if (found.data === null) {
      target = b;
      break;
    }
  }
  check('reviews: a confirmed booking without review exists', !!target);
  check('reviews: cannot review before confirmed', (await call('POST', '/reviews', { token: customer, body: { bookingId: id, rating: 5, comment: 'Too early' } })).status === 400);
  check('reviews: rating 7 gives 400', (await call('POST', '/reviews', { token: customer, body: { bookingId: target._id, rating: 7, comment: 'x' } })).status === 400);
  const review = await call('POST', '/reviews', { token: customer, body: { bookingId: target._id, rating: 5, comment: 'Great work' } });
  check('reviews: customer reviews a confirmed booking', review.status === 201);
  check('reviews: second review on same booking gives 409', (await call('POST', '/reviews', { token: customer, body: { bookingId: target._id, rating: 4, comment: 'Again' } })).status === 409);
  const after = await call('GET', `/providers/${target.provider._id}`);
  check('reviews: provider rating is recalculated', after.data.reviewCount === 2 && after.data.avgRating === 4.5);

  
  const complaint = await call('POST', '/complaints', { token: customer, body: { bookingId: id, subject: 'Late arrival', description: 'The provider arrived two hours late.' } });
  check('complaints: customer files a complaint', complaint.status === 201 && complaint.data.status === 'open');
  const noNote = await call('PATCH', `/complaints/${complaint.data._id}`, { token: admin, body: { status: 'resolved', resolutionNote: '' } });
  check('complaints: resolving without a note gives 400', noNote.status === 400);
  const resolved = await call('PATCH', `/complaints/${complaint.data._id}`, { token: admin, body: { status: 'resolved', resolutionNote: 'Spoke to the provider' } });
  check('complaints: admin resolves with a note', resolved.status === 200 && resolved.data.status === 'resolved');

  const stats = await call('GET', '/admin/stats', { token: admin });
  const keys = ['totalCustomers', 'totalProviders', 'pendingVerifications', 'openComplaints', 'totalReviews', 'bookingsByStatus', 'recentBookings'];
  check('admin: stats have all the keys', stats.status === 200 && keys.every((k) => k in stats.data));

  console.log(`${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
};

run().catch((err) => {
  console.error('Smoke test crashed (is the server running?):', err.message);
  process.exit(1);
});
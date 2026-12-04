// Return a time-appropriate greeting for the dashboards.
export const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

// Map each account role to its dashboard route.
export const dashboardPath = { customer: '/dashboard', provider: '/provider/dashboard', admin: '/admin' };

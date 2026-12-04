// subah / dopahar / shaam ke hisaab se salam, teeno dashboards mein use hota hai
export const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

// har role ka apna dashboard (login, footer, profile sab yahin se lete hain)
export const dashboardPath = { customer: '/dashboard', provider: '/provider/dashboard', admin: '/admin' };

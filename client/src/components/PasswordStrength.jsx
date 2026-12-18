const labels = ['Too short', 'Weak', 'Okay', 'Strong'];

const score = (v) => {
  if (v.length >= 10 && /\d/.test(v) && /[A-Z]/.test(v) && /[^A-Za-z0-9]/.test(v)) return 3;
  if (v.length >= 8 && /\d/.test(v)) return 2;
  if (v.length >= 6) return 1;
  return 0;
};

// Only a hint for the user. The real rule (at least 6 characters) stays in the form validation.
const PasswordStrength = ({ value }) => {
  if (!value) return null;
  const s = score(value);
  return (
    <div className={`strength s${s}`} role='status' aria-live='polite'>
      <div className='strength-bars' aria-hidden='true'><span /><span /><span /></div>
      <span className='strength-label'>{labels[s]}</span>
    </div>
  );
};

export default PasswordStrength;
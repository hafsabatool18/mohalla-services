import { useState } from 'react';
import { applyTheme, getInitialTheme } from '../utils/theme';

const ThemeToggle = () => {
  const [theme, setTheme] = useState(getInitialTheme);
  const dark = theme === 'dark';

  const toggle = () => {
    const next = dark ? 'light' : 'dark';
    setTheme(next);
    applyTheme(next, true);
  };

  return (
    <button type='button' onClick={toggle} className='btn btn-ghost btn-circle'
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}>
      <span aria-hidden='true'>{dark ? '\u2600\uFE0F' : '\u{1F319}'}</span>
    </button>
  );
};

export default ThemeToggle;
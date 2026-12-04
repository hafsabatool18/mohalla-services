// Store the selected color theme in browser storage.
const KEY = 'theme';

export const getInitialTheme = () => {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch { /* Use the light theme when storage is unavailable. */ }
  return 'light';
};

// Apply the theme to the document and optionally save the choice.
export const applyTheme = (theme, save = false) => {
  document.documentElement.setAttribute('data-theme', theme);
  if (!save) return;
  try { localStorage.setItem(KEY, theme); } catch { /* ignore */ }
};

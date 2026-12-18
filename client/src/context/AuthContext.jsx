import { createContext, useContext, useEffect, useState } from 'react';
import { getMe, loginUser, registerUser } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore the signed-in user from the saved token after a page refresh.
  useEffect(() => {
    if (!localStorage.getItem('token')) { setLoading(false); return; }
    getMe()
      .then(setUser)
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false));
  }, []);

  const saveAuth = ({ token, user }) => {
    localStorage.setItem('token', token);
    setUser(user);
    return user;
  };
  const login = async (email, password, config) => saveAuth(await loginUser(email, password, config));
  const register = async (form) => saveAuth(await registerUser(form));
  const logout = () => { localStorage.removeItem('token'); setUser(null); };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, saveAuth, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

// Read the authentication context from any component.
export const useAuth = () => useContext(AuthContext);

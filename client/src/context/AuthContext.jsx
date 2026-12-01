import { createContext, useContext, useEffect, useState } from 'react';
import { getMe, loginUser, registerUser } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // page refresh par token se user dobara laana (login state localStorage se)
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
  const login = async (email, password) => saveAuth(await loginUser(email, password));
  const register = async (form) => saveAuth(await registerUser(form));
  const logout = () => { localStorage.removeItem('token'); setUser(null); };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, saveAuth, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

// custom hook: kisi bhi component mein const { user } = useAuth()
export const useAuth = () => useContext(AuthContext);
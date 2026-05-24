import { createContext, useContext, useState } from 'react';

// Temp users store (in-memory, resets on refresh)
const DEMO_USERS = [
  { id: 1, name: 'Demo User', email: 'demo@moodlift.com', password: 'demo123' },
];

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = sessionStorage.getItem('ml_user');
      return stored ? JSON.parse(stored) : null;
    } catch { return null; }
  });
  const [users, setUsers] = useState(DEMO_USERS);

  const login = async (email, password) => {
    await delay(600); // simulate network
    const found = users.find(u => u.email === email && u.password === password);
    if (!found) throw new Error('Invalid email or password');
    const { password: _, ...safe } = found;
    setUser(safe);
    sessionStorage.setItem('ml_user', JSON.stringify(safe));
  };

  const register = async (name, email, password) => {
    await delay(700);
    if (users.find(u => u.email === email)) throw new Error('Email already registered');
    if (password.length < 6) throw new Error('Password must be at least 6 characters');
    const newUser = { id: Date.now(), name, email, password };
    setUsers(prev => [...prev, newUser]);
    const { password: _, ...safe } = newUser;
    setUser(safe);
    sessionStorage.setItem('ml_user', JSON.stringify(safe));
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('ml_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

const delay = (ms) => new Promise(r => setTimeout(r, ms));

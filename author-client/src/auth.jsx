import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  getToken, setToken, clearToken, setUnauthorizedHandler, login as apiLogin,
} from './api.js';

const AuthContext = createContext(null);

// Reads the token's payload. This is only for the UI. The server is what really enforces access.
function decode(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

function isValidAuthorToken(token) {
  const payload = token ? decode(token) : null;
  return Boolean(payload) && payload.role === 'AUTHOR' && payload.exp * 1000 > Date.now();
}

export function AuthProvider({ children }) {
  const [authed, setAuthed] = useState(() => isValidAuthorToken(getToken()));

  const logout = useCallback(() => {
    clearToken();
    setAuthed(false);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
  }, [logout]);

  async function login(email, password) {
    const { token } = await apiLogin(email, password);
    if (!isValidAuthorToken(token)) {
      throw new Error('This account is not an author account.');
    }
    setToken(token);
    setAuthed(true);
  }

  return (
    <AuthContext.Provider value={{ authed, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
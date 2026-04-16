const AUTH_KEY = 'ai_hotspot_auth';
const CREDENTIALS = { username: 'admin', password: 'admin2024' };

export const login = (username: string, password: string): boolean => {
  if (username === CREDENTIALS.username && password === CREDENTIALS.password) {
    localStorage.setItem(AUTH_KEY, '1');
    return true;
  }
  return false;
};

export const logout = () => localStorage.removeItem(AUTH_KEY);
export const isLoggedIn = () => localStorage.getItem(AUTH_KEY) === '1';

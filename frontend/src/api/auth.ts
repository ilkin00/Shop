import api from './index';

export interface LoginData {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  password_confirm: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
}

// API'dan gelen user objesi için interface
export interface User {
  id: string;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_vendor: boolean;
  phone: string;
  date_joined: string;
  last_login: string;
}

// Auth response için interface
export interface AuthResponse {
  access: string;
  refresh: string;
  user: User; // User interface'ini kullan
}

export const authAPI = {
  register: (data: RegisterData) => api.post<AuthResponse>('/register/', data),
  login: (data: LoginData) => api.post<AuthResponse>('/login/', data),
  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  },
  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },
  updateUserInStorage: (user: User) => {
    localStorage.setItem('user', JSON.stringify(user));
  },
};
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
  // Sadece API'dan gelen alanları ekleyin
}

export interface UserUpdateData {
  first_name?: string;
  last_name?: string;
  phone?: string;
  email?: string;
}
export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export const login = async (email: string, password: string): Promise<AuthResponse> => {
  await new Promise(resolve => setTimeout(resolve, 1000));

  if (email === 'admin@delivery.com' && password === 'password') {
    return {
      user: { id: 1, name: 'مدير النظام', email: 'admin@delivery.com', role: 'admin' },
      token: 'fake_jwt_token_from_laravel_12345'
    };
  }

  throw new Error('بيانات الدخول غير صحيحة');
};
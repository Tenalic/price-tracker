import api, { USE_MOCKS, delay } from '../../services/api';
import { mockDb } from '../../services/mockDb';
import type { LoginResponse, User } from '../../types/index';

export const authService = {
  async register(email: string, password: string, username: string): Promise<LoginResponse> {
    if (USE_MOCKS) {
      await delay();
      return mockDb.register(email, password, username);
    }
    
    const response = await api.post<LoginResponse>('/auth/register', {
      email,
      password,
      username,
    });
    return response.data;
  },

  async login(email: string, password: string): Promise<LoginResponse> {
    if (USE_MOCKS) {
      await delay();
      return mockDb.login(email, password);
    }

    const response = await api.post<LoginResponse>('/auth/login', {
      email,
      password,
    });
    return response.data;
  },

  async getMe(): Promise<User> {
    if (USE_MOCKS) {
      await delay(200);
      const user = mockDb.getCurrentUser();
      if (!user) throw new Error('Non connecté');
      return user;
    }

    const response = await api.get<User>('/auth/me');
    return response.data;
  },
};
export default authService;

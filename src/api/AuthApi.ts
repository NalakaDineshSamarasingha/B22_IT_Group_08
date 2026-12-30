import { ApiClient, ApiResult } from './ApiClient';

export interface LoginData {
  token: string;
  expiresAt: string;
  user: { id: number; username: string; fullName: string };
}

export class AuthApi {
  constructor(private readonly api: ApiClient) {}

  adminLogin(username: string, password: string): Promise<ApiResult<LoginData>> {
    return this.api.send('POST', '/api/admin/auth/login', { username, password });
  }

  clientLogin(username: string, password: string): Promise<ApiResult<LoginData>> {
    return this.api.send('POST', '/api/client/public/auth/login', { username, password });
  }
}

import { ApiClient } from './ApiClient';

export interface User {
  id: number;
  username: string;
  fullName: string;
  email: string;
  role: 'ADMIN' | 'CLIENT';
  status: 'ACTIVE' | 'INACTIVE';
  registeredAt: string;
}

/** Admin User APIs (SRS 6.6). */
export class UserApi {
  private readonly path = '/api/admin/users';

  constructor(private readonly api: ApiClient) {}

  list(query = '') {
    return this.api.send('GET', this.path + query);
  }

  activate(id: number) {
    return this.api.send<User>('PATCH', `${this.path}/${id}/activate`);
  }

  deactivate(id: number) {
    return this.api.send<User>('PATCH', `${this.path}/${id}/deactivate`);
  }

  async find(username: string): Promise<User | undefined> {
    const data = await this.api.sendOk('GET', `${this.path}?search=${encodeURIComponent(username)}&size=100`);
    return data.content.find((user: User) => user.username === username);
  }

  /** Brings a user to the wanted status, whatever it is now. */
  async setStatus(username: string, status: User['status']): Promise<void> {
    const user = await this.find(username);
    if (!user) throw new Error(`User "${username}" does not exist`);
    if (user.status !== status) {
      await this.api.sendOk('PATCH', `${this.path}/${user.id}/${status === 'ACTIVE' ? 'activate' : 'deactivate'}`);
    }
  }
}

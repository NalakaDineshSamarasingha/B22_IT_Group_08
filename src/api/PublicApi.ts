import { Account } from '../data/accounts';
import { ApiClient } from './ApiClient';

/** Client Public APIs: registration and the plant catalog (SRS 7.2 - 7.4). */
export class PublicApi {
  constructor(private readonly api: ApiClient) {}

  /** `changes` replaces or adds fields, e.g. a different confirmPassword. */
  register(account: Account, changes: Record<string, unknown> = {}) {
    return this.api.send('POST', '/api/client/public/auth/register',
      { ...account, confirmPassword: account.password, ...changes });
  }

  plants(query = '') {
    return this.api.send('GET', `/api/client/public/plants${query}`);
  }

  plant(id: number) {
    return this.api.send('GET', `/api/client/public/plants/${id}`);
  }

  categories() {
    return this.api.send('GET', '/api/client/public/categories');
  }
}

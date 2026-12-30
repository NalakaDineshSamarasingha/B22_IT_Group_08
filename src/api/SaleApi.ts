import { ApiClient } from './ApiClient';

export interface SaleInput {
  plantId: number;
  quantity: unknown;
}

/** Admin Sales APIs (SRS 6.5). */
export class SaleApi {
  private readonly path = '/api/admin/sales';

  constructor(private readonly api: ApiClient) {}

  sell(input: SaleInput) {
    return this.api.send('POST', this.path, input);
  }

  delete(id: number) {
    return this.api.send('DELETE', `${this.path}/${id}`);
  }

  list(query = '') {
    return this.api.send('GET', this.path + query);
  }
}

/** Client Purchase APIs (SRS 7.5, 7.6). */
export class PurchaseApi {
  private readonly path = '/api/client/purchases';

  constructor(private readonly api: ApiClient) {}

  buy(input: SaleInput) {
    return this.api.send('POST', this.path, input);
  }

  list(query = '') {
    return this.api.send('GET', this.path + query);
  }
}

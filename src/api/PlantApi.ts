import { ApiClient } from './ApiClient';

export interface Plant {
  id: number;
  name: string;
  categoryId: number;
  categoryName: string;
  parentCategoryId: number;
  parentCategoryName: string;
  price: number;
  quantity: number;
  lowStock: boolean;
}

/** `unknown` values let a test send wrong types on purpose. */
export interface PlantInput {
  name: string;
  categoryId: number;
  price: unknown;
  quantity: unknown;
}

/** Admin Plant APIs (SRS 6.4). */
export class PlantApi {
  private readonly path = '/api/admin/plants';

  constructor(private readonly api: ApiClient) {}

  create(input: PlantInput) {
    return this.api.send<Plant>('POST', this.path, input);
  }

  update(id: number, input: PlantInput) {
    return this.api.send<Plant>('PUT', `${this.path}/${id}`, input);
  }

  delete(id: number) {
    return this.api.send('DELETE', `${this.path}/${id}`);
  }

  get(id: number) {
    return this.api.send<Plant>('GET', `${this.path}/${id}`);
  }

  list(query = '') {
    return this.api.send('GET', this.path + query);
  }

  inStock() {
    return this.api.send('GET', `${this.path}/in-stock`);
  }

  async stockOf(id: number): Promise<number> {
    return (await this.api.sendOk<Plant>('GET', `${this.path}/${id}`)).quantity;
  }

  /** Changes only the quantity of an existing plant. */
  async setStock(id: number, quantity: number): Promise<void> {
    const { name, categoryId, price } = await this.api.sendOk<Plant>('GET', `${this.path}/${id}`);
    await this.api.sendOk('PUT', `${this.path}/${id}`, { name, categoryId, price, quantity });
  }
}

import { ApiClient } from './ApiClient';

export interface Category {
  id: number;
  name: string;
  parentId: number | null;
  parentName: string | null;
}

export interface CategoryInput {
  name: string;
  parentId: number | null;
}

/** Admin Category APIs (SRS 6.3). */
export class CategoryApi {
  private readonly path = '/api/admin/categories';

  constructor(private readonly api: ApiClient) {}

  create(input: CategoryInput) {
    return this.api.send<Category>('POST', this.path, input);
  }

  update(id: number, input: CategoryInput) {
    return this.api.send<Category>('PUT', `${this.path}/${id}`, input);
  }

  delete(id: number) {
    return this.api.send('DELETE', `${this.path}/${id}`);
  }

  get(id: number) {
    return this.api.send<Category>('GET', `${this.path}/${id}`);
  }

  list(query = '') {
    return this.api.send('GET', this.path + query);
  }
}

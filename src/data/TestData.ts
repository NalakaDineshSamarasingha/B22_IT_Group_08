import { ApiClient } from '../api/ApiClient';
import { env } from '../config/env';

/** Creates the preconditions of a test through the Admin API. */
export class TestData {
  constructor(private readonly admin: ApiClient) {}

  /** Deletes ALL sales, plants and categories. Only allowed on a local test server. */
  async reset(): Promise<void> {
    const host = new URL(env.baseUrl).hostname;
    if (!['localhost', '127.0.0.1'].includes(host)) {
      throw new Error(`Refusing to delete data on "${host}": tests may only reset a local server.`);
    }
    await this.deleteAll('/api/admin/sales');
    await this.deleteAll('/api/admin/plants');
    await this.deleteAll('/api/admin/categories', (a, b) => Number(!a.parentId) - Number(!b.parentId));
  }

  async category(name: string, parentId: number | null = null): Promise<number> {
    return (await this.admin.sendOk('POST', '/api/admin/categories', { name, parentId })).id;
  }

  async plant(name: string, categoryId: number, price = 25, quantity = 10): Promise<number> {
    return (await this.admin.sendOk('POST', '/api/admin/plants', { name, categoryId, price, quantity })).id;
  }

  /** Indoor > Ferns, and Outdoor. */
  async basicCategories() {
    const indoorId = await this.category('Indoor');
    const outdoorId = await this.category('Outdoor');
    const fernsId = await this.category('Ferns', indoorId);
    return { indoorId, outdoorId, fernsId };
  }

  private async deleteAll(path: string, order?: (a: any, b: any) => number): Promise<void> {
    const rows: any[] = [];
    for (let page = 1, last = false; !last; page++) {
      const data = await this.admin.sendOk('GET', `${path}?page=${page}&size=100`);
      rows.push(...data.content);
      last = data.last || data.content.length === 0;
    }
    if (order) rows.sort(order); // sub-categories before their main categories
    for (const row of rows) await this.admin.sendOk('DELETE', `${path}/${row.id}`);
  }
}

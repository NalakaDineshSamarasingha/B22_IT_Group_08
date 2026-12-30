import { PlantApi } from '../../src/api/PlantApi';
import { PurchaseApi, SaleApi } from '../../src/api/SaleApi';
import { expect, test as base } from '../../src/fixtures/test';
import { expectError, expectFieldError, expectPage, utcDateTime } from '../../src/support/assertions';

// Module M5 - Sales, Buy Plant & My Purchases (225084U) - API test cases
const test = base.extend<{ plants: PlantApi; sales: SaleApi; purchases: PurchaseApi }>({
  plants: async ({ adminApi }, use) => use(new PlantApi(adminApi)),
  sales: async ({ adminApi }, use) => use(new SaleApi(adminApi)),
  purchases: async ({ clientApi }, use) => use(new PurchaseApi(clientApi)), // Client "user"
});
const SALE_FIELDS = ['id', 'plantId', 'plantName', 'quantity', 'unitPrice', 'totalPrice', 'soldDate',
  'customer', 'customerType', 'customerId'];
const knownBug = (id: string) => ({ tag: '@known-bug', annotation: { type: 'bug', description: id } });

test.describe('M5 Sales & Purchases API', { tag: ['@M5', '@API'] }, () => {
  test.beforeEach(async ({ data }) => data.reset());

  test('TC_SAL_API_001 Admin sells a plant', async ({ sales, plants, data }) => {
    const fernId = await data.bostonFern();
    const { status, body } = await sales.sell({ plantId: fernId, quantity: 2 });
    expect(status).toBe(201);
    expect(body).toEqual({
      success: true,
      message: 'Sale completed successfully',
      data: {
        id: expect.any(Number), plantId: fernId, plantName: 'Boston Fern', quantity: 2, unitPrice: 25, totalPrice: 50,
        soldDate: utcDateTime(), customer: 'Admin', customerType: 'ADMIN', customerId: null,
      },
    });
    expect(await plants.stockOf(fernId)).toBe(8);
  });

  test('TC_SAL_API_002 selling more than the stock is rejected', async ({ sales, plants, data }) => {
    const fernId = await data.bostonFern();
    expectFieldError(await sales.sell({ plantId: fernId, quantity: 11 }),
      400, 'quantity', 'Only 10 items available in stock');
    expect(await plants.stockOf(fernId)).toBe(10);
  });

  test('TC_SAL_API_003 selling an out-of-stock plant is rejected', async ({ sales, plants, data }) => {
    const { aloeId } = await data.catalog();
    expectError(await sales.sell({ plantId: aloeId, quantity: 1 }), 409, 'This plant is out of stock');
    expect(await plants.stockOf(aloeId)).toBe(0);
  });

  test('TC_SAL_API_004 quantity 0 is rejected', async ({ sales, data }) => {
    const fernId = await data.bostonFern();
    expectFieldError(await sales.sell({ plantId: fernId, quantity: 0 }),
      400, 'quantity', 'Quantity must be greater than 0');
  });

  test('TC_SAL_API_005 non-existent plant is rejected', async ({ sales }) => {
    expectFieldError(await sales.sell({ plantId: 99999, quantity: 1 }), 400, 'plantId', 'Plant not found');
  });

  test('TC_SAL_API_006 in-stock list leaves out plants without stock', async ({ plants, data }) => {
    const { arecaId, bostonId } = await data.catalog();
    const { status, body } = await plants.inStock();
    expect(status).toBe(200);
    expect(body).toMatchObject({
      success: true,
      message: 'In-stock plants retrieved successfully',
      data: [
        { id: arecaId, name: 'Areca Palm', price: 40, quantity: 3, label: 'Areca Palm (Stock: 3)' },
        { id: bostonId, name: 'Boston Fern', price: 25, quantity: 10, label: 'Boston Fern (Stock: 10)' },
      ],
    });
  });

  test('TC_SAL_API_007 filter by customer type ADMIN', async ({ sales, purchases, data }) => {
    const fernId = await data.bostonFern();
    await sales.sell({ plantId: fernId, quantity: 1 });
    await purchases.buy({ plantId: fernId, quantity: 1 });
    const rows = expectPage(await sales.list('?customerType=ADMIN'), 'Sales retrieved successfully', SALE_FIELDS);
    expect(rows.map((row) => [row.customer, row.customerType])).toEqual([['Admin', 'ADMIN']]);
  });

  test('TC_SAL_API_008 soldFrom after soldTo is rejected', async ({ sales }) => {
    expectError(await sales.list('?soldFrom=2026-11-30&soldTo=2026-11-01'), 400, 'soldFrom must be on or before soldTo');
  });

  test('TC_SAL_API_009 search matches the customer Admin', async ({ sales, purchases, data }) => {
    const fernId = await data.bostonFern();
    await sales.sell({ plantId: fernId, quantity: 1 });
    await purchases.buy({ plantId: fernId, quantity: 1 });
    const rows = expectPage(await sales.list('?search=ADMIN'), 'Sales retrieved successfully', SALE_FIELDS);
    expect(rows.map((row) => row.customer)).toEqual(['Admin']);
  });

  test('TC_SAL_API_010 deleting a purchase returns the stock', async ({ sales, purchases, plants, data }) => {
    const fernId = await data.bostonFern();
    const saleId = (await purchases.buy({ plantId: fernId, quantity: 3 })).body.data.id;
    await plants.setStock(fernId, 7); // precondition "stock now 7", because of BUG_M5_001
    expect(await sales.delete(saleId)).toEqual({
      status: 200,
      body: { success: true, message: 'Sale deleted successfully' },
    });
    expect(await plants.stockOf(fernId)).toBe(10);
    expect((await purchases.list()).body.data.content).toEqual([]);
  });

  test('TC_SAL_API_011 deleting a non-existent sale', async ({ sales }) => {
    expectError(await sales.delete(99999), 404, 'Sale not found');
  });

  // Expected to FAIL until BUG_M5_001 is fixed: a purchase does not reduce the stock.
  test('TC_SAL_API_012 Client buys a plant', knownBug('BUG_M5_001'), async ({ purchases, sales, plants, data }) => {
    const fernId = await data.bostonFern();
    const { status, body } = await purchases.buy({ plantId: fernId, quantity: 3 });
    expect(status).toBe(201);
    expect(body).toMatchObject({
      success: true,
      message: 'Purchase completed successfully.',
      data: {
        id: expect.any(Number), plantId: fernId, plantName: 'Boston Fern', quantity: 3,
        unitPrice: 25, totalPrice: 75, purchaseDate: utcDateTime(),
      },
    });
    expect((await sales.list()).body.data.content.map((row: any) => row.customer)).toEqual(['user']);
    expect(await plants.stockOf(fernId), 'stock after buying 3 of 10').toBe(7);
  });

  test('TC_SAL_API_013 decimal quantity is rejected', async ({ purchases, data }) => {
    const fernId = await data.bostonFern();
    expectFieldError(await purchases.buy({ plantId: fernId, quantity: 1.5 }),
      400, 'quantity', 'Quantity must be a whole number');
  });

  test('TC_SAL_API_014 Guest cannot buy', async ({ guestApi, plants, data }) => {
    const fernId = await data.bostonFern();
    expectError(await new PurchaseApi(guestApi).buy({ plantId: fernId, quantity: 1 }), 401, 'Authentication required');
    expect(await plants.stockOf(fernId)).toBe(10);
  });

  // Expected to FAIL until BUG_M5_003 is fixed: every Client sees the purchases of all Clients.
  test('TC_SAL_API_015 Client sees only own purchases', knownBug('BUG_M5_003'), async ({ purchases, jane, data }) => {
    const fernId = await data.bostonFern();
    const own = (await purchases.buy({ plantId: fernId, quantity: 1 })).body.data.id;
    const janesPurchases = new PurchaseApi(jane.api);
    await janesPurchases.buy({ plantId: fernId, quantity: 1 });
    await janesPurchases.buy({ plantId: fernId, quantity: 2 });
    const rows = expectPage(await purchases.list(), 'Purchases retrieved successfully',
      ['id', 'plantId', 'plantName', 'quantity', 'unitPrice', 'totalPrice', 'purchaseDate']);
    for (const row of rows) expect(row.purchaseDate).toEqual(utcDateTime());
    expect(rows.map((row) => row.id)).toEqual([own]);
  });
});

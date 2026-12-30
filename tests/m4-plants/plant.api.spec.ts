import { PlantApi } from '../../src/api/PlantApi';
import { expect, test as base } from '../../src/fixtures/test';
import { expectFieldError } from '../../src/support/assertions';

// Module M4 - Plant Management (225079J) - API test cases
type Ids = { indoorId: number; fernsId: number };
const test = base.extend<{ plants: PlantApi; ids: Ids }>({
  plants: async ({ adminApi }, use) => use(new PlantApi(adminApi)),
  /** Clean data with Indoor > Ferns > Boston Fern. */
  ids: async ({ data }, use) => {
    await data.reset();
    const { indoorId, fernsId } = await data.basicCategories();
    await data.plant('Boston Fern', fernsId, 25, 10);
    await use({ indoorId, fernsId });
  },
});

test.describe('M4 Plant API', { tag: ['@M4', '@API'] }, () => {
  const accepted = [
    { id: 'TC_PLT_API_001', title: 'create a plant', name: 'Maidenhair Fern', price: 25.0, quantity: 10, saved: [25, 10, false] },
    { id: 'TC_PLT_API_002', title: 'quantity 5 is not low stock', name: 'Bird Nest Fern', price: 12.5, quantity: 5, saved: [12.5, 5, false] },
    { id: 'TC_PLT_API_003', title: 'maximum price 10000.00 is accepted', name: 'Royal Fern', price: 10000.0, quantity: 1, saved: [10000, 1, true] },
    { id: 'TC_PLT_API_009', title: 'numbers sent as text are accepted', name: 'Cliff Fern', price: '7.00', quantity: '3', saved: [7, 3, true] },
  ];
  for (const { id, title, name, price, quantity, saved } of accepted) {
    test(`${id} ${title}`, async ({ plants, ids }) => {
      const { status, body } = await plants.create({ name, categoryId: ids.fernsId, price, quantity });
      expect(status).toBe(201);
      expect(body).toMatchObject({
        success: true,
        message: 'Plant created successfully',
        data: {
          id: expect.any(Number), name, categoryId: ids.fernsId, categoryName: 'Ferns',
          parentCategoryId: ids.indoorId, parentCategoryName: 'Indoor',
          price: saved[0], quantity: saved[1], lowStock: saved[2],
        },
      });
    });
  }

  test('TC_PLT_API_007 price 10.500 is accepted as 10.50', async ({ adminApi, ids }) => {
    // Sent as JSON text, because JavaScript would shorten the number 10.500 to 10.5.
    const json = `{"name":"Lady Fern","categoryId":${ids.fernsId},"price":10.500,"quantity":3}`;
    const { status, body } = await adminApi.send('POST', '/api/admin/plants', json);
    expect(status).toBe(201);
    expect(body).toMatchObject({
      success: true,
      message: 'Plant created successfully',
      data: { name: 'Lady Fern', categoryName: 'Ferns', parentCategoryName: 'Indoor', price: 10.5, quantity: 3, lowStock: true },
    });
  });

  const rejected = [
    { id: 'TC_PLT_API_004', title: 'price above 10000.00', name: 'Tree Fern', price: 10000.01, quantity: 1, field: 'price', text: 'Price cannot exceed 10000.00' },
    // Expected to FAIL until BUG_M4_001 is fixed: a plant can be saved with price 0.
    { id: 'TC_PLT_API_005', title: 'price 0', name: 'Sword Fern', price: 0, quantity: 3, field: 'price', text: 'Price must be greater than 0', bug: 'BUG_M4_001' },
    { id: 'TC_PLT_API_006', title: 'price with 3 decimals', name: 'Staghorn Fern', price: 10.555, quantity: 3, field: 'price', text: 'Price can have at most 2 decimal places' },
    { id: 'TC_PLT_API_008', title: 'price that is not a number', name: 'Holly Fern', price: 'abc', quantity: 3, field: 'price', text: 'Price must be a number' },
    { id: 'TC_PLT_API_010', title: 'decimal quantity', name: 'Oak Fern', price: 15, quantity: 2.5, field: 'quantity', text: 'Quantity must be a whole number' },
    { id: 'TC_PLT_API_011', title: 'negative quantity', name: 'Rabbit Fern', price: 15, quantity: -1, field: 'quantity', text: 'Quantity cannot be negative' },
    { id: 'TC_PLT_API_012', title: 'name above 25 characters', name: 'Abcdefghijklmnopqrstuvwxyz', price: 15, quantity: 2, field: 'name', text: 'Plant name must be between 3 and 25 characters' },
  ];
  for (const { id, title, name, price, quantity, field, text, bug } of rejected) {
    const details = bug ? { tag: '@known-bug', annotation: { type: 'bug', description: bug } } : {};
    test(`${id} ${title} is rejected`, details, async ({ plants, ids }) => {
      expectFieldError(await plants.create({ name, categoryId: ids.fernsId, price, quantity }), 400, field, text);
      expect((await plants.list(`?search=${name}`)).body.data.totalElements).toBe(0);
    });
  }

  test('TC_PLT_API_013 duplicate name with spaces and other letter case is rejected', async ({ plants, ids }) => {
    expectFieldError(await plants.create({ name: ' boston FERN ', categoryId: ids.fernsId, price: 20, quantity: 2 }),
      409, 'name', 'Plant name already exists');
  });

  test('TC_PLT_API_014 main category is rejected', async ({ plants, ids }) => {
    expectFieldError(await plants.create({ name: 'Spider Plant', categoryId: ids.indoorId, price: 20, quantity: 2 }),
      400, 'categoryId', 'Category must be a sub-category');
  });

  test('TC_PLT_API_015 non-existent category is rejected', async ({ plants, ids }) => {
    expect(ids.fernsId).not.toBe(99999);
    expectFieldError(await plants.create({ name: 'Spider Plant', categoryId: 99999, price: 20, quantity: 2 }),
      400, 'categoryId', 'Category not found');
  });
});

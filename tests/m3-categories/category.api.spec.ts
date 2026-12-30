import { ApiResult } from '../../src/api/ApiClient';
import { CategoryApi } from '../../src/api/CategoryApi';
import { expect, test as base } from '../../src/fixtures/test';

// Module M3 - Category Management (224022X) - API test cases
const test = base.extend<{ categories: CategoryApi }>({
  categories: async ({ adminApi }, use) => use(new CategoryApi(adminApi)),
});

/** A 400 / 409 about one field (SRS 4.5): message "Validation failed" and the text in errors.{field}. */
function expectFieldError(result: ApiResult, status: number, field: string, text: string): void {
  expect(result).toEqual({
    status,
    body: { success: false, message: 'Validation failed', errors: { [field]: text } },
  });
}

test.describe('M3 Category API', { tag: ['@M3', '@API'] }, () => {
  test.beforeEach(async ({ data }) => data.reset());

  test('TC_CAT_API_001 create a main category', async ({ categories }) => {
    const { status, body } = await categories.create({ name: 'Indoor', parentId: null });
    expect(status).toBe(201);
    expect(body).toMatchObject({
      success: true,
      message: 'Category created successfully',
      data: { id: expect.any(Number), name: 'Indoor', parentId: null, parentName: null },
    });
  });

  test('TC_CAT_API_002 create a sub-category', async ({ categories, data }) => {
    const { indoorId } = await data.basicCategories();
    const { status, body } = await categories.create({ name: 'Palms', parentId: indoorId });
    expect(status).toBe(201);
    expect(body).toMatchObject({
      success: true,
      message: 'Category created successfully',
      data: { id: expect.any(Number), name: 'Palms', parentId: indoorId, parentName: 'Indoor' },
    });
  });

  test('TC_CAT_API_003 empty name is rejected', async ({ categories }) => {
    expectFieldError(await categories.create({ name: '', parentId: null }), 400, 'name', 'Category name is required');
  });

  test('TC_CAT_API_004 name below 3 characters is rejected', async ({ categories }) => {
    expectFieldError(await categories.create({ name: 'Ab', parentId: null }),
      400, 'name', 'Category name must be between 3 and 10 characters');
  });

  test('TC_CAT_API_005 name above 10 characters is rejected', async ({ categories }) => {
    expectFieldError(await categories.create({ name: 'Abcdefghijk', parentId: null }),
      400, 'name', 'Category name must be between 3 and 10 characters');
  });

  test('TC_CAT_API_006 duplicate name in different letter case is rejected', async ({ categories, data }) => {
    await data.basicCategories();
    expectFieldError(await categories.create({ name: 'INDOOR', parentId: null }),
      409, 'name', 'Category name already exists');
  });

  test('TC_CAT_API_007 non-existent parent is rejected', async ({ categories }) => {
    expectFieldError(await categories.create({ name: 'Orchids', parentId: 99999 }),
      400, 'parentId', 'Parent category not found');
  });

  test('TC_CAT_API_008 third-level category is rejected', async ({ categories, data }) => {
    const { fernsId } = await data.basicCategories();
    expectFieldError(await categories.create({ name: 'Mini', parentId: fernsId }),
      400, 'parentId', 'Parent category must be a main category');
  });

  test('TC_CAT_API_009 category cannot be its own parent', async ({ categories, data }) => {
    const { outdoorId } = await data.basicCategories();
    expectFieldError(await categories.update(outdoorId, { name: 'Outdoor', parentId: outdoorId }),
      400, 'parentId', 'A category cannot be its own parent');
  });

  test('TC_CAT_API_010 main category with sub-categories cannot be moved', async ({ categories, data }) => {
    const { indoorId, outdoorId } = await data.basicCategories();
    expectFieldError(await categories.update(indoorId, { name: 'Indoor', parentId: outdoorId }),
      400, 'parentId', 'A category with sub-categories cannot be moved under another category');
  });

  test('TC_CAT_API_011 sub-category with plants must stay a sub-category', async ({ categories, data }) => {
    const { fernsId } = await data.basicCategories();
    await data.plant('Boston Fern', fernsId);
    expectFieldError(await categories.update(fernsId, { name: 'Ferns', parentId: null }),
      400, 'parentId', 'A category with plants must stay a sub-category');
  });

  test('TC_CAT_API_012 main category with 2 sub-categories cannot be deleted', async ({ categories, data }) => {
    const { indoorId } = await data.basicCategories();
    await data.category('Palms', indoorId);
    expect(await categories.delete(indoorId)).toEqual({
      status: 409,
      body: { success: false, message: 'Category cannot be deleted because it has 2 sub-categories.' },
    });
    expect((await categories.get(indoorId)).status).toBe(200);
  });

  test('TC_CAT_API_013 sub-category with 1 plant cannot be deleted', async ({ categories, data }) => {
    const { fernsId } = await data.basicCategories();
    await data.plant('Boston Fern', fernsId);
    expect(await categories.delete(fernsId)).toEqual({
      status: 409,
      body: { success: false, message: 'Category cannot be deleted because it has 1 plant.' },
    });
  });

  test('TC_CAT_API_014 unused category is deleted', async ({ categories, data }) => {
    const { outdoorId } = await data.basicCategories();
    // toEqual also proves that the "data" field is omitted
    expect(await categories.delete(outdoorId)).toEqual({
      status: 200,
      body: { success: true, message: 'Category deleted successfully' },
    });
    expect((await categories.get(outdoorId)).status).toBe(404);
  });

  test('TC_CAT_API_015 sort by parent ascending lists main categories first', async ({ categories, data }) => {
    const { indoorId, outdoorId } = await data.basicCategories();
    await data.category('Cactus', outdoorId);
    await data.category('Palms', indoorId);
    const { status, body } = await categories.list('?sortBy=parent&sortDir=asc');
    expect(status).toBe(200);
    expect(body).toMatchObject({
      success: true,
      message: 'Categories retrieved successfully',
      data: { page: 1, size: 10, totalElements: 5, totalPages: 1, first: true, last: true },
    });
    expect(body.data.content.map((c: any) => [c.name, c.parentName])).toEqual([
      ['Indoor', null], ['Outdoor', null], ['Ferns', 'Indoor'], ['Palms', 'Indoor'], ['Cactus', 'Outdoor'],
    ]);
  });
});

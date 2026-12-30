import { ApiClient } from '../../src/api/ApiClient';
import { AuthApi } from '../../src/api/AuthApi';
import { PublicApi } from '../../src/api/PublicApi';
import { UserApi } from '../../src/api/UserApi';
import { newAccount } from '../../src/data/accounts';
import { expect, test as base } from '../../src/fixtures/test';
import { expectError, expectFieldError, expectPage, utcDateTime } from '../../src/support/assertions';

// Module M6 - Registration & Plant Catalog (225097L) - API test cases
// Users cannot be deleted, so every successful registration uses a new username.
const test = base.extend<{ publicApi: PublicApi }>({
  publicApi: async ({ guestApi }, use) => use(new PublicApi(guestApi)),
});

test.describe('M6 Registration API', { tag: ['@M6', '@API'] }, () => {
  test('TC_CLT_API_001 register a Client', async ({ publicApi }) => {
    const account = newAccount();
    const { status, body } = await publicApi.register(account);
    expect(status).toBe(201);
    // toEqual also proves that no token and no password are returned
    expect(body).toEqual({
      success: true,
      message: 'Registration successful. Please log in.',
      data: {
        id: expect.any(Number), username: account.username, fullName: 'John Silva', email: account.email,
        role: 'CLIENT', status: 'ACTIVE', registeredAt: utcDateTime(),
      },
    });
  });

  test('TC_CLT_API_002 role ADMIN in the request is ignored', async ({ publicApi, adminApi }) => {
    const account = newAccount('eve', 'Eve Hacker');
    const { status, body } = await publicApi.register(account, { role: 'ADMIN' });
    expect(status).toBe(201);
    expect(body.data).toMatchObject({ username: account.username, role: 'CLIENT', status: 'ACTIVE' });
    expect(await new UserApi(adminApi).find(account.username)).toMatchObject({ role: 'CLIENT' });
  });

  test('TC_CLT_API_003 username taken in different letter case', async ({ publicApi }) => {
    expectFieldError(await publicApi.register(newAccount(), { username: 'USER' }),
      409, 'username', 'Username is already taken');
  });

  test('TC_CLT_API_004 email of the Admin account is taken', async ({ publicApi }) => {
    expectFieldError(await publicApi.register(newAccount(), { email: 'ADMIN@qatraining.local' }),
      409, 'email', 'Email is already registered');
  });

  const rejected = [
    { id: 'TC_CLT_API_005', title: 'invalid email', field: 'email', changes: { email: 'mary@mail.c' }, text: 'Please enter a valid email address' },
    { id: 'TC_CLT_API_006', title: 'username below 4 characters', field: 'username', changes: { username: 'tom' }, text: 'Username must be between 4 and 20 characters' },
    { id: 'TC_CLT_API_007', title: 'username with a hyphen', field: 'username', changes: { username: 'tom-lee' }, text: 'Username can only contain letters, numbers and underscores' },
    { id: 'TC_CLT_API_008', title: 'password without an uppercase letter', field: 'password', changes: { password: 'secret123', confirmPassword: 'secret123' }, text: 'Password must contain at least one uppercase letter, one lowercase letter and one number' },
    { id: 'TC_CLT_API_009', title: 'different confirm password', field: 'confirmPassword', changes: { confirmPassword: 'Secret124' }, text: 'Passwords do not match' },
  ];
  for (const { id, title, field, changes, text } of rejected) {
    test(`${id} ${title} is rejected`, async ({ publicApi }) => {
      expectFieldError(await publicApi.register(newAccount('tom', 'Tom Lee'), changes), 400, field, text);
    });
  }

  // Expected to FAIL until BUG_M6_001 is fixed: login answers 404 "User not found".
  test('TC_CLT_API_016 Client registered through the API can log in', {
    tag: '@known-bug',
    annotation: { type: 'bug', description: 'BUG_M6_001' },
  }, async ({ publicApi, guestApi }) => {
    const account = newAccount('ravi', 'Ravi Kumar');
    expect((await publicApi.register(account)).status).toBe(201);
    const { status, body } = await new AuthApi(guestApi).clientLogin(account.username, account.password);
    expect({ status, message: body.message }).toEqual({ status: 200, message: 'Login successful' });
    expect(body.data!.token).toBeTruthy();
  });
});

test.describe('M6 Catalog API', { tag: ['@M6', '@API'] }, () => {
  test('TC_CLT_API_010 Guest reads the catalog', async ({ publicApi, data }) => {
    await data.reset();
    await data.catalog();
    const result = await publicApi.plants();
    const plants = expectPage(result, 'Plants retrieved successfully',
      ['id', 'name', 'categoryId', 'categoryName', 'parentCategoryName', 'categoryPath', 'price',
        'stockStatus', 'stockLabel', 'canBuy']);
    expect(result.body.data).toMatchObject({ page: 1, size: 12, totalElements: 3 });
    expect(plants).toMatchObject([
      { name: 'Aloe Vera', categoryPath: 'Outdoor > Cactus', price: 12.5, stockStatus: 'OUT_OF_STOCK', stockLabel: 'Out of Stock', canBuy: false },
      { name: 'Areca Palm', categoryPath: 'Indoor > Palms', price: 40, stockStatus: 'LOW_STOCK', stockLabel: 'Only 3 left', canBuy: true },
      { name: 'Boston Fern', categoryPath: 'Indoor > Ferns', price: 25, stockStatus: 'IN_STOCK', stockLabel: 'In Stock', canBuy: true },
    ]);
    // the quantity is only shown for low stock
    expect(plants.map((plant) => plant.availableQuantity ?? null)).toEqual([null, 3, null]);
    for (const plant of plants) expect(plant).not.toHaveProperty('quantity');
  });

  test('TC_CLT_API_011 non-existent plant', async ({ publicApi }) => {
    expectError(await publicApi.plant(99999), 404, 'Plant not found');
  });

  test('TC_CLT_API_012 page 0 is rejected', async ({ publicApi }) => {
    expectError(await publicApi.plants('?page=0'), 400, 'Page must be 1 or greater');
  });

  test('TC_CLT_API_013 size 101 is rejected', async ({ publicApi }) => {
    expectError(await publicApi.plants('?size=101'), 400, 'Size must be between 1 and 100');
  });

  test('TC_CLT_API_014 invalid sortDir is rejected', async ({ publicApi }) => {
    expectError(await publicApi.plants('?sortDir=up'), 400, 'Invalid sortDir value. Allowed: asc, desc');
  });

  test('TC_CLT_API_015 public API ignores an invalid token', async ({ request, data }) => {
    await data.reset();
    await data.catalog();
    const { status, body } = await new PublicApi(new ApiClient(request, 'invalid-token-123')).categories();
    expect(status).toBe(200);
    expect(body).toMatchObject({
      success: true,
      message: 'Categories retrieved successfully',
      data: [
        { id: expect.any(Number), name: 'Indoor', subCategories: [{ id: expect.any(Number), name: 'Ferns' }, { name: 'Palms' }] },
        { id: expect.any(Number), name: 'Outdoor', subCategories: [{ id: expect.any(Number), name: 'Cactus' }] },
      ],
    });
  });
});

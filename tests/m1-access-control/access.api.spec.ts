import { ApiClient } from '../../src/api/ApiClient';
import { CategoryApi } from '../../src/api/CategoryApi';
import { PlantApi } from '../../src/api/PlantApi';
import { SaleApi } from '../../src/api/SaleApi';
import { UserApi } from '../../src/api/UserApi';
import { expect, test } from '../../src/fixtures/test';
import { expectError, expectPage, utcDateTime } from '../../src/support/assertions';
import { expiredToken, isSignedWith, tamperToken } from '../../src/support/tokens';

// Module M1 - Access Control & Authorization (225058U) - API test cases
const LOGIN_REQUIRED = 'Authentication required';
const FORBIDDEN = 'You do not have permission to access this resource';
const BAD_TOKEN = 'Invalid or expired token';

test.describe('M1 Access Control API', { tag: ['@M1', '@API'] }, () => {
  test.beforeEach(async ({ data }) => data.reset());

  test('TC_ACC_API_001 Guest cannot call an Admin API', async ({ guestApi }) => {
    expectError(await guestApi.send('GET', '/api/admin/categories'), 401, LOGIN_REQUIRED);
  });

  test('TC_ACC_API_002 Client cannot call an Admin API', async ({ clientApi }) => {
    expectError(await clientApi.send('GET', '/api/admin/plants'), 403, FORBIDDEN);
  });

  test('TC_ACC_API_003 Admin cannot call a Client API', async ({ adminApi }) => {
    expectError(await adminApi.send('GET', '/api/client/me'), 403, FORBIDDEN);
  });

  test('TC_ACC_API_004 malformed token is rejected', async ({ request }) => {
    const api = new ApiClient(request, 'abc.invalid.token');
    expectError(await api.send('GET', '/api/client/purchases'), 401, BAD_TOKEN);
  });

  // An expired token must be signed with the app's own secret, so this test needs JWT_SECRET (see README).
  test('TC_ACC_API_005 expired token is rejected', async ({ request, clientSession }) => {
    const secret = process.env.JWT_SECRET;
    test.skip(!secret, 'Set JWT_SECRET to the app.jwt.secret value in application.yml');
    expect(isSignedWith(clientSession.token, secret!), 'JWT_SECRET must match application.yml').toBe(true);
    const api = new ApiClient(request, expiredToken(clientSession.token, secret!));
    expectError(await api.send('GET', '/api/client/me'), 401, BAD_TOKEN);
  });

  test('TC_ACC_API_006 token edited to role ADMIN is rejected', async ({ request, clientSession }) => {
    const api = new ApiClient(request, tamperToken(clientSession.token, { role: 'ADMIN' }));
    expectError(await api.send('GET', '/api/admin/users'), 401, BAD_TOKEN);
  });

  test('TC_ACC_API_007 Client reads own account details', async ({ clientApi }) => {
    const { status, body } = await clientApi.send('GET', '/api/client/me');
    expect(status).toBe(200);
    // toEqual also proves that no password field is returned
    expect(body).toEqual({
      success: true,
      message: 'Account details retrieved successfully',
      data: {
        id: expect.any(Number), username: 'user', fullName: 'Test Client', email: 'user@qatraining.local',
        role: 'CLIENT', status: 'ACTIVE', registeredAt: utcDateTime(),
      },
    });
  });

  test('TC_ACC_API_008 Guest cannot read account details', async ({ guestApi }) => {
    expectError(await guestApi.send('GET', '/api/client/me'), 401, LOGIN_REQUIRED);
  });

  test('TC_ACC_API_009 Client cannot create a category', async ({ clientApi, adminApi }) => {
    expectError(await new CategoryApi(clientApi).create({ name: 'Hacked', parentId: null }), 403, FORBIDDEN);
    expect((await new CategoryApi(adminApi).list('?search=Hacked')).body.data.totalElements).toBe(0);
  });

  test('TC_ACC_API_010 Guest cannot delete a plant', async ({ guestApi, adminApi, data }) => {
    const fernId = await data.bostonFern();
    expectError(await new PlantApi(guestApi).delete(fernId), 401, LOGIN_REQUIRED);
    expect((await new PlantApi(adminApi).get(fernId)).status).toBe(200);
  });

  test('TC_ACC_API_011 Client cannot deactivate a user', async ({ clientApi, adminApi }) => {
    const users = new UserApi(adminApi);
    const user = await users.find('user');
    expectError(await new UserApi(clientApi).deactivate(user!.id), 403, FORBIDDEN);
    expect((await users.find('user'))!.status).toBe('ACTIVE');
  });

  test('TC_ACC_API_012 Client cannot use the Admin sales API', async ({ clientApi, adminApi, data }) => {
    const fernId = await data.bostonFern();
    expectError(await new SaleApi(clientApi).sell({ plantId: fernId, quantity: 1 }), 403, FORBIDDEN);
    expect(await new PlantApi(adminApi).stockOf(fernId)).toBe(10);
  });

  test('TC_ACC_API_013 Admin cannot buy as a Client', async ({ adminApi, data }) => {
    const fernId = await data.bostonFern();
    expectError(await adminApi.send('POST', '/api/client/purchases', { plantId: fernId, quantity: 1 }), 403, FORBIDDEN);
    expect(await new PlantApi(adminApi).stockOf(fernId)).toBe(10);
    expect((await new SaleApi(adminApi).list()).body.data.totalElements).toBe(0);
  });

  test('TC_ACC_API_014 Guest cannot read buy information', async ({ guestApi, data }) => {
    const fernId = await data.bostonFern();
    expectError(await guestApi.send('GET', `/api/client/plants/${fernId}/buy-info`), 401, LOGIN_REQUIRED);
  });

  test('TC_ACC_API_015 Admin can read the public plant list', async ({ adminApi, data }) => {
    await data.catalog();
    const plants = expectPage(await adminApi.send('GET', '/api/client/public/plants'), 'Plants retrieved successfully',
      ['id', 'name', 'categoryId', 'categoryName', 'parentCategoryName', 'categoryPath', 'price',
        'stockStatus', 'stockLabel', 'canBuy']);
    expect(plants.map((plant) => [plant.name, plant.availableQuantity ?? null])).toEqual([
      ['Aloe Vera', null], ['Areca Palm', 3], ['Boston Fern', null],
    ]);
  });

  test('TC_ACC_API_016 Client can read the public category list', async ({ clientApi, data }) => {
    const { indoorId, outdoorId, fernsId } = await data.basicCategories();
    const { status, body } = await clientApi.send('GET', '/api/client/public/categories');
    expect(status).toBe(200);
    expect(body).toMatchObject({
      success: true,
      message: 'Categories retrieved successfully',
      data: [
        { id: indoorId, name: 'Indoor', subCategories: [{ id: fernsId, name: 'Ferns' }] },
        { id: outdoorId, name: 'Outdoor', subCategories: [] },
      ],
    });
  });
});

import { PurchaseApi, SaleApi } from '../../src/api/SaleApi';
import { UserApi } from '../../src/api/UserApi';
import { JANE } from '../../src/data/accounts';
import { expect, test as base } from '../../src/fixtures/test';
import { expectError, expectPage, utcDateTime } from '../../src/support/assertions';

// Module M2 - Admin Dashboard & User Management (225017U) - API test cases
const test = base.extend<{ users: UserApi }>({
  users: async ({ adminApi }, use) => use(new UserApi(adminApi)),
});
const SUMMARY = '/api/admin/dashboard/summary';
const USER_FIELDS = ['id', 'username', 'fullName', 'email', 'role', 'status', 'registeredAt'];

test.describe('M2 Dashboard & Users API', { tag: ['@M2', '@API'] }, () => {
  test.beforeEach(async ({ data }) => data.reset());

  test('TC_USR_API_001 dashboard summary has all counts', async ({ adminApi }) => {
    const { status, body } = await adminApi.send('GET', SUMMARY);
    const number = expect.any(Number);
    expect(status).toBe(200);
    expect(body).toEqual({
      success: true,
      message: 'Dashboard summary retrieved successfully',
      data: {
        categories: { mainCategories: number, subCategories: number },
        plants: { total: number, lowStock: number },
        sales: { total: number, revenue: number },
        users: { total: number, active: number, inactive: number },
      },
    });
  });

  test('TC_USR_API_002 Client cannot read the dashboard summary', async ({ clientApi }) => {
    expectError(await clientApi.send('GET', SUMMARY), 403, 'You do not have permission to access this resource');
  });

  test('TC_USR_API_003 low stock counts quantities below 5', async ({ adminApi, data }) => {
    const { fernsId } = await data.basicCategories();
    await data.plant('Aloe Vera', fernsId, 25, 0);
    await data.plant('Snake Plant', fernsId, 25, 4);
    await data.plant('Peace Lily', fernsId, 25, 5);
    await data.plant('Boston Fern', fernsId, 25, 10);
    const { body } = await adminApi.send('GET', SUMMARY);
    expect(body.data.plants).toEqual({ total: 4, lowStock: 2 });
  });

  test('TC_USR_API_004 revenue includes Admin sales and Client purchases', async ({ adminApi, clientApi, data }) => {
    const { fernsId } = await data.basicCategories();
    const bostonId = await data.plant('Boston Fern', fernsId, 25, 10);
    const mossId = await data.plant('Moss Fern', fernsId, 25.5, 10);
    await new SaleApi(adminApi).sell({ plantId: bostonId, quantity: 2 });
    await new PurchaseApi(clientApi).buy({ plantId: mossId, quantity: 1 });
    const { body } = await adminApi.send('GET', SUMMARY);
    expect(body.data.sales).toEqual({ total: 2, revenue: 75.5 });
  });

  // Users cannot be deleted, so the counts are compared with the user list instead of fixed numbers.
  test('TC_USR_API_005 user counts match the user list', async ({ adminApi, users, jane }) => {
    await users.deactivate(jane.id);
    const count = async (status: string) => (await users.list(`?status=${status}`)).body.data.totalElements;
    const [active, inactive] = [await count('ACTIVE'), await count('INACTIVE')];
    expect(inactive).toBe(1);
    expect(await users.find('admin')).toBeUndefined(); // the list has no Admin, so neither do the counts
    const { body } = await adminApi.send('GET', SUMMARY);
    expect(body.data.users).toEqual({ total: active + inactive, active, inactive });
  });

  test('TC_USR_API_006 user list shows Clients only, newest first', async ({ users, jane }) => {
    const result = await users.list();
    const rows = expectPage(result, 'Users retrieved successfully', USER_FIELDS);
    expect(result.body.data).toMatchObject({ page: 1, size: 10 });
    expect(rows.map((row) => row.username)).toContain(jane.session.user.username);
    expect(rows.map((row) => row.username)).not.toContain('admin');
    expect(new Set(rows.map((row) => row.role))).toEqual(new Set(['CLIENT']));
    const times = rows.map((row) => Date.parse(row.registeredAt));
    expect(times).toEqual([...times].sort((a, b) => b - a));
  });

  test('TC_USR_API_007 search matches the email in any letter case', async ({ users }) => {
    const rows = expectPage(await users.list('?search=QATRAINING'), 'Users retrieved successfully', USER_FIELDS);
    expect(rows.map((row) => [row.username, row.email])).toEqual([['user', 'user@qatraining.local']]);
  });

  test('TC_USR_API_008 filter by INACTIVE', async ({ users, jane }) => {
    await users.deactivate(jane.id);
    const rows = expectPage(await users.list('?status=INACTIVE'), 'Users retrieved successfully', USER_FIELDS);
    expect(new Set(rows.map((row) => row.status))).toEqual(new Set(['INACTIVE']));
    expect(rows.map((row) => row.username)).toContain('jane_doe');
    expect(rows.map((row) => row.username)).not.toContain('user');
  });

  test('TC_USR_API_009 invalid status filter is rejected', async ({ users }) => {
    expectError(await users.list('?status=BLOCKED'), 400, /status/);
  });

  test('TC_USR_API_010 invalid sortBy is rejected', async ({ users }) => {
    expectError(await users.list('?sortBy=email'), 400,
      /^Invalid sortBy value\. Allowed: (username, registeredDate|registeredDate, username)$/);
  });

  test('TC_USR_API_011 deactivate a user', async ({ users, jane }) => {
    const { status, body } = await users.deactivate(jane.id);
    expect(status).toBe(200);
    expect(body).toEqual({
      success: true,
      message: 'User deactivated successfully.',
      data: {
        id: jane.id, username: JANE.username, fullName: JANE.fullName, email: JANE.email,
        role: 'CLIENT', status: 'INACTIVE', registeredAt: utcDateTime(),
      },
    });
  });

  test('TC_USR_API_012 deactivating an inactive user is rejected', async ({ users, jane }) => {
    await users.deactivate(jane.id);
    expectError(await users.deactivate(jane.id), 409, 'User is already inactive');
  });

  test('TC_USR_API_013 activate a user', async ({ users, jane }) => {
    await users.deactivate(jane.id);
    const { status, body } = await users.activate(jane.id);
    expect(status).toBe(200);
    expect(body).toEqual({
      success: true,
      message: 'User activated successfully.',
      data: {
        id: jane.id, username: JANE.username, fullName: JANE.fullName, email: JANE.email,
        role: 'CLIENT', status: 'ACTIVE', registeredAt: utcDateTime(),
      },
    });
  });

  test('TC_USR_API_014 activating an active user is rejected', async ({ users }) => {
    const user = await users.find('user');
    expectError(await users.activate(user!.id), 409, 'User is already active');
  });

  test('TC_USR_API_015 the Admin account cannot be deactivated', async ({ users, adminSession }) => {
    expectError(await users.deactivate(adminSession.user.id), 404, 'User not found');
    expect((await users.list()).status).toBe(200); // the Admin can still work
  });
});

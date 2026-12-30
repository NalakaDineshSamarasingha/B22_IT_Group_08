import { CategoryApi } from '../../src/api/CategoryApi';
import { PurchaseApi, SaleApi } from '../../src/api/SaleApi';
import { UserApi } from '../../src/api/UserApi';
import { adminTest, expect } from '../../src/fixtures/test';
import { DashboardPage } from '../../src/pages/admin/DashboardPage';
import { PlantListPage } from '../../src/pages/admin/PlantListPage';
import { SaleListPage } from '../../src/pages/admin/SaleListPage';
import { UserListPage } from '../../src/pages/admin/UserListPage';
import { ClientLoginPage } from '../../src/pages/client/ClientLoginPage';
import { PurchasesPage } from '../../src/pages/client/PurchasesPage';
import { sriLankaDate } from '../../src/support/dates';
import { loggedIn } from '../../src/support/session';

// Module M2 - Admin Dashboard & User Management (225017U) - UI test cases
const test = adminTest.extend<{ dashboard: DashboardPage; usersPage: UserListPage; users: UserApi }>({
  dashboard: async ({ page }, use) => use(new DashboardPage(page)),
  usersPage: async ({ page }, use) => use(new UserListPage(page)),
  users: async ({ adminApi }, use) => use(new UserApi(adminApi)),
});
const knownBug = (id: string) => ({ tag: '@known-bug', annotation: { type: 'bug', description: id } });

test.describe('M2 Dashboard & Users UI', { tag: ['@M2', '@UI'] }, () => {
  test.beforeEach(async ({ data }) => data.reset());

  // Expected to FAIL until BUG_M2_004 is fixed: "View users" opens the Plants page.
  test('TC_USR_UI_001 dashboard shows four cards with links', knownBug('BUG_M2_004'), async ({ page, dashboard }) => {
    await dashboard.goto();
    await expect(dashboard.activeMenu).toHaveText('Dashboard');
    await expect(dashboard.cards).toHaveCount(4);
    const cards = [
      ['Categories', 'Main categories', 'Sub-categories'],
      ['Plants', 'Total plants', 'Low stock'],
      ['Sales', 'Total sales', 'Total revenue'],
      ['Client Users', 'Total', 'Active', 'Inactive'],
    ];
    for (const [index, texts] of cards.entries()) {
      for (const text of texts) await expect(dashboard.cards.nth(index)).toContainText(text);
    }
    for (const name of ['categories', 'plants', 'sales', 'users']) {
      await dashboard.goto();
      await dashboard.link(`View ${name}`).click();
      await expect(page).toHaveURL(`/admin/${name}`);
    }
  });

  test('TC_USR_UI_002 category counts match the Category list', async ({ dashboard, data, adminApi }) => {
    const { indoorId, outdoorId } = await data.basicCategories();
    await data.category('Palms', indoorId);
    await data.category('Cactus', outdoorId);
    await dashboard.goto();
    await expect(dashboard.mainCategories).toHaveText('2');
    await expect(dashboard.subCategories).toHaveText('3');
    const { content } = (await new CategoryApi(adminApi).list()).body.data;
    expect(content.filter((category: any) => !category.parentId)).toHaveLength(2);
    expect(content.filter((category: any) => category.parentId)).toHaveLength(3);
  });

  // Expected to FAIL until BUG_M2_003 is fixed: the Plants list also shows "Low" for quantity 5.
  test('TC_USR_UI_003 low stock count matches the Low badges', knownBug('BUG_M2_003'), async ({ page, dashboard, data }) => {
    const { fernsId } = await data.basicCategories();
    await data.plant('Aloe Vera', fernsId, 25, 0);
    await data.plant('Snake Plant', fernsId, 25, 4);
    await data.plant('Peace Lily', fernsId, 25, 5);
    await data.plant('Boston Fern', fernsId, 25, 10);
    await dashboard.goto();
    await expect(dashboard.totalPlants).toHaveText('4');
    await expect(dashboard.lowStock).toHaveText('2');
    const plantsPage = new PlantListPage(page);
    await plantsPage.goto();
    await expect(plantsPage.rows).toHaveCount(4);
    await expect(plantsPage.lowBadges).toHaveCount(2);
  });

  test('TC_USR_UI_004 sales count and revenue match the Sales list', async ({ page, dashboard, data, adminApi, clientApi }) => {
    const { fernsId } = await data.basicCategories();
    const bostonId = await data.plant('Boston Fern', fernsId, 25, 10);
    const mossId = await data.plant('Moss Fern', fernsId, 25.5, 10);
    await new SaleApi(adminApi).sell({ plantId: bostonId, quantity: 2 });
    await new PurchaseApi(clientApi).buy({ plantId: mossId, quantity: 1 });
    await dashboard.goto();
    await expect(dashboard.totalSales).toHaveText('2');
    await expect(dashboard.totalRevenue).toHaveText('75.50');
    const salesPage = new SaleListPage(page);
    await salesPage.goto();
    await expect(salesPage.totals).toHaveText(['25.50', '50.00']);
  });

  // Users cannot be deleted, so the counts are compared with the user list instead of fixed numbers.
  test('TC_USR_UI_005 user counts match the user list', async ({ dashboard, users, jane }) => {
    await users.deactivate(jane.id);
    const count = async (query: string) => (await users.list(query)).body.data.totalElements;
    await dashboard.goto();
    await expect(dashboard.inactiveUsers).toHaveText('1');
    await expect(dashboard.activeUsers).toHaveText(String(await count('?status=ACTIVE')));
    await expect(dashboard.totalUsers).toHaveText(String(await count('')));
  });

  test('TC_USR_UI_006 user list columns, order and date format', async ({ usersPage, users, jane }) => {
    const newestFirst = (await users.list()).body.data.content;
    await usersPage.goto();
    await expect(usersPage.headers).toHaveText(['Username', 'Full Name', 'Email', 'Registered Date', 'Status', 'Action']);
    await expect(usersPage.usernames).toHaveText(newestFirst.map((user: any) => user.username));
    await expect(usersPage.registeredDates).toHaveText(newestFirst.map((user: any) => sriLankaDate(user.registeredAt)));
    await expect(usersPage.row(jane.session.user.username)).toBeVisible();
    await expect(usersPage.searchInput).toHaveAttribute('placeholder', 'Username or email');
    await usersPage.search('admin');
    await expect(usersPage.row('admin')).toHaveCount(0);
  });

  test('TC_USR_UI_007 status badges and actions', async ({ usersPage, users, jane }) => {
    await users.deactivate(jane.id);
    await usersPage.goto();
    await usersPage.search('user@qatraining.local');
    await expect(usersPage.statusOf('user')).toHaveText('Active');
    await expect(usersPage.statusOf('user')).toHaveClass(/text-bg-success/); // green
    await expect(usersPage.actionOf('user')).toHaveText('Deactivate');
    await usersPage.search('jane_doe');
    await expect(usersPage.statusOf('jane_doe')).toHaveText('Inactive');
    await expect(usersPage.statusOf('jane_doe')).toHaveClass(/text-bg-secondary/); // grey
    await expect(usersPage.actionOf('jane_doe')).toHaveText('Activate');
  });

  test('TC_USR_UI_008 search ignores letter case', async ({ usersPage, jane }) => {
    await usersPage.goto();
    await usersPage.search('JANE');
    await expect(usersPage.usernames).toHaveText([jane.session.user.username]);
  });

  test('TC_USR_UI_009 status filter applies immediately', async ({ usersPage, users, jane }) => {
    await users.deactivate(jane.id);
    await usersPage.goto();
    await usersPage.statusFilter.selectOption({ label: 'Inactive' });
    await expect(usersPage.usernames).toHaveText(['jane_doe']);
    await expect(usersPage.statuses).toHaveText(['Inactive']);
  });

  test('TC_USR_UI_010 search without a match', async ({ usersPage }) => {
    await usersPage.goto();
    await usersPage.search('zzznomatch');
    await expect(usersPage.emptyMessage).toHaveText('No users found');
  });

  test('TC_USR_UI_011 deactivate a user', async ({ usersPage, jane }) => {
    await usersPage.goto();
    await usersPage.search(jane.session.user.username);
    await usersPage.actionOf('jane_doe').click();
    await expect(usersPage.confirmDialog.title).toHaveText('Deactivate user');
    await expect(usersPage.confirmDialog.message).toHaveText('Are you sure you want to deactivate jane_doe?');
    await expect(usersPage.confirmDialog.cancelButton).toHaveText('Cancel');
    await expect(usersPage.confirmDialog.confirmButton).toHaveText('Deactivate');
    await usersPage.confirmDialog.confirm();
    await expect(usersPage.alert).toHaveText('User deactivated successfully.');
    await expect(usersPage.statusOf('jane_doe')).toHaveText('Inactive');
    await expect(usersPage.statusOf('jane_doe')).toHaveClass(/text-bg-secondary/);
  });

  // Expected to FAIL until BUG_M2_002 is fixed: Cancel still deactivates the user.
  test('TC_USR_UI_012 cancelling the prompt changes nothing', knownBug('BUG_M2_002'), async ({ page, usersPage, users, jane }) => {
    await usersPage.goto();
    await usersPage.search(jane.session.user.username);
    await usersPage.actionOf('jane_doe').click();
    const wrongRequest = page.waitForResponse((response) => response.url().includes('/deactivate'), { timeout: 2000 })
      .then(() => true, () => false);
    await usersPage.confirmDialog.cancel();
    expect(await wrongRequest, 'Cancel must not send a deactivate request').toBe(false);
    expect((await users.find('jane_doe'))!.status).toBe('ACTIVE');
    await expect(usersPage.statusOf('jane_doe')).toHaveText('Active');
    await expect(usersPage.alert).toHaveCount(0);
  });

  test('TC_USR_UI_013 activate a user without a prompt', async ({ usersPage, users, jane }) => {
    await users.deactivate(jane.id);
    await usersPage.goto();
    await usersPage.search('jane_doe');
    await usersPage.actionOf('jane_doe').click();
    await expect(usersPage.alert).toHaveText('User activated successfully.');
    await expect(usersPage.confirmDialog.root).toBeHidden();
    await expect(usersPage.statusOf('jane_doe')).toHaveText('Active');
    await expect(usersPage.statusOf('jane_doe')).toHaveClass(/text-bg-success/);
  });

  test('TC_USR_UI_014 only Activate and Deactivate are available', async ({ usersPage, jane }) => {
    await usersPage.goto();
    await expect(usersPage.row(jane.session.user.username)).toBeVisible();
    const count = await usersPage.rows.count();
    const actions = await usersPage.rows.locator('button, a').allInnerTexts();
    expect(actions).toHaveLength(count); // exactly one action in each row
    for (const action of actions) expect(['Activate', 'Deactivate']).toContain(action.trim());
  });

  test('TC_USR_UI_015 a deactivated Client is logged out', async ({ usersPage, jane, openBrowser }) => {
    const janePage = await openBrowser(loggedIn('client', jane.session)); // browser 1
    await new PurchasesPage(janePage).goto();
    await expect(new PurchasesPage(janePage).username).toHaveText('jane_doe');

    await usersPage.goto(); // browser 2
    await usersPage.search('jane_doe');
    await usersPage.actionOf('jane_doe').click();
    await usersPage.confirmDialog.confirm();
    await expect(usersPage.alert).toHaveText('User deactivated successfully.');

    await janePage.reload();
    await expect(janePage).toHaveURL(/\/client\/login/);
    await expect(new ClientLoginPage(janePage).alert).toHaveText('Your account is inactive. Please contact support.');
  });

  // Expected to FAIL until BUG_M2_001 is fixed: the name is misspelled "QA Traning App" (SRS 2.1, 2.3).
  test('TC_USR_UI_016 every Admin page shows the application name', knownBug('BUG_M2_001'), async ({ dashboard }) => {
    await dashboard.goto();
    for (const name of ['Dashboard', 'Categories', 'Plants', 'Sales', 'Users'] as const) {
      await dashboard.openMenu(name);
      await expect(dashboard.title).toHaveText(name);
      await expect.soft(dashboard.appName).toHaveText('QA Training App · Admin', { timeout: 1000 });
    }
  });
});

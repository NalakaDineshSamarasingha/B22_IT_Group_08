import { env } from '../../src/config/env';
import { adminTest, clientTest, expect, test } from '../../src/fixtures/test';
import { AdminLoginPage } from '../../src/pages/admin/AdminLoginPage';
import { PlantListPage } from '../../src/pages/admin/PlantListPage';
import { BuyPlantPage } from '../../src/pages/client/BuyPlantPage';
import { CatalogPage } from '../../src/pages/client/CatalogPage';
import { ClientLoginPage } from '../../src/pages/client/ClientLoginPage';
import { PlantDetailsPage } from '../../src/pages/client/PlantDetailsPage';
import { PurchasesPage } from '../../src/pages/client/PurchasesPage';

// Module M1 - Access Control & Authorization (225058U) - UI test cases
const tag = ['@M1', '@UI'];
const loginAsUser = (page: ClientLoginPage) => page.login(env.client.username, env.client.password);

test.describe('M1 Access Control UI - Guest', { tag }, () => {
  test.beforeEach(async ({ data }) => data.reset());

  const adminPages = [
    ['TC_ACC_UI_001', '/admin/plants'],
    ['TC_ACC_UI_002', '/admin/dashboard'],
    ['TC_ACC_UI_003', '/admin/users'],
    ['TC_ACC_UI_004', '/admin/sales/new'],
    ['TC_ACC_UI_006', '/admin'],
  ];
  for (const [id, path] of adminPages) {
    test(`${id} Guest opening ${path} is sent to the Admin login`, async ({ page }) => {
      const loginPage = new AdminLoginPage(page);
      await page.goto(path);
      await expect(page).toHaveURL('/admin/login');
      await expect(loginPage.loginButton).toBeVisible();
      await expect(page.locator('#admin-menu')).toHaveCount(0);
    });
  }

  test('TC_ACC_UI_005 Guest cannot open the Edit Category page', async ({ page, data }) => {
    const { indoorId } = await data.basicCategories();
    await page.goto(`/admin/categories/edit/${indoorId}`);
    await expect(page).toHaveURL('/admin/login');
    await expect(page.getByTestId('category-form')).toHaveCount(0);
  });

  test('TC_ACC_UI_007 Guest returns to My Purchases after login', async ({ page }) => {
    const purchasesPage = new PurchasesPage(page);
    await purchasesPage.goto();
    await expect(page).toHaveURL('/client/login?returnTo=%2Fclient%2Fpurchases');
    await expect(purchasesPage.rows).toHaveCount(0);
    await loginAsUser(new ClientLoginPage(page));
    await expect(page).toHaveURL('/client/purchases');
    await expect(purchasesPage.title).toHaveText('My Purchases');
  });

  test('TC_ACC_UI_008 Guest returns to Buy Plant after login', async ({ page, data }) => {
    const fernId = await data.bostonFern();
    const buyPage = new BuyPlantPage(page);
    await buyPage.goto(fernId);
    await expect(page).toHaveURL(`/client/login?returnTo=%2Fclient%2Fplants%2F${fernId}%2Fbuy`);
    await expect(buyPage.card).toHaveCount(0);
    await loginAsUser(new ClientLoginPage(page));
    await expect(page).toHaveURL(`/client/plants/${fernId}/buy`);
    await expect(buyPage.plantName).toHaveText('Boston Fern');
  });

  test('TC_ACC_UI_009 Guest cannot open Buy Plant for an out-of-stock plant', async ({ page, data }) => {
    const { aloeId } = await data.catalog();
    const buyPage = new BuyPlantPage(page);
    await buyPage.goto(aloeId);
    await expect(page).toHaveURL(`/client/login?returnTo=%2Fclient%2Fplants%2F${aloeId}%2Fbuy`);
    await expect(buyPage.card).toHaveCount(0);
  });

  test('TC_ACC_UI_010 Guest can open the catalog and plant details', async ({ page, data }) => {
    const fernId = await data.bostonFern();
    const catalogPage = new CatalogPage(page);
    await catalogPage.goto();
    await expect(page).toHaveURL('/client/plants');
    await catalogPage.openPlant('Boston Fern');
    await expect(page).toHaveURL(`/client/plants/${fernId}`);
    await expect(new PlantDetailsPage(page).plantName).toHaveText('Boston Fern');
  });
});

adminTest.describe('M1 Access Control UI - Admin', { tag }, () => {
  adminTest('TC_ACC_UI_011 Admin session is not used by the Client App', async ({ page }) => {
    await new PlantListPage(page).goto();
    await expect(page).toHaveURL('/admin/plants'); // the Admin session is active
    await new PurchasesPage(page).goto();
    await expect(page).toHaveURL(/\/client\/login/);
  });

  adminTest('TC_ACC_UI_015 Admin opens every page from the menu', async ({ page }) => {
    const adminPage = new PlantListPage(page);
    await adminPage.goto();
    for (const name of ['Dashboard', 'Categories', 'Plants', 'Sales', 'Users'] as const) {
      await adminPage.openMenu(name);
      await expect(page).toHaveURL(`/admin/${name.toLowerCase()}`);
      await expect(adminPage.title).toHaveText(name);
      await expect(adminPage.activeMenu).toHaveText(name);
    }
  });
});

clientTest.describe('M1 Access Control UI - Client', { tag }, () => {
  clientTest('TC_ACC_UI_012 Client session is not used by the Admin App', async ({ page }) => {
    await new CatalogPage(page).goto();
    await expect(new CatalogPage(page).username).toHaveText('user'); // the Client session is active
    await page.goto('/admin/dashboard');
    await expect(page).toHaveURL('/admin/login');
    await expect(page.locator('#dashboard-cards')).toHaveCount(0);
  });

  clientTest('TC_ACC_UI_013 Client can open My Purchases', async ({ page }) => {
    const purchasesPage = new PurchasesPage(page);
    await purchasesPage.goto();
    await expect(purchasesPage.title).toHaveText('My Purchases');
    await expect(page).toHaveURL('/client/purchases');
  });

  clientTest('TC_ACC_UI_014 Client can open Buy Plant', async ({ page, data }) => {
    await data.reset();
    const fernId = await data.bostonFern();
    const buyPage = new BuyPlantPage(page);
    await buyPage.goto(fernId);
    await expect(buyPage.plantName).toHaveText('Boston Fern');
    await expect(page).toHaveURL(`/client/plants/${fernId}/buy`);
    await expect(buyPage.unitPrice).toHaveText('25.00');
    await expect(buyPage.availableStock).toHaveText('10');
    await expect(buyPage.confirmButton).toBeEnabled();
  });
});

import { PlantApi } from '../../src/api/PlantApi';
import { PurchaseApi, SaleApi } from '../../src/api/SaleApi';
import { NEWBIE } from '../../src/data/accounts';
import { adminTest, clientTest, expect, test } from '../../src/fixtures/test';
import { PlantListPage } from '../../src/pages/admin/PlantListPage';
import { SaleListPage } from '../../src/pages/admin/SaleListPage';
import { SellPlantPage } from '../../src/pages/admin/SellPlantPage';
import { BuyPlantPage } from '../../src/pages/client/BuyPlantPage';
import { PurchasesPage } from '../../src/pages/client/PurchasesPage';
import { sriLankaDateTime } from '../../src/support/dates';
import { loggedIn } from '../../src/support/session';

// Module M5 - Sales, Buy Plant & My Purchases (225084U) - UI test cases
const tag = ['@M5', '@UI'];
const knownBug = (id: string) => ({ tag: '@known-bug', annotation: { type: 'bug', description: id } });

adminTest.describe('M5 Admin Sales UI', { tag }, () => {
  adminTest.beforeEach(async ({ data }) => data.reset());

  // The app always uses the current time for a sale, so both sales are made now, the Admin sale first.
  adminTest('TC_SAL_UI_001 sales list columns, order and date format', async ({ page, data, adminApi, clientApi }) => {
    const fernId = await data.bostonFern();
    await new SaleApi(adminApi).sell({ plantId: fernId, quantity: 2 });
    await new PurchaseApi(clientApi).buy({ plantId: fernId, quantity: 1 });
    const newestFirst = (await new SaleApi(adminApi).list()).body.data.content;
    const listPage = new SaleListPage(page);
    await listPage.goto();
    await expect(listPage.headers).toHaveText(['Plant', 'Quantity', 'Total price', 'Sold date', 'Customer', 'Actions']);
    await expect(listPage.customers).toHaveText(['user', 'Admin']);
    await expect(listPage.customers.getByText('Admin')).toHaveClass(/badge text-bg-secondary/); // grey badge
    await expect(listPage.totals).toHaveText(['25.00', '50.00']);
    await expect(listPage.dates).toHaveText(newestFirst.map((sale: any) => sriLankaDateTime(sale.soldDate)));
  });

  adminTest('TC_SAL_UI_002 customer type filter applies immediately', async ({ page, data, adminApi, clientApi }) => {
    const fernId = await data.bostonFern();
    await new SaleApi(adminApi).sell({ plantId: fernId, quantity: 2 });
    await new PurchaseApi(clientApi).buy({ plantId: fernId, quantity: 1 });
    const listPage = new SaleListPage(page);
    await listPage.goto();
    await expect(listPage.rows).toHaveCount(2);
    await listPage.customerTypeFilter.selectOption({ label: 'Client' });
    await expect(listPage.customers).toHaveText(['user']);
  });

  adminTest('TC_SAL_UI_003 Sold from after Sold to is rejected', async ({ page, data, adminApi }) => {
    const fernId = await data.bostonFern();
    await new SaleApi(adminApi).sell({ plantId: fernId, quantity: 2 });
    const listPage = new SaleListPage(page);
    await listPage.goto();
    await expect(listPage.rows).toHaveCount(1);
    await listPage.soldFromInput.fill('2026-11-30');
    await listPage.soldToInput.fill('2026-11-01');
    await listPage.searchButton.click();
    await expect(listPage.soldToError).toHaveText('"Sold to" must be on or after "Sold from"');
    await expect(listPage.rows).toHaveCount(1); // the current results are kept
  });

  adminTest('TC_SAL_UI_004 empty sales list', async ({ page }) => {
    const listPage = new SaleListPage(page);
    await listPage.goto();
    await expect(listPage.emptyMessage).toHaveText('No sales found');
  });

  adminTest('TC_SAL_UI_005 Sell Plant lists only plants in stock', async ({ page, data }) => {
    await data.catalog();
    await new SaleListPage(page).goto();
    await new SaleListPage(page).sellButton.click();
    await expect(page).toHaveURL('/admin/sales/new');
    await expect(new SellPlantPage(page).plantSelect.locator('option')).toHaveText(
      ['Select a plant', 'Areca Palm (Stock: 3)', 'Boston Fern (Stock: 10)']);
  });

  adminTest('TC_SAL_UI_006 sell a plant', async ({ page, data, adminApi }) => {
    const fernId = await data.bostonFern();
    const sellPage = new SellPlantPage(page);
    await sellPage.goto();
    await sellPage.fill('Boston Fern (Stock: 10)', '4');
    await expect(sellPage.summary).toHaveText(/Unit price\s*25\.00\s*×\s*4\s*=\s*Total\s*100\.00/);
    await sellPage.sellButton.click();
    await expect(page).toHaveURL('/admin/sales');
    const listPage = new SaleListPage(page);
    await expect(listPage.alert).toHaveText('Sale completed successfully');
    await expect(listPage.customers).toHaveText(['Admin']);
    await expect(listPage.rows.locator('.sale-quantity')).toHaveText(['4']);
    await expect(listPage.totals).toHaveText(['100.00']);
    expect(await new PlantApi(adminApi).stockOf(fernId)).toBe(6);
  });

  adminTest('TC_SAL_UI_007 selling more than the stock is rejected', async ({ page, data, adminApi }) => {
    const { arecaId } = await data.catalog();
    const sellPage = new SellPlantPage(page);
    await sellPage.goto();
    await sellPage.sell('Areca Palm (Stock: 3)', '5');
    await expect(sellPage.quantityError).toHaveText('Only 3 items available in stock');
    await expect(page).toHaveURL('/admin/sales/new');
    expect(await new PlantApi(adminApi).stockOf(arecaId)).toBe(3);
  });

  adminTest('TC_SAL_UI_008 selling quantity 0 is rejected', async ({ page, data }) => {
    await data.bostonFern();
    const sellPage = new SellPlantPage(page);
    await sellPage.goto();
    await sellPage.sell('Boston Fern (Stock: 10)', '0');
    await expect(sellPage.quantityError).toHaveText('Quantity must be greater than 0');
  });

  adminTest('TC_SAL_UI_009 deleting a purchase returns the stock', async ({ page, data, adminApi, clientApi, clientSession, openBrowser }) => {
    const fernId = await data.bostonFern();
    await new PurchaseApi(clientApi).buy({ plantId: fernId, quantity: 2 });
    await new PlantApi(adminApi).setStock(fernId, 8); // precondition "stock now 8", because of BUG_M5_001
    const listPage = new SaleListPage(page);
    await listPage.goto();
    await listPage.clickDelete('Boston Fern', 'user');
    await expect(listPage.confirmDialog.message).toHaveText(
      'Are you sure you want to delete the sale of 2 × "Boston Fern" to user? The quantity will be returned to stock.');
    await listPage.confirmDialog.confirm();
    await expect(listPage.alert).toHaveText('Sale deleted successfully');

    const plantsPage = new PlantListPage(page);
    await plantsPage.goto();
    await expect(plantsPage.quantityOf('Boston Fern')).toHaveText('10');

    const purchasesPage = new PurchasesPage(await openBrowser(loggedIn('client', clientSession)));
    await purchasesPage.goto();
    await expect(purchasesPage.emptyMessage).toBeVisible();
  });
});

clientTest.describe('M5 Buy Plant & My Purchases UI', { tag }, () => {
  clientTest.beforeEach(async ({ data }) => data.reset());

  clientTest('TC_SAL_UI_010 Buy Plant shows the details and updates the total', async ({ page, data }) => {
    const buyPage = new BuyPlantPage(page);
    await buyPage.goto(await data.bostonFern());
    await expect(buyPage.plantName).toHaveText('Boston Fern');
    await expect(buyPage.unitPrice).toHaveText('25.00');
    await expect(buyPage.availableStock).toHaveText('10');
    await expect(buyPage.quantityInput).toHaveValue('1');
    await expect(buyPage.totalPrice).toHaveText('25.00');
    await buyPage.quantityInput.fill('3');
    await expect(buyPage.totalPrice).toHaveText('75.00');
  });

  // Expected to FAIL until BUG_M5_001 is fixed: a purchase does not reduce the stock.
  clientTest('TC_SAL_UI_011 buy a plant', knownBug('BUG_M5_001'), async ({ page, data, adminApi }) => {
    const fernId = await data.bostonFern();
    const buyPage = new BuyPlantPage(page);
    await buyPage.goto(fernId);
    await buyPage.buy('2');
    await expect(page).toHaveURL('/client/purchases');
    const purchasesPage = new PurchasesPage(page);
    await expect(purchasesPage.alert).toHaveText('Purchase completed successfully.');
    await expect(purchasesPage.plants).toHaveText(['Boston Fern']);
    await expect(purchasesPage.rows.locator('.purchase-quantity')).toHaveText(['2']);
    await expect(purchasesPage.rows.locator('.purchase-unit-price')).toHaveText(['25.00']);
    await expect(purchasesPage.rows.locator('.purchase-total')).toHaveText(['50.00']);
    expect(await new PlantApi(adminApi).stockOf(fernId), 'stock after buying 2 of 10').toBe(8);
  });

  clientTest('TC_SAL_UI_012 out-of-stock plant cannot be bought', async ({ page, data }) => {
    const { aloeId } = await data.catalog();
    const buyPage = new BuyPlantPage(page);
    await buyPage.goto(aloeId);
    await expect(buyPage.outOfStockMessage).toHaveText('This plant is out of stock');
    await expect(buyPage.outOfStockMessage).toHaveClass(/alert-warning/); // yellow
    await expect(buyPage.confirmButton).toBeDisabled();
  });

  clientTest('TC_SAL_UI_013 stock that dropped while buying', async ({ page, data, adminApi }) => {
    const fernId = await data.bostonFern();
    const buyPage = new BuyPlantPage(page);
    await buyPage.goto(fernId);
    await buyPage.quantityInput.fill('8');
    await new SaleApi(adminApi).sell({ plantId: fernId, quantity: 5 });
    await buyPage.confirmButton.click();
    await expect(buyPage.quantityError).toHaveText('Only 5 items available in stock');
    await expect(buyPage.availableStock).toHaveText('5');
    await expect(page).toHaveURL(`/client/plants/${fernId}/buy`);
    expect(await new PlantApi(adminApi).stockOf(fernId)).toBe(5);
  });

  // Expected to FAIL until BUG_M5_002 (UTC time) and BUG_M5_003 (purchases of all Clients) are fixed.
  clientTest('TC_SAL_UI_015 My Purchases shows own purchases in Sri Lanka time', knownBug('BUG_M5_002, BUG_M5_003'),
    async ({ page, data, adminApi, clientApi, jane }) => {
      const { bostonId, arecaId, fernsId } = await data.catalog();
      const own = (await new PurchaseApi(clientApi).buy({ plantId: bostonId, quantity: 2 })).body.data;
      await new PlantApi(adminApi).update(bostonId, { name: 'Boston Fern', categoryId: fernsId, price: 40, quantity: 10 });
      await new PurchaseApi(jane.api).buy({ plantId: arecaId, quantity: 1 });

      const purchasesPage = new PurchasesPage(page);
      await purchasesPage.goto();
      await expect(purchasesPage.headers).toHaveText(['Plant', 'Quantity', 'Unit Price', 'Total Price', 'Purchase Date']);
      for (const name of ['Plant', 'Quantity', 'Total Price', 'Purchase Date']) {
        await expect(purchasesPage.headers.getByRole('button', { name })).toBeVisible();
      }
      await expect(purchasesPage.headers.nth(2).getByRole('button')).toHaveCount(0); // Unit Price is not sortable
      await expect(purchasesPage.row(own.id).locator('.purchase-unit-price')).toHaveText('25.00');
      await expect(purchasesPage.rows.getByRole('button')).toHaveCount(0); // no Edit or Cancel
      // soft: report both bugs in one run
      await expect.soft(purchasesPage.row(own.id).locator('.purchase-date')).toHaveText(sriLankaDateTime(own.purchaseDate));
      await expect.soft(purchasesPage.plants, "jane_doe's purchase must not be listed").toHaveText(['Boston Fern']);
    });

  // Expected to FAIL until BUG_M5_004 is fixed: the page shows "Quantity must be at least 1" (SRS 7.5).
  clientTest('TC_SAL_UI_016 buying quantity 0 is rejected', knownBug('BUG_M5_004'), async ({ page, data, clientApi }) => {
    const buyPage = new BuyPlantPage(page);
    await buyPage.goto(await data.bostonFern());
    await buyPage.buy('0');
    await expect(buyPage.totalPrice).toHaveText('–');
    expect((await new PurchaseApi(clientApi).list()).body.data.totalElements).toBe(0);
    await expect(buyPage.quantityError).toHaveText('Quantity must be greater than 0');
  });
});

test.describe('M5 My Purchases UI - new Client', { tag }, () => {
  test('TC_SAL_UI_014 Client without purchases', async ({ data, clientAccount, openBrowser }) => {
    await data.reset();
    const { session } = await clientAccount(NEWBIE);
    const page = await openBrowser(loggedIn('client', session));
    const purchasesPage = new PurchasesPage(page);
    await purchasesPage.goto();
    await expect(purchasesPage.emptyMessage).toHaveText('You have not made any purchases yet.');
    await expect(purchasesPage.browsePlantsButton).toHaveText('Browse plants');
    await purchasesPage.browsePlantsButton.click();
    await expect(page).toHaveURL('/client/plants');
  });
});

import { SaleApi } from '../../src/api/SaleApi';
import { adminTest, expect } from '../../src/fixtures/test';
import { PlantFormPage } from '../../src/pages/admin/PlantFormPage';
import { PlantListPage } from '../../src/pages/admin/PlantListPage';

// Module M4 - Plant Management (225079J) - UI test cases
const test = adminTest.extend<{ listPage: PlantListPage; formPage: PlantFormPage }>({
  listPage: async ({ page }, use) => use(new PlantListPage(page)),
  formPage: async ({ page }, use) => use(new PlantFormPage(page)),
});

test.describe('M4 Plant UI', { tag: ['@M4', '@UI'] }, () => {
  test.beforeEach(async ({ data }) => data.reset());

  test('TC_PLT_UI_001 list columns, order and paging', async ({ listPage, data }) => {
    const { fernsId } = await data.basicCategories();
    await data.plant('Boston Fern', fernsId, 25, 10);
    for (const letter of 'KJIHGFEDCA') await data.plant(`${letter} Fern`, fernsId);
    await listPage.goto();
    await expect(listPage.headers).toHaveText(['Name', 'Category', 'Price', 'Quantity', 'Actions']);
    await expect(listPage.names).toHaveText(
      ['A Fern', 'Boston Fern', 'C Fern', 'D Fern', 'E Fern', 'F Fern', 'G Fern', 'H Fern', 'I Fern', 'J Fern']);
    const row = listPage.row('Boston Fern');
    await expect(row.locator('.category-sub')).toHaveText('Ferns');
    await expect(row.locator('.category-main')).toHaveText('Indoor');
    await expect(row.locator('.category-main')).toHaveClass(/small text-muted/);
    await expect(listPage.priceOf('Boston Fern')).toHaveText('25.00');
    await expect(listPage.rows.getByRole('link', { name: 'Edit' })).toHaveCount(10);
    await expect(listPage.rows.getByRole('button', { name: 'Delete' })).toHaveCount(10);
  });

  // Expected to FAIL until BUG_M2_003 is fixed: quantity 5 also shows "Low".
  test('TC_PLT_UI_002 Low badge below quantity 5', {
    tag: '@known-bug',
    annotation: { type: 'bug', description: 'BUG_M2_003' },
  }, async ({ listPage, data }) => {
    const { fernsId } = await data.basicCategories();
    await data.plant('Aloe Vera', fernsId, 25, 0);
    await data.plant('Snake Plant', fernsId, 25, 4);
    await data.plant('Peace Lily', fernsId, 25, 5);
    await listPage.goto();
    for (const name of ['Aloe Vera', 'Snake Plant']) {
      await expect(listPage.lowBadgeOf(name)).toHaveText('Low');
      await expect(listPage.lowBadgeOf(name)).toHaveClass(/text-bg-warning/); // yellow
    }
    await expect(listPage.lowBadgeOf('Peace Lily')).toHaveCount(0);
  });

  test('TC_PLT_UI_003 search is partial and ignores letter case', async ({ listPage, data }) => {
    await data.catalog();
    await listPage.goto();
    await listPage.search('FERN');
    await expect(listPage.names).toHaveText(['Boston Fern']);
  });

  test('TC_PLT_UI_004 filter by all plants of a main category', async ({ listPage, data }) => {
    await data.catalog();
    await listPage.goto();
    await expect(listPage.categoryFilter.locator('option')).toHaveText(
      ['All', 'All Indoor', 'Ferns', 'Palms', 'All Outdoor', 'Cactus']);
    await listPage.categoryFilter.selectOption({ label: 'All Indoor' });
    await expect(listPage.names).toHaveText(['Areca Palm', 'Boston Fern']);
  });

  test('TC_PLT_UI_005 sort by price descending', async ({ listPage, data }) => {
    const { fernsId } = await data.basicCategories();
    await data.plant('Boston Fern', fernsId, 25);
    await data.plant('Royal Fern', fernsId, 100);
    await data.plant('Lady Fern', fernsId, 5);
    await listPage.goto();
    await listPage.sortBy('Price');
    await expect(listPage.prices).toHaveText(['5.00', '25.00', '100.00']);
    await listPage.sortBy('Price');
    await expect(listPage.prices).toHaveText(['100.00', '25.00', '5.00']);
  });

  test('TC_PLT_UI_006 search without a match', async ({ listPage, data }) => {
    await data.bostonFern();
    await listPage.goto();
    await listPage.search('zzz');
    await expect(listPage.emptyMessage).toHaveText('No plants found');
  });

  test('TC_PLT_UI_007 add a plant', async ({ page, listPage, formPage, data }) => {
    await data.bostonFern();
    await listPage.goto();
    await listPage.addButton.click();
    await expect(page).toHaveURL('/admin/plants/add');
    await formPage.save({ name: 'Snake Plant', category: 'Ferns', price: '18.5', quantity: '7' });
    await expect(page).toHaveURL('/admin/plants');
    await expect(listPage.alert).toHaveText('Plant created successfully');
    await expect(listPage.priceOf('Snake Plant')).toHaveText('18.50');
    await expect(listPage.quantityOf('Snake Plant')).toHaveText('7');
  });

  test('TC_PLT_UI_008 empty form shows all required messages', async ({ formPage }) => {
    await formPage.gotoAdd();
    await formPage.save();
    await expect(formPage.nameError).toHaveText('Plant name is required');
    await expect(formPage.categoryError).toHaveText('Category is required');
    await expect(formPage.priceError).toHaveText('Price is required');
    await expect(formPage.quantityError).toHaveText('Quantity is required');
  });

  test('TC_PLT_UI_009 category dropdown groups sub-categories', async ({ formPage, data }) => {
    const { indoorId } = await data.basicCategories();
    await data.category('Palms', indoorId);
    await formPage.gotoAdd();
    await expect(formPage.categorySelect.locator('option')).toHaveText(['Select a category', 'Ferns', 'Palms']);
    const group = formPage.categorySelect.locator('optgroup');
    await expect(group).toHaveCount(1);
    await expect(group).toHaveAttribute('label', 'Indoor'); // a group label cannot be selected
    await expect(group.locator('option')).toHaveText(['Ferns', 'Palms']);
  });

  test('TC_PLT_UI_010 price above the maximum is rejected', async ({ listPage, formPage, data }) => {
    await data.bostonFern();
    await formPage.gotoAdd();
    await formPage.save({ name: 'Golden Fern', category: 'Ferns', price: '10000.01', quantity: '1' });
    await expect(formPage.priceError).toHaveText('Price cannot exceed 10000.00');
    await listPage.goto();
    await expect(listPage.names).toHaveText(['Boston Fern']);
  });

  test('TC_PLT_UI_011 price that is not a number is rejected', async ({ formPage, data }) => {
    await data.bostonFern();
    await formPage.gotoAdd();
    await formPage.save({ name: 'Golden Fern', category: 'Ferns', price: 'ten', quantity: '1' });
    await expect(formPage.priceError).toHaveText('Price must be a number');
  });

  test('TC_PLT_UI_012 duplicate name is rejected', async ({ formPage, data }) => {
    await data.bostonFern();
    await formPage.gotoAdd();
    await formPage.save({ name: ' boston fern ', category: 'Ferns', price: '10', quantity: '1' });
    await expect(formPage.nameError).toHaveText('Plant name already exists');
  });

  test('TC_PLT_UI_013 edit the price', async ({ page, listPage, formPage, data }) => {
    const fernId = await data.bostonFern();
    await formPage.gotoEdit(fernId);
    await expect(formPage.nameInput).toHaveValue('Boston Fern');
    await formPage.save({ price: '30' });
    await expect(page).toHaveURL('/admin/plants');
    await expect(listPage.alert).toHaveText('Plant updated successfully');
    await expect(listPage.priceOf('Boston Fern')).toHaveText('30.00');
  });

  test('TC_PLT_UI_014 delete a plant without sales', async ({ listPage, data }) => {
    const { fernsId } = await data.basicCategories();
    await data.plant('Boston Fern', fernsId);
    await data.plant('Snake Plant', fernsId);
    await listPage.goto();
    await listPage.clickDelete('Snake Plant');
    await expect(listPage.confirmDialog.message).toHaveText('Are you sure you want to delete the plant "Snake Plant"?');
    await expect(listPage.confirmDialog.cancelButton).toHaveText('Cancel');
    await expect(listPage.confirmDialog.confirmButton).toHaveText('Delete');
    await listPage.confirmDialog.confirm();
    await expect(listPage.alert).toHaveText('Plant deleted successfully');
    await expect(listPage.names).toHaveText(['Boston Fern']);
  });

  test('TC_PLT_UI_015 plant with a sale cannot be deleted', async ({ listPage, data, adminApi }) => {
    const fernId = await data.bostonFern();
    expect((await new SaleApi(adminApi).sell({ plantId: fernId, quantity: 1 })).status).toBe(201);
    await listPage.goto();
    await listPage.clickDelete('Boston Fern');
    await listPage.confirmDialog.confirm();
    await expect(listPage.alert).toHaveText('Plant cannot be deleted because it has sales records.');
    await expect(listPage.row('Boston Fern')).toBeVisible();
  });
});

import { adminTest, expect } from '../../src/fixtures/test';
import { CategoryFormPage } from '../../src/pages/admin/CategoryFormPage';
import { CategoryListPage } from '../../src/pages/admin/CategoryListPage';

// Module M3 - Category Management (224022X) - UI test cases
const test = adminTest.extend<{ listPage: CategoryListPage; formPage: CategoryFormPage }>({
  listPage: async ({ page }, use) => use(new CategoryListPage(page)),
  formPage: async ({ page }, use) => use(new CategoryFormPage(page)),
});

test.describe('M3 Category UI', { tag: ['@M3', '@UI'] }, () => {
  test.beforeEach(async ({ data }) => data.reset());

  test('TC_CAT_UI_001 list shows 10 categories per page sorted by ID', async ({ listPage, data }) => {
    const mains = ['Indoor', 'Outdoor', 'Garden', 'Shrubs', 'Trees', 'Climbers', 'Aquatic', 'Bulbs', 'Herbs', 'Mosses'];
    const ids: number[] = [];
    for (const name of mains) ids.push(await data.category(name));
    await data.category('Ferns', ids[0]);
    await data.category('Cactus', ids[1]);

    await listPage.goto();
    await expect(listPage.headers).toHaveText(['ID', 'Name', 'Parent', 'Actions']);
    await expect(listPage.names).toHaveText(mains); // created in ID order
    await expect(listPage.parentOf('Indoor')).toHaveText('—');
    await expect(listPage.summary).toHaveText('Showing 1–10 of 12 categories');
    await expect(listPage.rows.getByRole('link', { name: 'Edit' })).toHaveCount(10);
    await expect(listPage.rows.getByRole('button', { name: 'Delete' })).toHaveCount(10);

    await listPage.goToPage(2);
    await expect(listPage.names).toHaveText(['Ferns', 'Cactus']);
    await expect(listPage.parentOf('Ferns')).toHaveText('Indoor');
    await expect(listPage.summary).toHaveText('Showing 11–12 of 12 categories');
  });

  test('TC_CAT_UI_002 search is partial and ignores letter case', async ({ listPage, data }) => {
    await data.basicCategories();
    await listPage.goto();
    await listPage.search('DOO');
    await expect(listPage.names).toHaveText(['Indoor', 'Outdoor']);
  });

  test('TC_CAT_UI_003 parent filter applies immediately', async ({ listPage, data }) => {
    const { indoorId, outdoorId } = await data.basicCategories();
    await data.category('Palms', indoorId);
    await data.category('Cactus', outdoorId);
    await listPage.goto();
    await expect(listPage.parentFilter.locator('option')).toHaveText(['All', 'Indoor', 'Outdoor']);
    await listPage.filterByParent('Indoor');
    await expect(listPage.names).toHaveText(['Ferns', 'Palms']);
  });

  test('TC_CAT_UI_004 sort by parent descending lists main categories last', async ({ listPage, data }) => {
    const { outdoorId } = await data.basicCategories();
    await data.category('Cactus', outdoorId);
    await listPage.goto();
    await listPage.sortBy('Parent');
    await expect(listPage.names).toHaveText(['Indoor', 'Outdoor', 'Ferns', 'Cactus']);
    await listPage.sortBy('Parent');
    await expect(listPage.names).toHaveText(['Cactus', 'Ferns', 'Indoor', 'Outdoor']);
  });

  test('TC_CAT_UI_005 add a main category', async ({ page, listPage, formPage }) => {
    await listPage.goto();
    await listPage.addButton.click();
    await expect(page).toHaveURL('/admin/categories/add');
    await formPage.save('Herbs');
    await expect(page).toHaveURL('/admin/categories');
    await expect(listPage.alert).toHaveText('Category created successfully');
    await expect(listPage.parentOf('Herbs')).toHaveText('—');
  });

  test('TC_CAT_UI_006 empty name shows the required message', async ({ listPage, formPage }) => {
    await formPage.gotoAdd();
    await formPage.save('');
    await expect(formPage.nameError).toBeVisible();
    await expect(formPage.nameError).toHaveText('Category name is required');
    await listPage.goto();
    await expect(listPage.names).toHaveCount(0);
  });

  test('TC_CAT_UI_007 name above 10 characters shows the length message', async ({ formPage }) => {
    await formPage.gotoAdd();
    await formPage.save('Flowerpots1');
    await expect(formPage.nameError).toBeVisible();
    await expect(formPage.nameError).toHaveText('Category name must be between 3 and 10 characters');
  });

  test('TC_CAT_UI_008 parent dropdown lists only main categories', async ({ formPage, data }) => {
    await data.basicCategories();
    await formPage.gotoAdd();
    await expect(formPage.parentOptions).toHaveText(['None (main category)', 'Indoor', 'Outdoor']);
  });

  test('TC_CAT_UI_009 category being edited is not in its parent dropdown', async ({ formPage, data }) => {
    const { outdoorId } = await data.basicCategories();
    await formPage.gotoEdit(outdoorId);
    await expect(formPage.nameInput).toHaveValue('Outdoor');
    await expect(formPage.parentOptions).toHaveText(['None (main category)', 'Indoor']);
  });

  test('TC_CAT_UI_010 update a category name', async ({ page, listPage, formPage, data }) => {
    const { outdoorId } = await data.basicCategories();
    await formPage.gotoEdit(outdoorId);
    await expect(formPage.nameInput).toHaveValue('Outdoor');
    await formPage.save('Garden');
    await expect(page).toHaveURL('/admin/categories');
    await expect(listPage.alert).toHaveText('Category updated successfully');
    await expect(listPage.names).toHaveText(['Indoor', 'Garden', 'Ferns']);
  });

  test('TC_CAT_UI_011 delete an unused category', async ({ listPage, data }) => {
    await data.basicCategories();
    await data.category('Herbs');
    await listPage.goto();
    await listPage.clickDelete('Herbs');
    await expect(listPage.confirmDialog.message).toHaveText('Are you sure you want to delete the category "Herbs"?');
    await expect(listPage.confirmDialog.cancelButton).toHaveText('Cancel');
    await expect(listPage.confirmDialog.confirmButton).toHaveText('Delete');
    await listPage.confirmDialog.confirm();
    await expect(listPage.alert).toHaveText('Category deleted successfully');
    await expect(listPage.names).toHaveText(['Indoor', 'Outdoor', 'Ferns']);
  });

  test('TC_CAT_UI_012 category with 1 sub-category cannot be deleted', async ({ listPage, data }) => {
    const outdoorId = await data.category('Outdoor');
    await data.category('Cactus', outdoorId);
    await listPage.goto();
    await listPage.clickDelete('Outdoor');
    await listPage.confirmDialog.confirm();
    await expect(listPage.alert).toHaveText('Category cannot be deleted because it has 1 sub-category.');
    await expect(listPage.row('Outdoor')).toBeVisible();
  });

  test('TC_CAT_UI_013 editing a non-existent category shows not found', async ({ page, formPage }) => {
    await formPage.gotoEdit(99999);
    await expect(formPage.notFoundMessage).toHaveText('Category not found');
    await expect(formPage.form).toBeHidden();
    await formPage.backButton.click();
    await expect(page).toHaveURL('/admin/categories');
  });

  test('TC_CAT_UI_014 duplicate sub-category name is rejected', async ({ listPage, formPage, data }) => {
    await data.basicCategories();
    await formPage.gotoAdd();
    await formPage.save(' ferns ', 'Indoor');
    await expect(formPage.nameError).toHaveText('Category name already exists');
    await listPage.goto();
    await expect(listPage.names).toHaveText(['Indoor', 'Outdoor', 'Ferns']);
  });

  test('TC_CAT_UI_015 cancel returns to the list without saving', async ({ page, listPage, formPage, data }) => {
    await data.basicCategories();
    await formPage.gotoAdd();
    await formPage.nameInput.fill('Bonsai');
    await formPage.cancelButton.click();
    await expect(page).toHaveURL('/admin/categories');
    await expect(listPage.names).toHaveText(['Indoor', 'Outdoor', 'Ferns']);
  });

  // Expected to FAIL until BUG_M3_002 is fixed: Reset leaves the old text in the search box (SRS 2.4).
  test('TC_CAT_UI_016 Reset clears the search box', {
    tag: '@known-bug',
    annotation: { type: 'bug', description: 'BUG_M3_002' },
  }, async ({ page, listPage, data }) => {
    await data.basicCategories();
    await data.category('Trees');
    await listPage.goto();
    await listPage.search('ree');
    await expect(listPage.names).toHaveText(['Trees']);
    await listPage.sortBy('Name');
    await expect(page).toHaveURL(/sortBy=name/);

    await listPage.resetButton.click();
    await expect(page).toHaveURL('/admin/categories');
    await expect(listPage.names).toHaveText(['Indoor', 'Outdoor', 'Ferns', 'Trees']);
    await expect(listPage.parentFilter).toHaveValue('');
    await expect(listPage.searchInput).toHaveValue('');
  });
});

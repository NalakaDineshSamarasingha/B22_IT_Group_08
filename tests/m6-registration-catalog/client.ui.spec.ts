import { newAccount } from '../../src/data/accounts';
import { clientTest, expect, test as guestTest } from '../../src/fixtures/test';
import { CatalogPage } from '../../src/pages/client/CatalogPage';
import { ClientLoginPage } from '../../src/pages/client/ClientLoginPage';
import { RegisterPage } from '../../src/pages/client/RegisterPage';

// Module M6 - Registration & Plant Catalog (225097L) - UI test cases
const tag = ['@M6', '@UI'];
const test = guestTest.extend<{ registerPage: RegisterPage; catalogPage: CatalogPage }>({
  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  catalogPage: async ({ page }, use) => use(new CatalogPage(page)),
});

test.describe('M6 Registration UI', { tag }, () => {
  test('TC_CLT_UI_001 register a Client', async ({ page, registerPage, catalogPage }) => {
    await registerPage.goto();
    await registerPage.register(newAccount());
    await expect(page).toHaveURL('/client/login');
    await expect(new ClientLoginPage(page).alert).toHaveText('Registration successful. Please log in.');
    await catalogPage.goto(); // still a Guest
    await expect(catalogPage.loginLink).toBeVisible();
    await expect(catalogPage.registerLink).toBeVisible();
  });

  test('TC_CLT_UI_002 empty form shows all required messages', async ({ registerPage }) => {
    await registerPage.goto();
    await registerPage.registerButton.click();
    await expect(registerPage.fullNameError).toHaveText('Full name is required');
    await expect(registerPage.emailError).toHaveText('Email is required');
    await expect(registerPage.usernameError).toHaveText('Username is required');
    await expect(registerPage.passwordError).toHaveText('Password is required');
    await expect(registerPage.confirmPasswordError).toHaveText('Please confirm your password');
    await expect(registerPage.fullNameError).toHaveCSS('color', 'rgb(220, 53, 69)'); // red
  });

  test('TC_CLT_UI_003 full name below 2 characters is rejected', async ({ registerPage }) => {
    await registerPage.goto();
    await registerPage.register({ ...newAccount(), fullName: 'J' });
    await expect(registerPage.fullNameError).toHaveText('Full name must be between 2 and 50 characters');
  });

  test('TC_CLT_UI_004 passwords are masked', async ({ registerPage }) => {
    await registerPage.goto();
    for (const input of [registerPage.passwordInput, registerPage.confirmPasswordInput]) {
      await input.fill('Secret123');
      await expect(input).toHaveAttribute('type', 'password');
    }
  });

  test('TC_CLT_UI_005 taken username is rejected', async ({ registerPage }) => {
    await registerPage.goto();
    await registerPage.register({ ...newAccount(), username: 'User' });
    await expect(registerPage.usernameError).toHaveText('Username is already taken');
  });

  test('TC_CLT_UI_006 email above 100 characters is rejected', async ({ registerPage }) => {
    await registerPage.goto();
    await registerPage.register({ ...newAccount(), email: `${'a'.repeat(92)}@mail.com` });
    await expect(registerPage.emailError).toHaveText('Email must not exceed 100 characters');
  });
});

test.describe('M6 Catalog UI - Guest', { tag }, () => {
  test('TC_CLT_UI_008 Guest header', async ({ catalogPage }) => {
    await catalogPage.goto();
    await expect(catalogPage.loginLink).toBeVisible();
    await expect(catalogPage.registerLink).toBeVisible();
    await expect(catalogPage.purchasesLink).toHaveCount(0);
  });

  test('TC_CLT_UI_010 /client opens the catalog', async ({ page, catalogPage }) => {
    await page.goto('/client');
    await expect(page).toHaveURL('/client/plants');
    await expect(catalogPage.title).toHaveText('Plant Catalog');
  });

  test('TC_CLT_UI_011 catalog shows 12 plants per page', async ({ catalogPage, data }) => {
    await data.reset();
    const { fernsId } = await data.basicCategories();
    const names = [...'ABCDEFGHIJKLMN'].map((letter) => `${letter} Fern`); // 14 plants
    for (const name of [...names].reverse()) await data.plant(name, fernsId, 12.5, 10);

    await catalogPage.goto();
    await expect(catalogPage.names).toHaveText(names.slice(0, 12));
    await expect(catalogPage.summary).toHaveText('Showing 1–12 of 14 plants');
    const card = catalogPage.card('A Fern');
    await expect(card.locator('.plant-category')).toHaveText('Indoor > Ferns');
    await expect(card.locator('.plant-price')).toHaveText('12.50');
    await expect(catalogPage.badge('A Fern')).toHaveText('In Stock');
    await expect(catalogPage.cards.getByRole('button', { name: 'Buy' })).toHaveCount(12);
    await catalogPage.goToPage(2);
    await expect(catalogPage.names).toHaveText(names.slice(12));
  });

  // Expected to FAIL until BUG_M6_002 is fixed: a plant without stock shows "In Stock" and can be bought.
  test('TC_CLT_UI_012 stock badges and Buy buttons', {
    tag: '@known-bug',
    annotation: { type: 'bug', description: 'BUG_M6_002' },
  }, async ({ catalogPage, data }) => {
    await data.reset();
    await data.catalog();
    await catalogPage.goto();
    await expect(catalogPage.badge('Areca Palm')).toHaveText('Only 3 left');
    await expect(catalogPage.badge('Areca Palm')).toHaveClass(/badge-orange/);
    await expect(catalogPage.buyButton('Areca Palm')).toBeEnabled();
    await expect(catalogPage.badge('Boston Fern')).toHaveText('In Stock');
    await expect(catalogPage.badge('Boston Fern')).toHaveClass(/text-bg-success/); // green
    await expect(catalogPage.buyButton('Boston Fern')).toBeEnabled();
    // soft: check the badge and the button in one run
    await expect.soft(catalogPage.badge('Aloe Vera')).toHaveText('Out of Stock');
    await expect.soft(catalogPage.badge('Aloe Vera')).toHaveClass(/text-bg-danger/); // red
    await expect.soft(catalogPage.buyButton('Aloe Vera')).toBeDisabled();
  });

  test('TC_CLT_UI_013 search without a match', async ({ catalogPage, data }) => {
    await data.reset();
    await data.catalog();
    await catalogPage.goto();
    await catalogPage.search('orchid');
    await expect(catalogPage.emptyMessage).toHaveText('No plants found');
  });

  test('TC_CLT_UI_014 filter by all plants of a main category', async ({ catalogPage, data }) => {
    await data.reset();
    await data.catalog();
    await catalogPage.goto();
    await expect(catalogPage.categoryFilter.locator('option')).toHaveText(
      ['All categories', 'All Indoor', 'Ferns', 'Palms', 'All Outdoor', 'Cactus']);
    await catalogPage.categoryFilter.selectOption({ label: 'All Indoor' });
    await expect(catalogPage.names).toHaveText(['Areca Palm', 'Boston Fern']);
  });
});

clientTest.describe('M6 Catalog UI - Client', { tag }, () => {
  clientTest('TC_CLT_UI_007 Client opening Register is sent to the catalog', async ({ page }) => {
    await new RegisterPage(page).goto();
    await expect(page).toHaveURL('/client/plants');
  });

  clientTest('TC_CLT_UI_009 Client header', async ({ page }) => {
    const catalogPage = new CatalogPage(page);
    await catalogPage.goto();
    await expect(catalogPage.username).toHaveText('user');
    await expect(catalogPage.purchasesLink).toBeVisible();
    await expect(catalogPage.logoutButton).toBeVisible();
    await expect(catalogPage.loginLink).toHaveCount(0);
    await expect(catalogPage.registerLink).toHaveCount(0);
  });

  clientTest('TC_CLT_UI_015 sort by price, high to low', async ({ page, data }) => {
    await data.reset();
    await data.catalog();
    const catalogPage = new CatalogPage(page);
    await catalogPage.goto();
    await catalogPage.sortSelect.selectOption({ label: 'Price (high to low)' });
    await expect(catalogPage.names).toHaveText(['Areca Palm', 'Boston Fern', 'Aloe Vera']);
    await expect(catalogPage.prices).toHaveText(['40.00', '25.00', '12.50']);
  });
});

import { Locator, Page } from '@playwright/test';
import { BasePage } from '../BasePage';

/** Parts shared by every Client App page: header links, title and alert (SRS 7.1). */
export abstract class ClientBasePage extends BasePage {
  readonly title: Locator;
  readonly alert: Locator;
  readonly username: Locator;
  readonly loginLink: Locator;
  readonly registerLink: Locator;
  readonly purchasesLink: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.getByTestId('page-title');
    this.alert = page.getByTestId('page-alert').locator('.alert-text');
    this.username = page.getByTestId('header-username');
    this.loginLink = page.getByTestId('header-login');
    this.registerLink = page.getByTestId('header-register');
    this.purchasesLink = page.getByTestId('header-my-purchases');
    this.logoutButton = page.getByTestId('header-logout');
  }
}

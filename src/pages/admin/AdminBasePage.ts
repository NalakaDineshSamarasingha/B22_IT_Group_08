import { Locator, Page } from '@playwright/test';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { BasePage } from '../BasePage';

/** Parts shared by every logged-in Admin page: top bar, menu, title, alert and confirm dialog. */
export abstract class AdminBasePage extends BasePage {
  readonly title: Locator;
  readonly alert: Locator;
  readonly appName: Locator;
  readonly username: Locator;
  readonly logoutButton: Locator;
  readonly activeMenu: Locator;
  readonly confirmDialog: ConfirmDialog;

  constructor(page: Page) {
    super(page);
    this.title = page.getByTestId('page-title');
    this.alert = page.getByTestId('page-alert').locator('.alert-text');
    this.appName = page.locator('.navbar-brand');
    this.username = page.getByTestId('nav-username');
    this.logoutButton = page.getByTestId('nav-logout');
    this.activeMenu = page.locator('#admin-menu a.active');
    this.confirmDialog = new ConfirmDialog(page);
  }

  async openMenu(name: 'Dashboard' | 'Categories' | 'Plants' | 'Sales' | 'Users'): Promise<void> {
    await this.page.locator('#admin-menu').getByRole('link', { name }).click();
  }
}

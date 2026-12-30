import { Locator, Page } from '@playwright/test';
import { AdminBasePage } from './AdminBasePage';

/** /admin/users (SRS 6.6) */
export class UserListPage extends AdminBasePage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly statusFilter: Locator;
  readonly headers: Locator;
  readonly rows: Locator;
  readonly usernames: Locator;
  readonly registeredDates: Locator;
  readonly statuses: Locator;
  readonly emptyMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.getByTestId('user-search');
    this.searchButton = page.getByTestId('user-search-button');
    this.statusFilter = page.getByTestId('user-status-filter');
    this.headers = page.getByTestId('users-table').locator('thead th');
    this.rows = page.locator('#users-body tr[data-id]');
    this.usernames = this.rows.locator('.user-username');
    this.registeredDates = this.rows.locator('.user-registered');
    this.statuses = this.rows.locator('.user-status');
    this.emptyMessage = page.getByTestId('users-empty');
  }

  async goto(): Promise<void> {
    await this.open('/admin/users');
  }

  row(username: string): Locator {
    return this.rows.filter({ has: this.page.locator('.user-username').getByText(username, { exact: true }) });
  }

  statusOf(username: string): Locator {
    return this.row(username).locator('.user-status .badge');
  }

  /** The Activate or Deactivate button of a row. */
  actionOf(username: string): Locator {
    return this.row(username).getByRole('button');
  }

  async search(text: string): Promise<void> {
    await this.searchInput.fill(text);
    await this.searchButton.click();
  }
}

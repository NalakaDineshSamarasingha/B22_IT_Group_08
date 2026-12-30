import { Locator, Page } from '@playwright/test';
import { AdminBasePage } from './AdminBasePage';

/** /admin/plants (SRS 6.4.1) */
export class PlantListPage extends AdminBasePage {
  readonly addButton: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly categoryFilter: Locator;
  readonly headers: Locator;
  readonly rows: Locator;
  readonly names: Locator;
  readonly prices: Locator;
  readonly lowBadges: Locator;
  readonly emptyMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.addButton = page.getByTestId('add-plant');
    this.searchInput = page.getByTestId('plant-search');
    this.searchButton = page.getByTestId('plant-search-button');
    this.categoryFilter = page.getByTestId('plant-category-filter');
    this.headers = page.getByTestId('plants-table').locator('thead th');
    this.rows = page.locator('#plants-body tr[data-id]');
    this.names = this.rows.locator('.plant-name');
    this.prices = this.rows.locator('.plant-price');
    this.lowBadges = this.rows.locator('.badge-low');
    this.emptyMessage = page.getByTestId('plants-empty');
  }

  async goto(): Promise<void> {
    await this.open('/admin/plants');
  }

  row(name: string): Locator {
    return this.rows.filter({ has: this.page.locator('.plant-name').getByText(name, { exact: true }) });
  }

  priceOf(name: string): Locator {
    return this.row(name).locator('.plant-price');
  }

  quantityOf(name: string): Locator {
    return this.row(name).locator('.quantity-value');
  }

  lowBadgeOf(name: string): Locator {
    return this.row(name).locator('.badge-low');
  }

  async search(text: string): Promise<void> {
    await this.searchInput.fill(text);
    await this.searchButton.click();
  }

  async sortBy(column: 'Name' | 'Price' | 'Quantity'): Promise<void> {
    await this.headers.getByRole('button', { name: column }).click();
  }

  async clickDelete(name: string): Promise<void> {
    await this.row(name).getByRole('button', { name: 'Delete' }).click();
  }
}

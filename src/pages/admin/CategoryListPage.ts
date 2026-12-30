import { Locator, Page } from '@playwright/test';
import { AdminBasePage } from './AdminBasePage';

/** /admin/categories (SRS 6.3.1) */
export class CategoryListPage extends AdminBasePage {
  readonly addButton: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly resetButton: Locator;
  readonly parentFilter: Locator;
  readonly headers: Locator;
  readonly rows: Locator;
  readonly names: Locator;
  readonly summary: Locator;

  constructor(page: Page) {
    super(page);
    this.addButton = page.getByTestId('add-category');
    this.searchInput = page.getByTestId('category-search');
    this.searchButton = page.getByTestId('category-search-button');
    this.resetButton = page.getByTestId('category-reset-button');
    this.parentFilter = page.getByTestId('category-parent-filter');
    this.headers = page.getByTestId('categories-table').locator('thead th');
    this.rows = page.locator('#categories-body tr[data-id]');
    this.names = this.rows.locator('.category-name');
    this.summary = page.getByTestId('list-summary');
  }

  async goto(): Promise<void> {
    await this.open('/admin/categories');
  }

  row(name: string): Locator {
    return this.rows.filter({ has: this.page.locator('.category-name').getByText(name, { exact: true }) });
  }

  parentOf(name: string): Locator {
    return this.row(name).locator('.category-parent');
  }

  async search(text: string): Promise<void> {
    await this.searchInput.fill(text);
    await this.searchButton.click();
  }

  async filterByParent(name: string): Promise<void> {
    await this.parentFilter.selectOption({ label: name });
  }

  async sortBy(column: 'ID' | 'Name' | 'Parent'): Promise<void> {
    await this.headers.getByRole('button', { name: column }).click();
  }

  async goToPage(number: number): Promise<void> {
    await this.page.getByRole('button', { name: `Page ${number}`, exact: true }).click();
  }

  async clickDelete(name: string): Promise<void> {
    await this.row(name).getByRole('button', { name: 'Delete' }).click();
  }
}

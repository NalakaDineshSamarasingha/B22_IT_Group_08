import { Locator, Page } from '@playwright/test';
import { AdminBasePage } from './AdminBasePage';

/** /admin/sales (SRS 6.5.1) */
export class SaleListPage extends AdminBasePage {
  readonly sellButton: Locator;
  readonly searchButton: Locator;
  readonly customerTypeFilter: Locator;
  readonly soldFromInput: Locator;
  readonly soldToInput: Locator;
  readonly soldToError: Locator;
  readonly headers: Locator;
  readonly rows: Locator;
  readonly plants: Locator;
  readonly customers: Locator;
  readonly totals: Locator;
  readonly dates: Locator;
  readonly emptyMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.sellButton = page.getByTestId('sell-plant');
    this.searchButton = page.getByTestId('sale-search-button');
    this.customerTypeFilter = page.getByTestId('sale-customer-type');
    this.soldFromInput = page.getByTestId('sale-sold-from');
    this.soldToInput = page.getByTestId('sale-sold-to');
    this.soldToError = page.getByTestId('sale-sold-to-error');
    this.headers = page.getByTestId('sales-table').locator('thead th');
    this.rows = page.locator('#sales-body tr[data-id]');
    this.plants = this.rows.locator('.sale-plant');
    this.customers = this.rows.locator('.sale-customer');
    this.totals = this.rows.locator('.sale-total');
    this.dates = this.rows.locator('.sale-date');
    this.emptyMessage = page.getByTestId('sales-empty');
  }

  async goto(): Promise<void> {
    await this.open('/admin/sales');
  }

  async clickDelete(plant: string, customer: string): Promise<void> {
    await this.page.getByRole('button', { name: `Delete sale of ${plant} to ${customer}`, exact: true }).click();
  }
}

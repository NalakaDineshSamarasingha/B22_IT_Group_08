import { Locator, Page } from '@playwright/test';
import { ClientBasePage } from './ClientBasePage';

/** /client/purchases (SRS 7.6) */
export class PurchasesPage extends ClientBasePage {
  readonly headers: Locator;
  readonly rows: Locator;
  readonly plants: Locator;
  readonly dates: Locator;
  readonly emptyMessage: Locator;
  readonly browsePlantsButton: Locator;

  constructor(page: Page) {
    super(page);
    this.headers = page.getByTestId('purchases-table').locator('thead th');
    this.rows = page.locator('#purchases-body tr[data-id]');
    this.plants = this.rows.locator('.purchase-plant');
    this.dates = this.rows.locator('.purchase-date');
    this.emptyMessage = page.getByTestId('purchases-empty');
    this.browsePlantsButton = page.getByTestId('browse-plants');
  }

  async goto(): Promise<void> {
    await this.open('/client/purchases');
  }

  row(id: number): Locator {
    return this.page.locator(`#purchases-body tr[data-id="${id}"]`);
  }
}

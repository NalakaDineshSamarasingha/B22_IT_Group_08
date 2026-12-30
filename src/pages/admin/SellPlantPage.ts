import { Locator, Page } from '@playwright/test';
import { AdminBasePage } from './AdminBasePage';

/** /admin/sales/new (SRS 6.5.2) */
export class SellPlantPage extends AdminBasePage {
  readonly plantSelect: Locator;
  readonly quantityInput: Locator;
  readonly quantityError: Locator;
  readonly summary: Locator;
  readonly sellButton: Locator;

  constructor(page: Page) {
    super(page);
    this.plantSelect = page.getByTestId('sell-plant-select');
    this.quantityInput = page.getByTestId('sell-quantity');
    this.quantityError = page.getByTestId('sell-quantity-error');
    this.summary = page.getByTestId('sale-summary');
    this.sellButton = page.getByTestId('sell-submit');
  }

  async goto(): Promise<void> {
    await this.open('/admin/sales/new');
  }

  async fill(plant: string, quantity: string): Promise<void> {
    await this.plantSelect.selectOption({ label: plant });
    await this.quantityInput.fill(quantity);
  }

  async sell(plant: string, quantity: string): Promise<void> {
    await this.fill(plant, quantity);
    await this.sellButton.click();
  }
}

import { Locator, Page } from '@playwright/test';
import { ClientBasePage } from './ClientBasePage';

/** /client/plants/{id}/buy (SRS 7.5) */
export class BuyPlantPage extends ClientBasePage {
  readonly card: Locator;
  readonly plantName: Locator;
  readonly unitPrice: Locator;
  readonly availableStock: Locator;
  readonly quantityInput: Locator;
  readonly quantityError: Locator;
  readonly totalPrice: Locator;
  readonly outOfStockMessage: Locator;
  readonly confirmButton: Locator;

  constructor(page: Page) {
    super(page);
    this.card = page.getByTestId('buy-card');
    this.plantName = page.getByTestId('buy-plant-name');
    this.unitPrice = page.getByTestId('buy-unit-price');
    this.availableStock = page.getByTestId('buy-available-stock');
    this.quantityInput = page.getByTestId('buy-quantity');
    this.quantityError = page.getByTestId('buy-quantity-error');
    this.totalPrice = page.getByTestId('buy-total-price');
    this.outOfStockMessage = page.getByTestId('out-of-stock-message');
    this.confirmButton = page.getByTestId('confirm-purchase');
  }

  async goto(plantId: number): Promise<void> {
    await this.open(`/client/plants/${plantId}/buy`);
  }

  async buy(quantity: string): Promise<void> {
    await this.quantityInput.fill(quantity);
    await this.confirmButton.click();
  }
}

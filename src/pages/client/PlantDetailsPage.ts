import { Locator, Page } from '@playwright/test';
import { ClientBasePage } from './ClientBasePage';

/** /client/plants/{id} (SRS 7.4) */
export class PlantDetailsPage extends ClientBasePage {
  readonly plantName: Locator;
  readonly price: Locator;

  constructor(page: Page) {
    super(page);
    this.plantName = page.getByTestId('plant-name');
    this.price = page.getByTestId('plant-price');
  }
}

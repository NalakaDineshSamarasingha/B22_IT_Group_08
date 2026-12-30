import { Locator, Page } from '@playwright/test';
import { AdminBasePage } from './AdminBasePage';

export interface PlantFormValues {
  name?: string;
  category?: string;
  price?: string;
  quantity?: string;
}

/** /admin/plants/add and /admin/plants/edit/{id} (SRS 6.4.2) */
export class PlantFormPage extends AdminBasePage {
  readonly nameInput: Locator;
  readonly categorySelect: Locator;
  readonly priceInput: Locator;
  readonly quantityInput: Locator;
  readonly nameError: Locator;
  readonly categoryError: Locator;
  readonly priceError: Locator;
  readonly quantityError: Locator;
  readonly saveButton: Locator;

  constructor(page: Page) {
    super(page);
    this.nameInput = page.getByTestId('plant-name');
    this.categorySelect = page.getByTestId('plant-category');
    this.priceInput = page.getByTestId('plant-price');
    this.quantityInput = page.getByTestId('plant-quantity');
    this.nameError = page.getByTestId('plant-name-error');
    this.categoryError = page.getByTestId('plant-category-error');
    this.priceError = page.getByTestId('plant-price-error');
    this.quantityError = page.getByTestId('plant-quantity-error');
    this.saveButton = page.getByTestId('plant-save');
  }

  async gotoAdd(): Promise<void> {
    await this.open('/admin/plants/add');
  }

  async gotoEdit(id: number): Promise<void> {
    await this.open(`/admin/plants/edit/${id}`);
  }

  /** Fills the given fields and clicks Save. */
  async save({ name, category, price, quantity }: PlantFormValues = {}): Promise<void> {
    if (name !== undefined) await this.nameInput.fill(name);
    if (category !== undefined) await this.categorySelect.selectOption({ label: category });
    if (price !== undefined) await this.priceInput.fill(price);
    if (quantity !== undefined) await this.quantityInput.fill(quantity);
    await this.saveButton.click();
  }
}

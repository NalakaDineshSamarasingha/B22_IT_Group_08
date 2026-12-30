import { Locator, Page } from '@playwright/test';
import { AdminBasePage } from './AdminBasePage';

/** /admin/categories/add and /admin/categories/edit/{id} (SRS 6.3.2) */
export class CategoryFormPage extends AdminBasePage {
  readonly form: Locator;
  readonly nameInput: Locator;
  readonly nameError: Locator;
  readonly parentSelect: Locator;
  readonly parentOptions: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;
  readonly notFoundMessage: Locator;
  readonly backButton: Locator;

  constructor(page: Page) {
    super(page);
    this.form = page.getByTestId('category-form');
    this.nameInput = page.getByTestId('category-name');
    this.nameError = page.getByTestId('category-name-error');
    this.parentSelect = page.getByTestId('category-parent');
    this.parentOptions = this.parentSelect.locator('option');
    this.saveButton = page.getByTestId('category-save');
    this.cancelButton = page.getByTestId('category-cancel');
    this.notFoundMessage = page.getByTestId('category-not-found');
    this.backButton = page.getByTestId('back-to-categories');
  }

  async gotoAdd(): Promise<void> {
    await this.open('/admin/categories/add');
  }

  async gotoEdit(id: number): Promise<void> {
    await this.open(`/admin/categories/edit/${id}`);
  }

  /** Fills the form and clicks Save. */
  async save(name: string, parent?: string): Promise<void> {
    await this.nameInput.fill(name);
    if (parent) await this.parentSelect.selectOption({ label: parent });
    await this.saveButton.click();
  }
}

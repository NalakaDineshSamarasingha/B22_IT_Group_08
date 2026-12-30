import { Locator, Page } from '@playwright/test';

/** The confirmation dialog shared by all delete and deactivate actions. */
export class ConfirmDialog {
  readonly root: Locator;
  readonly title: Locator;
  readonly message: Locator;
  readonly confirmButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    this.root = page.getByTestId('confirm-dialog');
    this.title = this.root.locator('.modal-title');
    this.message = page.getByTestId('confirm-message');
    this.confirmButton = page.getByTestId('confirm-ok');
    this.cancelButton = page.getByTestId('confirm-cancel');
  }

  async confirm(): Promise<void> {
    await this.confirmButton.click();
    await this.root.waitFor({ state: 'hidden' });
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
    await this.root.waitFor({ state: 'hidden' });
  }
}

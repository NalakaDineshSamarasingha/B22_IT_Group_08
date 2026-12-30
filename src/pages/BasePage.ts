import { Page } from '@playwright/test';

/** Parent of every page object. */
export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  protected async open(path: string): Promise<void> {
    await this.page.goto(path);
  }
}

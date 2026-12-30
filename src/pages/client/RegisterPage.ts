import { Locator, Page } from '@playwright/test';
import { Account } from '../../data/accounts';
import { BasePage } from '../BasePage';

/** /client/register (SRS 7.2) */
export class RegisterPage extends BasePage {
  readonly fullNameInput: Locator;
  readonly emailInput: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly registerButton: Locator;
  readonly fullNameError: Locator;
  readonly emailError: Locator;
  readonly usernameError: Locator;
  readonly passwordError: Locator;
  readonly confirmPasswordError: Locator;

  constructor(page: Page) {
    super(page);
    this.fullNameInput = page.getByTestId('register-full-name');
    this.emailInput = page.getByTestId('register-email');
    this.usernameInput = page.getByTestId('register-username');
    this.passwordInput = page.getByTestId('register-password');
    this.confirmPasswordInput = page.getByTestId('register-confirm-password');
    this.registerButton = page.getByTestId('register-submit');
    this.fullNameError = page.getByTestId('register-full-name-error');
    this.emailError = page.getByTestId('register-email-error');
    this.usernameError = page.getByTestId('register-username-error');
    this.passwordError = page.getByTestId('register-password-error');
    this.confirmPasswordError = page.getByTestId('register-confirm-password-error');
  }

  async goto(): Promise<void> {
    await this.open('/client/register');
  }

  async register(account: Account): Promise<void> {
    await this.fullNameInput.fill(account.fullName);
    await this.emailInput.fill(account.email);
    await this.usernameInput.fill(account.username);
    await this.passwordInput.fill(account.password);
    await this.confirmPasswordInput.fill(account.password);
    await this.registerButton.click();
  }
}

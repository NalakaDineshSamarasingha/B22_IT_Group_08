import { Locator, Page } from '@playwright/test';
import { AdminBasePage } from './AdminBasePage';

/** /admin/dashboard (SRS 6.2) */
export class DashboardPage extends AdminBasePage {
  readonly cards: Locator;
  readonly mainCategories: Locator;
  readonly subCategories: Locator;
  readonly totalPlants: Locator;
  readonly lowStock: Locator;
  readonly totalSales: Locator;
  readonly totalRevenue: Locator;
  readonly totalUsers: Locator;
  readonly activeUsers: Locator;
  readonly inactiveUsers: Locator;

  constructor(page: Page) {
    super(page);
    this.cards = page.locator('#dashboard-cards section');
    this.mainCategories = page.getByTestId('dashboard-main-categories');
    this.subCategories = page.getByTestId('dashboard-sub-categories');
    this.totalPlants = page.getByTestId('dashboard-total-plants');
    this.lowStock = page.getByTestId('dashboard-low-stock');
    this.totalSales = page.getByTestId('dashboard-total-sales');
    this.totalRevenue = page.getByTestId('dashboard-total-revenue');
    this.totalUsers = page.getByTestId('dashboard-total-users');
    this.activeUsers = page.getByTestId('dashboard-active-users');
    this.inactiveUsers = page.getByTestId('dashboard-inactive-users');
  }

  async goto(): Promise<void> {
    await this.open('/admin/dashboard');
  }

  link(name: string): Locator {
    return this.cards.getByRole('link', { name });
  }
}

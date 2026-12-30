import { Locator, Page } from '@playwright/test';
import { ClientBasePage } from './ClientBasePage';

/** /client/plants (SRS 7.3) */
export class CatalogPage extends ClientBasePage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly categoryFilter: Locator;
  readonly sortSelect: Locator;
  readonly cards: Locator;
  readonly names: Locator;
  readonly prices: Locator;
  readonly summary: Locator;
  readonly emptyMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.getByTestId('catalog-search');
    this.searchButton = page.getByTestId('catalog-search-button');
    this.categoryFilter = page.getByTestId('catalog-category-filter');
    this.sortSelect = page.getByTestId('catalog-sort');
    this.cards = page.locator('.plant-card');
    this.names = this.cards.locator('.plant-name');
    this.prices = this.cards.locator('.plant-price');
    this.summary = page.getByTestId('list-summary');
    this.emptyMessage = page.getByTestId('catalog-empty');
  }

  async goto(): Promise<void> {
    await this.open('/client/plants');
  }

  card(name: string): Locator {
    return this.cards.filter({ has: this.page.getByRole('link', { name, exact: true }) });
  }

  badge(name: string): Locator {
    return this.card(name).locator('.stock-badge');
  }

  buyButton(name: string): Locator {
    return this.card(name).getByRole('button', { name: 'Buy' });
  }

  async openPlant(name: string): Promise<void> {
    await this.card(name).getByRole('link', { name, exact: true }).click();
  }

  async search(text: string): Promise<void> {
    await this.searchInput.fill(text);
    await this.searchButton.click();
  }

  async goToPage(number: number): Promise<void> {
    await this.page.getByRole('button', { name: `Page ${number}`, exact: true }).click();
  }
}

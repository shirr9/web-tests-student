import { AdListPage } from './adListPage.js';

export class FavoritesPage extends AdListPage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Избранное', exact: true });
    this.emptyMessage = page.getByText('В избранном пока пусто', { exact: true });
    this.searchInput = page.locator('[data-marker="favorites-search"]');
  }

  async open() {
    await super.open('/favorites');
  }

  async reload() {
    await this.page.reload();
  }

  async search(text) {
    await this.searchInput.fill(text);
  }
}

import { AdListPage } from './adListPage.js';

export class MainPage extends AdListPage {
  constructor(page) {
    super(page);
    this.loginButton = page.locator('[data-marker="login-button-desktop"]');
    this.userMenu = page.locator('[data-marker="user-menu-button"]');
    this.profileLink = page.locator('[data-marker="profile-link"]');
    this.searchInput = page.locator('[data-marker="search-input"]');
  }

  async openLogin() {
    await this.loginButton.click();
  }

  async openProfile() {
    await this.userMenu.click();
    await this.profileLink.click();
  }

  async search(title) {
    await Promise.all([
      this.page.waitForResponse(response => {
        const url = new URL(response.url());
        return url.pathname === '/api/v1/advertisements' && url.searchParams.get('search') === title;
      }),
      this.searchInput.fill(title),
    ]);
  }

  result(title) {
    return this.cards.getByRole('heading', { name: title, exact: true });
  }

  async openResult(title) {
    await this.result(title).click();
  }

  async addToFavorites(ad) {
    await this.search(ad.title);
    await this.toggleFavorite(ad.id);
  }
}

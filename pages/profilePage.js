import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.email = page.getByText(/^Email:\s*\S+@/);
    this.myAdsLink = page.locator('[data-marker="my-ads-link"]');
    this.myAds = page.locator('[data-marker="my-ads-grid"]');
  }

  async openMyAds() {
    await this.myAdsLink.click();
  }

  adTitle(title) {
    return this.myAds.getByRole('heading', { name: title, exact: true });
  }
}

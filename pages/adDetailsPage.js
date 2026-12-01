import { BasePage } from './basePage.js';

export class AdDetailsPage extends BasePage {
  constructor(page) {
    super(page);
    this.details = page.locator('[data-marker="ad-detail-page"]');
    this.title = this.details.locator('[data-marker="ad-title"]');
    this.description = this.details.locator('[data-marker="ad-description"]');
    this.price = this.details.locator('[data-marker="ad-price"]');
    this.quantity = this.details.locator('[data-marker="ad-quantity"]');
  }

  photo(title) {
    return this.details.getByRole('img', { name: `${title} - фото 1`, exact: true });
  }
}

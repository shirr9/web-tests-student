import { BasePage } from './basePage.js';

export class RegistrationPage extends BasePage {
  async register({ firstName, email, password }) {
    await this.page.locator('[data-marker="first-name-input"]').fill(firstName);
    await this.page.locator('[data-marker="email-input"]').fill(email);
    await this.page.locator('[data-marker="password-input"]').fill(password);
    await this.page.locator('[data-marker="confirm-password-input"]').fill(password);
    await this.page.locator('[data-marker="submit-button"]').click();
  }
}

import { randomUUID } from 'node:crypto';
import { test, expect } from '../../fixtures/auth.fixture.js';
import { loadCredentials } from '../../configs/environment.js';
import { MainPage } from '../../pages/mainPage.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { RegistrationPage } from '../../pages/registrationPage.js';
import { ProfilePage } from '../../pages/profilePage.js';

test('пустая форма показывает ошибки email и пароля', async ({ page }) => {
  const main = new MainPage(page);
  const popup = new LoginPopupPage(page);
  await main.open();
  await main.openLogin();

  await popup.submit();

  await expect(popup.emailError).toHaveText('Email обязателен');
  await expect(popup.passwordError).toHaveText('Пароль обязателен');
});

test('вход через API показывает email в профиле', async ({ authedPage }) => {
  const main = new MainPage(authedPage);
  const profile = new ProfilePage(authedPage);
  const { email } = loadCredentials();
  await main.open();

  await main.openProfile();

  await expect(profile.email).toBeVisible();
  await expect(profile.email).toHaveText(`Email: ${email.toLowerCase()}`);
});

test('регистрация через форму показывает введённый email в профиле', async ({ page }) => {
  const main = new MainPage(page);
  const popup = new LoginPopupPage(page);
  const registration = new RegistrationPage(page);
  const profile = new ProfilePage(page);
  const user = {
    firstName: 'Иван',
    email: `practice-${randomUUID()}@example.com`,
    password: `Qa1!${randomUUID()}`,
  };
  await main.open();
  await main.openLogin();
  await popup.openRegistration();

  await registration.register(user);
  await main.openProfile();

  await expect(profile.email).toBeVisible();
  await expect(profile.email).toHaveText(`Email: ${user.email}`);
});

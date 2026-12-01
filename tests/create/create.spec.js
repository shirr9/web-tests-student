import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { newAdvertisement, photoPath } from '../../helpers/advertisements.js';
import { expectUploadedPhoto } from '../../helpers/photo.js';
import { CreateAdPage } from '../../pages/createAdPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { ProfilePage } from '../../pages/profilePage.js';
import { AdDetailsPage } from '../../pages/adDetailsPage.js';
import { LoginPage } from '../../pages/loginPage.js';

test('C1 опубликованное объявление видно в профиле, поиске и карточке', async ({ authedPage, ads }) => {
  const form = new CreateAdPage(authedPage);
  const catalog = new MainPage(authedPage);
  const profile = new ProfilePage(authedPage);
  const details = new AdDetailsPage(authedPage);
  const ad = newAdvertisement();
  await form.open();

  await form.fill(ad, photoPath);
  await form.submit();

  await expect(form.form, 'После публикации форма должна закрыться').toBeHidden();
  expect(ads.createRequests, 'Ожидался один POST создания объявления').toHaveLength(1);
  await catalog.openProfile();
  await expect(authedPage).toHaveURL(/\/my\/profile$/);
  await profile.openMyAds();
  await expect(profile.adTitle(ad.title)).toBeVisible();

  await catalog.open();
  await catalog.search(ad.title);
  await expect(catalog.result(ad.title)).toBeVisible();
  await catalog.openResult(ad.title);

  await expect(details.title).toHaveText(ad.title);
  await expect(details.description).toHaveText(ad.description);
  await expect(details.price).toHaveText(`${ad.price.toLocaleString('ru-RU')} ₽`);
  await expect(details.quantity).toHaveText(`В наличии ${ad.quantity} шт.`);
  // В карточке стенд отдаёт загруженный PNG в формате WebP с потерями.
  await expectUploadedPhoto(details.photo(ad.title), photoPath, { maxChannelDifference: 8 });
});

test('C2 пустая форма остаётся открытой и показывает три ошибки', async ({ validationForm: form }) => {
  await form.open();

  await form.submit();

  await expect(form.form).toBeVisible();
  for (const [field, message] of [
    ['title', 'Введите название объявления'],
    ['description', 'Добавьте описание'],
    ['photo', 'Загрузите хотя бы одну фотографию'],
  ]) {
    await expect(form.error(field)).toHaveText(message);
    await expect(form.error(field)).toBeVisible();
  }
});

test('C3 гость попадает со страницы создания на страницу входа', async ({ page, baseURL }) => {
  const form = new CreateAdPage(page);
  const login = new LoginPage(page);
  const expectedURL = new URL('/auth/login', baseURL);

  await form.open();

  await expect(page, 'Гость должен попасть на /auth/login этого стенда')
    .toHaveURL(url => url.origin === expectedURL.origin && url.pathname === expectedURL.pathname);
  await expect(login.heading).toBeVisible();
});

for (const scenario of [
  { name: 'C4 цена выше максимума', field: 'price', value: 1_000_001, error: 'Цена не должна превышать 1 000 000 ₽' },
  { name: 'C5 количество выше максимума', field: 'quantity', value: 101, error: 'Количество не должно превышать 100' },
]) {
  test(scenario.name, async ({ validationForm: form }) => {
    const ad = { ...newAdvertisement(), [scenario.field]: scenario.value };
    await form.open();
    await form.fill(ad, photoPath);

    await form.submit();

    await expect(form.error(scenario.field)).toHaveText(scenario.error);
    await expect(form.error(scenario.field)).toBeVisible();
    await expect(form.form).toBeVisible();
    await expect(form.title).toHaveValue(ad.title);
    await expect(form.description).toHaveValue(ad.description);
    await expect(form.price).toHaveValue(String(ad.price));
    await expect(form.quantity).toBeVisible();
    await expect(form.quantity).toHaveValue(String(ad.quantity));
    await expectUploadedPhoto(form.photoPreview, photoPath);
  });
}

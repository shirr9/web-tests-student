import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { MainPage } from '../../pages/mainPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

test('F1 у гостя при первом открытии избранное пусто', async ({ page }) => {
  const favorites = new FavoritesPage(page);

  await favorites.open();

  await expect(favorites.heading).toBeVisible();
  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);
});

test('F2 сердечко в каталоге добавляет в избранное карточку с тем же ID и названием', async ({ page, ads }) => {
  const ad = await ads.create();
  const catalog = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await catalog.open();
  await catalog.search(ad.title);
  await expect(catalog.heart(ad.id)).toHaveAttribute('aria-pressed', 'false');

  await catalog.toggleFavorite(ad.id);

  await expect(catalog.heart(ad.id)).toHaveAttribute('aria-pressed', 'true');
  await favorites.open();
  await expect(favorites.card(ad.id)).toBeVisible();
  await expect(favorites.cardTitle(ad.id)).toHaveText(ad.title);
});

test('F3 карточка и выбранное сердечко сохраняются после обновления', async ({ page, ads }) => {
  const ad = await ads.create();
  const catalog = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await catalog.open();
  await catalog.addToFavorites(ad);
  await favorites.open();
  await expect(favorites.card(ad.id)).toBeVisible();
  await expect(favorites.cardTitle(ad.id)).toHaveText(ad.title);

  await favorites.reload();

  await expect(favorites.card(ad.id)).toBeVisible();
  await expect(favorites.cardTitle(ad.id)).toHaveText(ad.title);
  await expect(favorites.heart(ad.id)).toHaveAttribute('aria-pressed', 'true');
});

test('F4 удаление из избранного снимает сердечко и в каталоге', async ({ page, ads }) => {
  const ad = await ads.create();
  const catalog = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await catalog.open();
  await catalog.addToFavorites(ad);
  await favorites.open();
  await expect(favorites.cards).toHaveCount(1);
  await expect(favorites.heart(ad.id)).toHaveAttribute('aria-pressed', 'true');

  await favorites.toggleFavorite(ad.id);

  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);
  await catalog.open();
  await catalog.search(ad.title);
  await expect(catalog.heart(ad.id)).toHaveAttribute('aria-pressed', 'false');
});

test('F5 очистка поиска без совпадений возвращает обе избранные карточки', async ({ page, ads }) => {
  const first = await ads.create();
  const second = await ads.create();
  const catalog = new MainPage(page);
  const favorites = new FavoritesPage(page);
  await catalog.open();
  await catalog.addToFavorites(first);
  await catalog.addToFavorites(second);
  await favorites.open();
  await expect(favorites.cards).toHaveCount(2);

  await favorites.search('велосипед');

  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);

  await favorites.search('');

  await expect(favorites.cards).toHaveCount(2);
  for (const ad of [first, second]) {
    await expect(favorites.card(ad.id)).toBeVisible();
    await expect(favorites.cardTitle(ad.id)).toHaveText(ad.title);
    await expect(favorites.heart(ad.id)).toHaveAttribute('aria-pressed', 'true');
  }
});

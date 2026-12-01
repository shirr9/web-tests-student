import { test as base, expect } from './auth.fixture.js';
import { advertisementPath, createAdvertisement, deleteOwnedAdvertisement } from '../helpers/advertisements.js';
import { CreateAdPage } from '../pages/createAdPage.js';

export const test = base.extend({
  ads: async ({ context, request, seller }, use) => {
    const ids = new Set();
    const createRequests = [];
    const pending = [];
    const errors = [];

    function remember(ad) {
      if (!ad.id) throw new Error('В ответе создания объявления отсутствует ID');
      ids.add(ad.id);
      return ad;
    }

    async function rememberUIAdvertisement(post) {
      const response = await post.response();
      if (response?.ok()) remember(await response.json());
    }

    function onRequest(post) {
      if (post.method() === 'POST' && new URL(post.url()).pathname === advertisementPath) {
        createRequests.push(post.url());
        pending.push(rememberUIAdvertisement(post).catch(error => errors.push(error)));
      }
    }

    context.on('request', onRequest);
    try {
      await use({
        createRequests,
        create: async () => remember(await createAdvertisement(request, seller)),
      });
    } finally {
      context.off('request', onRequest);
      await Promise.all(pending);
      for (const id of ids) {
        try {
          await deleteOwnedAdvertisement(request, seller, id);
        } catch (error) {
          errors.push(error);
        }
      }
      if (errors.length) throw new AggregateError(errors, errors.map(e => e.message).join('\n'));
    }
  },
  validationForm: async ({ authedPage, ads, baseURL }, use, testInfo) => {
    await authedPage.clock.install();
    try {
      await use(new CreateAdPage(authedPage));
    } finally {
      await authedPage.clock.runFor(testInfo.timeout);
      // Контрольный запрос получает ответ от Playwright после сетевых событий формы.
      const markerURL = new URL('/__playwright_validation_done__', baseURL).href;
      await authedPage.route(markerURL, route => route.fulfill({ status: 204 }), { times: 1 });
      await authedPage.evaluate(async url => { await fetch(url, { method: 'HEAD' }); }, markerURL);
      expect(ads.createRequests, 'Форма с ошибкой не должна отправлять POST создания').toEqual([]);
    }
  },
});

export { expect };

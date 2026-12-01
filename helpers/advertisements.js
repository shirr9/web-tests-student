import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const advertisementPath = '/api/v1/advertisement';
export const photoPath = fileURLToPath(new URL('../assets/test-photo.png', import.meta.url));

export function newAdvertisement() {
  return {
    title: `Лампа ${randomUUID()}`,
    description: 'Настольная лампа с тёплым светом.',
    price: 1234,
    quantity: 2,
  };
}

export async function createAdvertisement(request, seller) {
  const response = await request.post(advertisementPath, {
    headers: { Authorization: `Bearer ${seller.token}` },
    multipart: {
      ...newAdvertisement(),
      photos: { name: 'test-photo.png', mimeType: 'image/png', buffer: await readFile(photoPath) },
    },
  });
  if (response.status() !== 201) {
    throw new Error(`Создание объявления: ожидался HTTP 201, получен ${response.status()}`);
  }
  return response.json();
}

export async function deleteOwnedAdvertisement(request, seller, id) {
  const params = { id };
  const current = await request.get(advertisementPath, { params });
  if (current.status() === 404) return;
  if (!current.ok()) {
    throw new Error(`Проверка владельца ${id}: ожидался HTTP 200, получен ${current.status()}`);
  }
  const ad = await current.json();
  if (!seller.user.id || ad.id !== id || ad.user_id !== seller.user.id) {
    throw new Error(`Удаление отменено: ID или владелец объявления ${id} не совпал`);
  }
  const deleted = await request.delete(advertisementPath, {
    headers: { Authorization: `Bearer ${seller.token}` },
    params,
  });
  if (deleted.status() !== 204) {
    throw new Error(`Удаление ${id}: ожидался HTTP 204, получен ${deleted.status()}`);
  }
}

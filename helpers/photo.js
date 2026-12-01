import { expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';

export async function expectUploadedPhoto(photo, file, { maxChannelDifference = 0 } = {}) {
  await expect(photo, 'Загруженное фото должно быть видно').toBeVisible();
  const referenceSrc = 'data:image/png;base64,' + await readFile(file, 'base64');
  const difference = await photo.evaluate(async (displayed, src) => {
    const reference = new Image();
    reference.src = src;
    await Promise.all([displayed.decode(), reference.decode()]);

    const canvas = document.createElement('canvas');
    canvas.width = reference.naturalWidth;
    canvas.height = reference.naturalHeight;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    function pixels(image) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    }

    const original = pixels(reference);
    return pixels(displayed).reduce((max, value, i) => Math.max(max, Math.abs(value - original[i])), 0);
  }, referenceSrc);

  expect(difference, `Максимальная разница с ${basename(file)} по цветовому каналу (0–255)`)
    .toBeLessThanOrEqual(maxChannelDifference);
}

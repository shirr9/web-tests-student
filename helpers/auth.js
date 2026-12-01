import { baseURL } from '../configs/environment.js';

export async function login(request, credentials) {
  const response = await request.post('/api/v1/auth/login', { data: credentials });
  if (!response.ok()) {
    throw new Error('Ошибка входа: ' + response.status());
  }
  return response.json();
}

export async function applyAuthToLocalStorage(page, { token, user }) {
  await page.context().setStorageState({
    cookies: [],
    origins: [{
      origin: new URL(baseURL).origin,
      localStorage: [
        { name: 'auth_token', value: token },
        { name: 'auth_user', value: JSON.stringify(user) },
        { name: 'auth-storage', value: JSON.stringify({ state: { token, user }, version: 0 }) },
      ],
    }],
  });
}

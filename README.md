# UI-тесты Testboard

Учебные тесты на JavaScript и Playwright для [Testboard](https://testboard.avito.com/).

## Практика по архитектуре UI-тестов

В [tests/practice/login.spec.js](tests/practice/login.spec.js) три независимых сценария.

1. Гость отправляет пустую форму входа и видит ошибки «Email обязателен» и «Пароль обязателен».
2. Пользователь входит через API, открывает профиль через меню и видит email своего учебного аккаунта.
3. Гость регистрируется через форму с новым email и видит тот же адрес в своём профиле.

В `pages/` лежат пять Page Object. `BasePage` открывает страницу, `MainPage` открывает форму входа и профиль, `LoginPopupPage` работает с формой входа, `RegistrationPage` заполняет и отправляет форму регистрации, а `ProfilePage` находит email. Ожидаемые результаты указаны в самих тестах.

`helpers/auth.js` получает сессию через API и записывает её в localStorage. Фикстура `authedPage` из `fixtures/auth.fixture.js` готовит авторизованную страницу для теста профиля. `configs/environment.js` читает адрес стенда и данные аккаунта.

## Подготовка

Понадобятся Node.js 22.15 или новее и учебный аккаунт Testboard. В корне проекта выполните команды.

```bash
npm ci
npx playwright install chromium
cp -n .env.example .env
```

Для теста входа через API укажите в `.env` email учебного аккаунта в `E2E_USER_EMAIL` и пароль в `E2E_USER_PASSWORD`. Файл `.env` исключён из Git. Тест регистрации создаёт свой аккаунт при каждом запуске.

## Запуск

Каждый сценарий отдельно

```bash
npm test -- tests/practice -g 'пустая форма'
npm test -- tests/practice -g 'вход через API'
npm test -- tests/practice -g 'регистрация через форму'
```

Весь набор один раз и три раза подряд

```bash
npm test -- tests/practice
npm test -- tests/practice --repeat-each=3
```

Открыть HTML-отчёт последнего запуска

```bash
npm run report
```

При падении теста Playwright сохраняет снимок экрана и trace в `test-results/`.

Материалы курса — [первая практика](docs/01-first-test.md) и [лабораторная работа](docs/03-laboratory.md).

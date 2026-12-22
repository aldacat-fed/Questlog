import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';
import type { Game } from '../src/types';

// ---------------------------------------------------------------
// Mockat API
// Testerna pratar inte med det riktiga Questlog-API:et. Då blir de
// stabila (samma data varje gång) och skräpar inte ner min riktiga backlog.
// ---------------------------------------------------------------

const START_GAMES: Game[] = [
  { id: '1', title: 'Hades', platform: 'PC', status: 'playing', rating: 4, coverUrl: '', notes: '' },
  { id: '2', title: 'Stardew Valley', platform: 'Switch', status: 'completed', rating: 5, coverUrl: '', notes: '' },
  { id: '3', title: 'Elden Ring', platform: 'PlayStation 5', status: 'want', rating: null, coverUrl: '', notes: '' },
];

const API = /questlog-api\.vercel\.app\/api\/[^/]+\/games/;

async function mockApi(page: Page) {
  const games = START_GAMES.map((game) => ({ ...game }));
  const postedGames: unknown[] = [];

  await page.route(API, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const id = url.pathname.match(/\/games\/([^/]+)$/)?.[1];

    // GET /games eller /games?status=...
    if (request.method() === 'GET' && !id) {
      const status = url.searchParams.get('status');
      return route.fulfill({ json: status ? games.filter((g) => g.status === status) : games });
    }

    // GET /games/:id
    if (request.method() === 'GET' && id) {
      const game = games.find((g) => g.id === id);
      return game ? route.fulfill({ json: game }) : route.fulfill({ status: 404, json: {} });
    }

    // POST /games
    if (request.method() === 'POST') {
      const body = request.postDataJSON();
      postedGames.push(body);
      const created: Game = { id: String(games.length + 1), rating: null, coverUrl: '', notes: '', ...body };
      games.push(created);
      return route.fulfill({ status: 201, json: created });
    }

    return route.fulfill({ status: 405, json: {} });
  });

  return { postedGames };
}

// Hittar kortet (li) för ett visst spel i listan
const card = (page: Page, title: string) => page.getByRole('listitem').filter({ hasText: title });

// ---------------------------------------------------------------
// Flöde 1: Spellistan och filtrering
// ---------------------------------------------------------------
test.describe('Spellistan och filter', () => {
  test.beforeEach(async ({ page }) => {
    await mockApi(page);
    await page.goto('/');
  });

  test('visar alla spel från API:et', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1, name: 'Your backlog' })).toBeVisible();
    await expect(page.getByText('Games: 3')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Hades' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Stardew Valley' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Elden Ring' })).toBeVisible();
  });

  test('filtret "Playing" visar bara spel jag spelar', async ({ page }) => {
    await page.getByRole('button', { name: 'Playing', exact: true }).click();

    await expect(page.getByRole('button', { name: 'Playing', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('heading', { name: 'Hades' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Stardew Valley' })).toBeHidden();
    await expect(page.getByText('Games: 1')).toBeVisible();
  });

  test('valt filter finns kvar efter omladdning', async ({ page }) => {
    await page.getByRole('button', { name: 'Completed', exact: true }).click();
    await page.reload();

    await expect(page.getByRole('button', { name: 'Completed', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('heading', { name: 'Stardew Valley' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Hades' })).toBeHidden();
  });

  test('betyget på ett spelkort visas bara, det går inte att klicka på', async ({ page }) => {
    const hades = card(page, 'Hades');

    // I listan ska betyget vara en bild (read-only), inte fem knappar
    await expect(hades.getByRole('img', { name: 'Rating: 4 of 5' })).toBeVisible();
    await expect(hades.getByRole('button')).toHaveCount(0);
  });

  test('NEGATIVT: visar felmeddelande när servern inte svarar', async ({ page }) => {
    // Ersätter mocken: alla anrop till API:et misslyckas
    await page.unroute(API);
    await page.route(API, (route) => route.abort());
    await page.reload();

    await expect(page.getByRole('alert')).toContainText('Could not reach the server.');
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });
});

// ---------------------------------------------------------------
// Flöde 2: Lägga till ett spel (formulär)
// ---------------------------------------------------------------
test.describe('Lägga till spel', () => {
  test('användaren kan lägga till ett nytt spel', async ({ page }) => {
    const { postedGames } = await mockApi(page);
    await page.goto('/');

    await page.getByRole('link', { name: 'Add game' }).click();
    await page.getByLabel('Title *').fill('Celeste');
    await page.getByLabel('Platform *').fill('Switch');
    await page.getByLabel('Status').selectOption('playing');
    await page.getByRole('button', { name: 'Save game' }).click();

    // Hamnar på det nya spelets sida
    await expect(page).toHaveURL(/\/games\/4$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Celeste' })).toBeVisible();
    expect(postedGames).toEqual([{ title: 'Celeste', platform: 'Switch', status: 'playing' }]);
  });

  test('NEGATIVT: formuläret skickas inte utan plattform', async ({ page }) => {
    const { postedGames } = await mockApi(page);
    await page.goto('/games/new');

    await page.getByLabel('Title *').fill('Celeste');
    await page.getByRole('button', { name: 'Save game' }).click();

    await expect(page.getByRole('alert')).toHaveText('Title and platform are required.');
    await expect(page).toHaveURL(/\/games\/new$/);
    expect(postedGames).toHaveLength(0);
  });
});

// ---------------------------------------------------------------
// Flöde 3: Byta språk
// ---------------------------------------------------------------
test.describe('Språkväxlare', () => {
  test('byter till svenska och kommer ihåg valet', async ({ page }) => {
    await mockApi(page);
    await page.goto('/');

    await page.getByRole('button', { name: 'SV', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Din backlog');
    await expect(page.getByRole('link', { name: 'Lägg till spel' })).toBeVisible();

    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Din backlog');
  });
});

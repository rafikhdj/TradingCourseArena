const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { chromium, devices } = require('playwright');

const url = new URL(process.env.ARENA_URL || 'http://127.0.0.1:8081');
const output = process.env.ARENA_SCREENSHOTS || '/tmp/arena-screenshots';
const date = new Date('2026-12-10T09:30:00Z');
const user = {
  id: '54e41614-65b4-40b6-bfcb-0245d7794694', email: 'test@example.invalid',
  aud: 'authenticated', role: 'authenticated', app_metadata: {},
  user_metadata: { display_name: 'Workout Test' }, email_confirmed_at: date.toISOString()
};

async function main() {
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] });
  const context = await browser.newContext({ ...devices['iPhone 13'], defaultBrowserType: 'chromium', timezoneId: 'Europe/Paris' });
  await context.route('**/*', async route => {
    const target = new URL(route.request().url());
    const method = route.request().method();
    if (target.origin === url.origin) return route.continue();
    if (target.hostname !== 'workout-fixture.invalid') return route.abort();
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, POST, PATCH, OPTIONS', 'access-control-allow-headers': '*' };
    if (method === 'OPTIONS') return route.fulfill({ status: 204, headers });
    let json;
    if (target.pathname === '/auth/v1/token') {
      json = { access_token: 'fixture-token', refresh_token: 'fixture-refresh', token_type: 'bearer', expires_in: 3600, user };
    } else if (target.pathname === '/auth/v1/user') {
      json = user;
    } else if (target.pathname === '/rest/v1/users') {
      json = { id: user.id, display_name: 'Workout Test', email: user.email };
    } else if (target.pathname === '/rest/v1/questions') {
      if (!target.searchParams.get('topic')) return route.fulfill({ status: 200, headers, json: [] });
      const topic = target.searchParams.get('topic')?.replace(/^eq\./, '') || 'probability';
      json = Array.from({ length: 10 }, (_, i) => ({
        id: 'fixture-' + topic + '-' + i, topic, difficulty: 1, type: 'mcq',
        statement: 'What is the probability of heads in one fair coin toss?',
        choices: [{ id: 'a', label: '1/2' }, { id: 'b', label: '1' }], answer: 'a',
        explanation: 'A fair coin has two equally likely outcomes.', created_at: date.toISOString()
      }));
    } else if (target.pathname === '/rest/v1/mental_math_sessions' && method === 'POST') {
      json = [{ ...route.request().postDataJSON(), id: 'fixture-math-session', created_at: date.toISOString() }];
    } else if (target.pathname.startsWith('/rest/v1/')) {
      json = [];
    } else {
      return route.fulfill({ status: 404, headers, json: { message: 'Fixture route not implemented' } });
    }
    return route.fulfill({ status: 200, headers, json });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  await page.clock.install({ time: date });
  const shot = async name => {
    if (name !== "failure") await page.clock.runFor(4500);
    await page.screenshot({path: output + '/' + name + '.png', animations: 'disabled'});
  };
  const visible = (text) => page.getByText(text, { exact: true }).filter({ visible: true }).last();
  const click = async text => visible(text).click();
  const login = async () => {
    await page.goto(url.href, { timeout: 120000 });
    await click('Sign In');
    await page.getByPlaceholder('Enter your email').fill(user.email);
    await page.getByPlaceholder('Enter your password').fill('fixture-password');
    await click('Sign In');
    await click('Training');
  };
  try {
    await login();
    await shot('01-training');
    await page.getByText(/Daily Workouts/i).filter({ visible: true }).last().click();
    await shot('02-workouts');
    if (process.env.ARENA_BASELINE === '1') return;
    await require('./workout-journey.cjs')({page, shot, click, visible});
    assert.deepEqual(errors, [], 'Unexpected browser errors');
  } catch (error) {
    await shot('failure');
    console.error(await page.locator('body').innerText());
    throw error;
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });

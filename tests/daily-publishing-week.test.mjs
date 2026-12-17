// Browser checks of the Sara’s week walkthrough (media/pitches/daily-publishing). The repo has no dependencies on purpose,
// so these run only where Playwright is installed (skipped otherwise).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';

const root = join(dirname(new URL(import.meta.url).pathname), '..');
const page = pathToFileURL(join(root, 'media/pitches/daily-publishing/index.html')).href;
let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  chromium = undefined;
}

async function open(run) {
  const browser = await chromium.launch();
  try {
    const tab = await browser.newPage({ viewport: { width: 1200, height: 900 } });
    await tab.goto(page);
    await run(tab);
  } finally {
    await browser.close();
  }
}
const focused = (tab) => tab.evaluate(() => document.activeElement?.dataset?.do ?? document.activeElement?.tagName);

test('after the membership ends, Tuesday is a neutral earned mark and never the quiz cover', { skip: !chromium }, async () => {
  await open(async (tab) => {
    await tab.selectOption('#jump', '9');
    await tab.click('[data-do="tab-yours"]');
    const week = tab.locator('.week');
    assert.equal(await week.locator('[data-do="day-1"] .cover').count(), 0, 'Tuesday shows no cover');
    assert.equal(await week.locator('[data-do="day-1"] .earned[role="img"]').count(), 1, 'Tuesday shows the earned mark');
    assert.equal(await week.locator('[data-do="day-0"] .cover').count(), 1, 'Monday keeps its accessible version');
    await tab.click('[data-do="day-1"]');
    assert.match(await tab.locator('dialog').innerText(), /No accessible work/);
    assert.equal(await tab.locator('dialog .cover').count(), 0);
  });
});

test('before it ends, Tuesday still shows its cover', { skip: !chromium }, async () => {
  await open(async (tab) => {
    await tab.selectOption('#jump', '4');
    assert.equal(await tab.locator('.week [data-do="day-1"] .cover').count(), 1);
    assert.equal(await tab.locator('.week .earned').count(), 0);
  });
});

test('keyboard focus stays on the control that was used when the screen is rebuilt', { skip: !chromium }, async () => {
  await open(async (tab) => {
    for (const control of ['tab-library', 'tab-discover', 'tab-yours', 'lang', 'motion']) {
      await tab.focus(`[data-do="${control}"]`);
      await tab.keyboard.press('Enter');
      assert.equal(await focused(tab), control, control + ' keeps focus');
    }
  });
});

test('making a private copy leaves focus on the draft, not on the page', { skip: !chromium }, async () => {
  await open(async (tab) => {
    await tab.click('[data-do="tab-discover"]');
    await tab.focus('[data-do="play-3"]');
    await tab.keyboard.press('Enter');
    await tab.focus('[data-do="copydraft-3"]');
    await tab.keyboard.press('Enter');
    assert.equal(await focused(tab), 'play-3');
  });
});

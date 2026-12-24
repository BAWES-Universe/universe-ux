// Browser checks of the Sara’s week walkthrough (media/pitches/daily-publishing). The repo has no dependencies on purpose,
// so these run only where Playwright is installed (skipped otherwise).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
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

test('after the membership ends, Tuesday is a neutral mark and never the quiz cover', { skip: !chromium }, async () => {
  await open(async (tab) => {
    await tab.selectOption('#jump', '9');
    await tab.click('[data-do="tab-yours"]');
    const week = tab.locator('.week');
    assert.equal(await week.locator('[data-do="day-1"] .cover').count(), 0, 'Tuesday shows no cover');
    assert.equal(await week.locator('[data-do="day-1"] .marked[role="img"]').count(), 1, 'Tuesday shows the neutral mark');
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
    assert.equal(await tab.locator('.week .marked').count(), 0);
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
  // Project 0 (on Discover in scene 6) is also the large picture on Yours, which must not take the focus
  for (const [scene, n] of [['6', 0], ['0', 3]]) {
    await open(async (tab) => {
      await tab.selectOption('#jump', scene);
      await tab.click('[data-do="tab-discover"]');
      await tab.focus(`[data-do="play-${n}"]`);
      await tab.keyboard.press('Enter');
      await tab.focus(`[data-do="copydraft-${n}"]`);
      await tab.keyboard.press('Enter');
      assert.equal(await focused(tab), 'draft-' + n);
    });
  }
});

test('a private copy made after the membership ended still appears in Yours, beside the restricted week', { skip: !chromium }, async () => {
  await open(async (tab) => {
    await tab.selectOption('#jump', '9');
    await tab.click('[data-do="tab-discover"]');
    await tab.click('[data-do="play-3"]');
    await tab.click('[data-do="copydraft-3"]');
    assert.equal(await tab.locator('.summary [data-do="draft-3"]').count(), 1, 'the draft is listed');
    assert.equal(await tab.locator('.week').count(), 1, 'the week is still there');
    assert.equal(await tab.locator('.week [data-do="day-1"] .cover').count(), 0);
    assert.equal(await focused(tab), 'draft-3');
  });
});

test('the team copy shows Monday\u2019s artwork until it is improved', { skip: !chromium }, async () => {
  await open(async (tab) => {
    const sky = (from) => tab.locator(from + ' .cover stop').first().getAttribute('stop-color');
    const team = '.week [data-do="teamday-1"]';
    await tab.selectOption('#jump', '3');
    if (!(await tab.locator(team).count())) await tab.click('[data-do="tab-library"]');
    const before = await sky(team);
    await tab.click(team);
    assert.equal(await sky('dialog'), before, 'the dialog matches the tile');
    await tab.keyboard.press('Escape');
    await tab.selectOption('#jump', '4');
    if (!(await tab.locator(team).count())) await tab.click('[data-do="tab-library"]');
    assert.notEqual(await sky(team), before, 'the artwork changes once it is improved');
  });
});

test('no scene shows quests, points or streaks, in either language', { skip: !chromium }, async () => {
  await open(async (tab) => {
    const banned = /\bquests?\b|\bpoints?\b|streak|\bearned\b|extra credit|freeze|مهمة|مهمت|نقاط|سلسلة|إنجاز/i;
    const check = async (where) => {
      const shown = await tab.evaluate(() =>
        [document.body.innerText, ...[...document.querySelectorAll('[aria-label]')].map((e) => e.ariaLabel), ...[...document.querySelectorAll('option')].map((e) => e.textContent)].join('\n')
      );
      assert.doesNotMatch(shown, banned, where);
    };
    for (const lang of ['en', 'ar']) {
      for (let scene = 0; scene <= 10; scene++) {
        await tab.selectOption('#jump', String(scene));
        for (const name of ['yours', 'library', 'discover']) {
          await tab.click(`[data-do="tab-${name}"]`);
          await check(`${lang} scene ${scene} ${name}`);
          for (const action of ['status', 'retry', 'recap', 'day-0', 'day-1', 'brick', 'pin']) {
            const control = tab.locator(`#scroll [data-do="${action}"]`).first();
            if (!(await control.count())) continue;
            await control.click();
            await check(`${lang} scene ${scene} ${name} ${action}`);
            await tab.keyboard.press('Escape');
          }
        }
      }
      await tab.click('[data-do="lang"]');
    }
  });
});

test('a private copy keeps the version it was copied from, in any scene', { skip: !chromium }, async () => {
  await open(async (tab) => {
    await tab.selectOption('#jump', '6');
    await tab.click('[data-do="tab-discover"]');
    await tab.click('#scroll [data-do="play-0"]');
    const copied = await tab.locator('dialog .cover stop').first().getAttribute('stop-color');
    await tab.click('[data-do="copydraft-0"]');
    await tab.selectOption('#jump', '3');
    await tab.click('[data-do="draft-0"]');
    assert.equal(await tab.locator('dialog .cover stop').first().getAttribute('stop-color'), copied, 'same artwork');
    assert.equal(await tab.locator('dialog [data-do="round"]').count(), 1, 'the second question is still there');
  });
});

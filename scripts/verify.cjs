/* Headless verification: console/network errors + screenshots at desktop & mobile sizes. */
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const BASE = process.env.BASE_URL || 'http://localhost:4173/';
const OUT = process.env.OUT_DIR || '/tmp/render/shots';
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await chromium.launch({
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--enable-webgl',
    ],
  });
  const report = { console: [], pageErrors: [], failedRequests: [], checks: {} };

  async function run(name, viewport, isMobile) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, isMobile, hasTouch: isMobile });
    const page = await ctx.newPage();
    page.on('console', (m) => report.console.push({ vp: name, type: m.type(), text: m.text().slice(0, 300) }));
    page.on('pageerror', (e) => report.pageErrors.push({ vp: name, msg: e.message }));
    page.on('requestfailed', (r) => report.failedRequests.push({ vp: name, url: r.url(), err: r.failure()?.errorText }));
    page.on('response', (r) => {
      if (r.status() >= 400) report.failedRequests.push({ vp: name, url: r.url(), status: r.status() });
    });

    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.waitForTimeout(3500);
    await page.screenshot({ path: path.join(OUT, `${name}-01-hero.png`) });

    report.checks[`${name}_webgl`] = await page.evaluate(() => {
      const cs = [...document.querySelectorAll('canvas')];
      return { canvases: cs.length, sizes: cs.map((c) => [c.width, c.height]) };
    });
    report.checks[`${name}_title`] = await page.title();
    report.checks[`${name}_overflowX`] = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);

    if (!isMobile) {
      // Interactions: mood widget
      await page.getByRole('button', { name: /Exam Sprint/ }).click();
      await page.waitForTimeout(900);
      await page.screenshot({ path: path.join(OUT, `${name}-02-mood.png`) });

      // Agent click → drawer
      const canvas = page.locator('.agent-canvas canvas');
      const box = await canvas.boundingBox();
      await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.45);
      await page.waitForTimeout(900);
      const drawerVisible = await page.locator('text=Recruiter quick prompts').isVisible().catch(() => false);
      report.checks[`${name}_drawerOpenedByAgentClick`] = drawerVisible;
      await page.screenshot({ path: path.join(OUT, `${name}-03-drawer.png`) });

      await page.getByRole('button', { name: "Tell me about Neeraj's OpenCV projects" }).click();
      await page.waitForTimeout(4500);
      await page.screenshot({ path: path.join(OUT, `${name}-04-drawer-answer.png`) });
      const answerText = await page.locator('aside').innerText();
      report.checks[`${name}_answerHasFaceProject`] = /Real-Time Face & Shape Detection/.test(answerText);

      // type a custom question
      await page.getByPlaceholder('Ask about projects').fill('why hire him for an AI/ML internship?');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(4500);
      report.checks[`${name}_answerHasPitch`] = /recruiter-ready pitch/i.test(await page.locator('aside').innerText());
      await page.keyboard.press('Escape');
      await page.waitForTimeout(600);

      // Sections
      for (const [id, file] of [
        ['skills', '05-skills'],
        ['projects', '06-projects'],
        ['journey', '07-journey'],
        ['contact', '08-contact'],
      ]) {
        await page.evaluate((sel) => document.getElementById(sel).scrollIntoView({ behavior: 'instant', block: 'start' }), id);
        await page.waitForTimeout(1400);
        await page.screenshot({ path: path.join(OUT, `${name}-${file}.png`) });
      }
      await page.evaluate(() => window.scrollBy({ top: 1500, behavior: 'instant' }));
      await page.waitForTimeout(1200);
      await page.screenshot({ path: path.join(OUT, `${name}-06b-projects-more.png`) });

      // Filter chips
      await page.evaluate(() => document.getElementById('skills').scrollIntoView({ behavior: 'instant' }));
      await page.waitForTimeout(500);
      await page.getByRole('button', { name: 'Frameworks & Libraries', exact: true }).first().click();
      await page.waitForTimeout(1200);
      report.checks[`${name}_filterCards`] = await page.locator('#skills h3').allInnerTexts();

      // Architecture modal
      await page.evaluate(() => document.getElementById('projects').scrollIntoView({ behavior: 'instant' }));
      await page.waitForTimeout(600);
      await page.getByRole('button', { name: 'Architecture' }).first().click();
      await page.waitForTimeout(1500);
      await page.screenshot({ path: path.join(OUT, `${name}-09-architecture.png`) });
      report.checks[`${name}_archModal`] = await page.getByRole('dialog').count();
      await page.keyboard.press('Escape');
      await page.waitForTimeout(600);

      // Animatic modal
      await page.getByRole('button', { name: /3D Animatic/ }).click();
      await page.waitForTimeout(1500);
      await page.screenshot({ path: path.join(OUT, `${name}-10-animatic.png`) });
      report.checks[`${name}_animaticModal`] = await page.getByRole('dialog').count();
      await page.keyboard.press('Escape');
      await page.waitForTimeout(600);

      // Live app link
      report.checks[`${name}_liveAppHrefs`] = await page.getByRole('link', { name: /Launch Live App/ }).evaluateAll((els) => els.map((a) => a.getAttribute('href')));
      report.checks[`${name}_projectCards`] = await page.locator('#projects h3').allInnerTexts();
      report.checks[`${name}_quantnexaLink`] = await page.getByRole('link', { name: 'QuantNexa AI' }).getAttribute('href');
      report.checks[`${name}_resumeHref`] = await page.getByRole('link', { name: 'Download Resume' }).first().getAttribute('href');
      // copy button
      await page.evaluate(() => document.getElementById('contact').scrollIntoView({ behavior: 'instant' }));
      await page.waitForTimeout(600);
      await page.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
      await page.getByRole('button', { name: 'Copy' }).first().click();
      await page.waitForTimeout(300);
      report.checks[`${name}_copyShowsCopied`] = await page.getByRole('button', { name: 'Copied' }).count();
      // scrolled state (compact agent)
      await page.screenshot({ path: path.join(OUT, `${name}-11-contact-scrolled.png`) });
    } else {
      for (const [id, file] of [
        ['skills', '05-skills'],
        ['projects', '06-projects'],
        ['journey', '07-journey'],
        ['contact', '08-contact'],
      ]) {
        await page.evaluate((sel) => document.getElementById(sel).scrollIntoView({ behavior: 'instant', block: 'start' }), id);
        await page.waitForTimeout(1400);
        await page.screenshot({ path: path.join(OUT, `${name}-${file}.png`) });
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(500);
      await page.getByRole('button', { name: 'Open menu' }).click();
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(OUT, `${name}-12-menu.png`) });
    }

    await ctx.close();
  }

  await run('desktop', { width: 1440, height: 900 }, false);
  await run('mobile', { width: 390, height: 844 }, true);

  await browser.close();
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
  const errs = report.console.filter((c) => c.type === 'error' || c.type === 'warning');
  console.log('PAGE ERRORS:', report.pageErrors.length, JSON.stringify(report.pageErrors));
  console.log('FAILED REQUESTS:', report.failedRequests.length, JSON.stringify(report.failedRequests));
  console.log('CONSOLE warn/error:', errs.length);
  errs.forEach((e) => console.log(' -', e.vp, e.type, e.text));
  console.log('CHECKS:', JSON.stringify(report.checks, null, 1));
})().catch((e) => {
  console.error('TEST CRASHED', e);
  process.exit(1);
});

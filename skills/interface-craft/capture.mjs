#!/usr/bin/env node
// Capture pages with puppeteer-real-browser. Requires puppeteer-real-browser.
// Waits for Cloudflare challenges to clear before capturing.
// Prints one JSON object.
//
//   node capture.mjs <url> <out-dir> [width] [height] [--image] [--full]
//       A screenshot, the measures from measure.js, and signs the page is blocked.
//       --image  shoot only the largest picture on the page.
//       --full   the whole page, not just the first screen (capped at 6000px).
//
//   node capture.mjs --sheet <out.png> <image> [image...]
//       Tile local screenshots into one labelled contact sheet.
//
// Set CHROME_PATH to use a specific browser (passed via customConfig.chromePath).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

// An ESM import only searches node_modules above this file, and the skill folder has none,
// so also look in the current project and in the global npm root.
const loadConnect = async () => {
  try { return (await import('puppeteer-real-browser')).connect; } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; }
  const paths = [process.cwd()];
  try { paths.push(execSync('npm root -g', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()); } catch { /* npm not on PATH */ }
  try {
    const mod = await import(pathToFileURL(createRequire(import.meta.url).resolve('puppeteer-real-browser', { paths })).href);
    return mod.connect || mod.default.connect;
  } catch {
    console.log(JSON.stringify({ error: 'puppeteer-real-browser is not installed: run npm install -g puppeteer-real-browser' }));
    process.exit(1);
  }
};
const connect = await loadConnect();

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
const pos = args.filter((a) => !a.startsWith('--'));
const sheetMode = flags.has('--sheet');
const usage = 'usage: node capture.mjs <url> <out-dir> [width] [height] [--image] [--full]\n       node capture.mjs --sheet <out.png> <image> [image...]';
if (sheetMode ? pos.length < 2 : !pos[0]) { console.error(usage); process.exit(2); }

const width = sheetMode ? 1800 : +(pos[2] || 1440);
const height = sheetMode ? 1000 : +(pos[3] || 900);

const done = (result, code = 0) => {
  console.log(JSON.stringify(result));
  process.exit(code);
};

// 90 s gives a Cloudflare challenge time to resolve plus the real page time to render
const timer = setTimeout(() => done({ error: 'timed out after 90 s' }, 1), 90000);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Matches common Cloudflare challenge page titles / body text / script markers
const CHALLENGE_RE = /just a moment|attention required|verify you are human|checking your browser|cf-challenge|challenge-platform/i;

const isChallenge = async (page) => {
  try {
    return await page.evaluate((reSource) => {
      const re = new RegExp(reSource, 'i');
      const title = document.title || '';
      const body = document.body ? document.body.innerText.slice(0, 2000) : '';
      const hasCfScript = !!document.querySelector('script[src*="challenge-platform"], iframe[src*="challenges.cloudflare.com"]');
      return re.test(title) || re.test(body) || hasCfScript;
    }, CHALLENGE_RE.source);
  } catch {
    return false;
  }
};

let browser;
try {
  const conn = await connect({
    headless: false,
    turnstile: true,
    args: [`--window-size=${width},${height}`],
    customConfig: {
      ...(process.env.CHROME_PATH && { chromePath: process.env.CHROME_PATH }),
    },
    connectOption: {
      defaultViewport: { width, height },
    },
  });
  browser = conn.browser;
  const page = conn.page;

  const open = async (url, { challengeTimeout = 30000 } = {}) => {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await sleep(1500);

    const startedAsChallenge = await isChallenge(page);
    if (startedAsChallenge) {
      const deadline = Date.now() + challengeTimeout;
      while (Date.now() < deadline) {
        await sleep(1000);
        if (!(await isChallenge(page))) break;
      }
      // After the challenge clears, give the real page content time to load
      await sleep(2500);
    }

    // Remove cookie/consent banners
    await page.evaluate(() => {
      document.querySelectorAll('body *').forEach((el) => {
        const p = getComputedStyle(el).position;
        if ((p === 'fixed' || p === 'sticky') && /cookie|consent/i.test(el.innerText || '')) el.remove();
      });
    });
  };

  const shoot = async (file, clip) => {
    const opts = { path: file };
    if (clip) opts.clip = clip;
    await page.screenshot(opts);
    return file;
  };

  if (sheetMode) {
    const [out, ...images] = pos;
    const esc = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
    const tiles = images.map((p) => `<figure><img src="${pathToFileURL(resolve(p))}"><figcaption>${esc(basename(p))}</figcaption></figure>`).join('');
    const html = `<!doctype html><style>
      body{margin:0;padding:16px;background:#e9e9e9;font:14px system-ui;display:grid;grid-template-columns:repeat(${images.length > 4 ? 3 : 2},1fr);gap:16px}
      figure{margin:0;background:#fff;padding:8px}img{display:block;width:100%;height:auto;max-height:640px;object-fit:cover;object-position:top}
      figcaption{padding-top:6px;color:#444}</style>${tiles}`;
    const sheetPath = join(dirname(resolve(out)), '_sheet.html');
    writeFileSync(sheetPath, html);
    await open(pathToFileURL(sheetPath).href);
    const h = Math.min(await page.evaluate(() => document.documentElement.scrollHeight), 6000);
    await page.setViewport({ width, height: h });
    await sleep(300);
    mkdirSync(dirname(resolve(out)), { recursive: true });
    clearTimeout(timer);
    const screenshot = await shoot(resolve(out));
    await browser.close();
    done({ sheet: screenshot, tiles: images.length, height: h });
  } else {
    const url = pos[0], outDir = pos[1] || '.';
    await open(url);

    const pageData = await page.evaluate(() => ({
      title: document.title,
      finalUrl: location.href,
      textLength: document.body ? document.body.innerText.length : 0,
      images: document.images.length,
      passwordField: !!document.querySelector('input[type=password]'),
    }));

    const here = dirname(fileURLToPath(import.meta.url));
    const measure = readFileSync(join(here, 'measure.js'), 'utf8').replace(/^\s*\/\/.*$/gm, '').trim();
    const measures = await page.evaluate(new Function(`return (${measure})()`));

    const blockedWords = /just a moment|access denied|attention required|forbidden|sign in|log in|verify you are human|captcha/i;
    const blocked = pageData.passwordField || blockedWords.test(pageData.title || '');

    let clip = null, shotOf = 'first screen';
    if (flags.has('--image')) {
      const box = await page.evaluate(() => {
        const els = [...document.querySelectorAll('img, picture, canvas, video')]
          .map((el) => [el, el.getBoundingClientRect()]).filter(([, r]) => r.width * r.height > 40000);
        if (!els.length) return null;
        const [el] = els.sort((a, b) => b[1].width * b[1].height - a[1].width * a[1].height)[0];
        el.scrollIntoView({ block: 'center' });
        const r = el.getBoundingClientRect();
        return { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: Math.min(r.height, 4000) };
      });
      if (box) { await sleep(800); clip = box; shotOf = 'largest picture'; }
      else shotOf = 'first screen (no picture found)';
    } else if (flags.has('--full')) {
      const h = Math.min(await page.evaluate(() => document.documentElement.scrollHeight), 6000);
      clip = { x: 0, y: 0, width, height: h }; shotOf = 'full page';
    }

    mkdirSync(outDir, { recursive: true });
    const name = new URL(url).hostname.replace(/^www\./, '') + '-' + Date.now() + '.png';
    const screenshot = await shoot(join(outDir, name), clip);
    clearTimeout(timer);
    await browser.close();
    done({ url, status: null, blocked: !!blocked, ...pageData, screenshot, shotOf, measures });
  }
} catch (e) {
  clearTimeout(timer);
  if (browser) { try { await browser.close(); } catch { /* ignore */ } }
  done({ error: e.message }, 1);
}
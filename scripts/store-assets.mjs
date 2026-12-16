// Renders the Chrome Web Store listing images into store/: five 1280×800 screenshots framed from
// .github/assets/screenshots, a 440×280 small promo tile and a 1400×560 marquee.
// Run: node scripts/store-assets.mjs
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const root = new URL('../', import.meta.url);
const out = fileURLToPath(new URL('store/', root));
mkdirSync(out, { recursive: true });

const png = (name) => `data:image/png;base64,${readFileSync(new URL(`.github/assets/screenshots/${name}`, root)).toString('base64')}`;
const icon = `data:image/png;base64,${readFileSync(new URL('public/icon/128.png', root)).toString('base64')}`;

const FONT = `-apple-system, "Segoe UI", system-ui, Roboto, "Helvetica Neue", Arial, sans-serif`;
const base = `
  *{box-sizing:border-box;margin:0}
  body{font-family:${FONT};color:#1d1b16;-webkit-font-smoothing:antialiased}
  .brand{display:flex;align-items:center;gap:12px;font-weight:700;font-size:22px;letter-spacing:-.01em}
  .brand img{width:40px;height:40px}
  h1{text-wrap:balance;font-size:46px;line-height:1.08;letter-spacing:-.025em;font-weight:750}
  p{font-size:21px;line-height:1.45;color:#57534a}
  .hl{background:linear-gradient(transparent 58%,#ffd31a 58%,#ffd31a 92%,transparent 92%)}
`;

const SHOTS = [
  {
    file: '1-suggestions.png',
    title: 'Every suggestion <span class="hl">explains itself</span>',
    body: 'Spelling, grammar, clarity and tone, underlined as you type. Each card names the change and shows it in your sentence. One click to accept.',
    img: 'suggestion-card.png',
  },
  {
    file: '2-rewrite.png',
    title: 'Rewrite <span class="hl">anything you highlight</span>',
    body: 'Improve, shorten, change the tone or keep it in your own voice. Then follow up in plain words: "make it punchier".',
    img: 'selection-bar.png',
  },
  {
    file: '3-word-limit.png',
    title: 'Fit <span class="hl">any word limit</span>',
    body: 'Pick a target and EngLint suggests specific cuts, each with its word savings. Cuts that would change a fact are flagged, never pre-selected.',
    img: 'word-limit.png',
  },
  {
    file: '4-side-panel.png',
    title: 'Issues, chat and <span class="hl">essay review</span>',
    body: 'A side panel with every issue grouped by type, a chat about your draft, reader reactions, rubric grading and a citation finder.',
    img: 'side-panel-dark.png',
  },
  {
    file: '5-your-key.png',
    title: 'Your key. <span class="hl">Your provider.</span>',
    body: 'Claude, OpenAI, Gemini, OpenRouter, Groq, Ollama or any compatible endpoint. A monthly spending limit, local spell checks, no telemetry.',
    img: 'settings-dark.png',
  },
];

const shotHtml = (s) => `<!doctype html><html><head><style>${base}
  body{width:1280px;height:800px;overflow:hidden;background:#fffdf7;display:grid;grid-template-columns:440px 1fr;}
  .copy{padding:72px 0 64px 72px;display:flex;flex-direction:column;gap:28px}
  .copy .brand{margin-bottom:auto}
  .copy p{max-width:350px}
  .stage{margin:48px 48px 48px 40px;border-radius:28px;background:linear-gradient(150deg,#f3efe4,#e9e4d6);
         display:flex;align-items:center;justify-content:center;padding:36px;overflow:hidden}
  .stage img{max-width:100%;max-height:100%;object-fit:contain;border-radius:14px;
             box-shadow:0 1px 2px rgba(0,0,0,.08),0 18px 50px rgba(40,32,10,.18)}
</style></head><body>
  <div class="copy"><div class="brand"><img src="${icon}">EngLint</div><h1>${s.title}</h1><p>${s.body}</p></div>
  <div class="stage"><img src="${png(s.img)}"></div>
</body></html>`;

const tileHtml = (w, h, big) => `<!doctype html><html><head><style>${base}
  body{width:${w}px;height:${h}px;overflow:hidden;background:#fffdf7;display:flex;align-items:center;
       padding:0 ${big ? 110 : 36}px;gap:${big ? 56 : 24}px;position:relative}
  body::after{content:"";position:absolute;inset:auto 0 0 0;height:${big ? 14 : 8}px;background:#ffd31a}
  img{width:${big ? 220 : 116}px;height:${big ? 220 : 116}px;flex:none}
  .name{font-size:${big ? 84 : 44}px;font-weight:780;letter-spacing:-.03em;line-height:1}
  .tag{text-wrap:balance;margin-top:${big ? 18 : 10}px;font-size:${big ? 32 : 18}px;line-height:1.3;color:#57534a;max-width:${big ? 820 : 230}px}
</style></head><body>
  <img src="${icon}"><div><div class="name">EngLint</div>
  <div class="tag">${big ? 'Grammar, clarity and style checks as you type, on your own AI key.' : 'Writing help on your own AI key'}</div></div>
</body></html>`;

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'chrome' }); // the installed Chrome
async function render(html, w, h, file) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.screenshot({ path: `${out}${file}`, clip: { x: 0, y: 0, width: w, height: h } });
  await page.close();
  console.log('rendered', `store/${file}`);
}
for (const s of SHOTS) await render(shotHtml(s), 1280, 800, s.file);
await render(tileHtml(440, 280, false), 440, 280, 'promo-small-440x280.png');
await render(tileHtml(1400, 560, true), 1400, 560, 'promo-marquee-1400x560.png');
await browser.close();

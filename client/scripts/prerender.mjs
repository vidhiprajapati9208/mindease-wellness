import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROUTES = [
  '/',
  '/about',
  '/services',
  '/services/anxiety-therapy',
  '/services/stress-burnout-recovery',
  '/services/depression-counselling',
  '/services/couples-counselling',
  '/services/trauma-grief-recovery',
  '/therapists',
  '/therapists/dr-emily-chen',
  '/therapists/dr-marcus-johnson',
  '/therapists/sarah-williams',
  '/blog',
  '/blog/category/anxiety-stress',
  '/blog/category/stress-burnout',
  '/blog/category/wellness',
  '/blog/category/personal-growth',
  '/blog/category/relationships',
  '/blog/how-to-manage-daily-anxiety-without-feeling-overwhelmed',
  '/blog/5-warning-signs-approaching-severe-burnout',
  '/blog/therapists-top-3-daily-mental-wellness-tips',
  '/blog/navigating-life-transitions-and-emotional-grief',
  '/blog/how-to-set-boundaries-with-family-gently',
  '/privacy-policy',
  '/contact',
];

const distDir = path.resolve(process.cwd(), 'dist');
const serverEntryPath = path.join(distDir, 'server', 'entry-server.js');
const templatePath = path.join(distDir, 'index.html');

const template = fs.readFileSync(templatePath, 'utf-8');
const { render } = await import(pathToFileURL(serverEntryPath).href);

for (const route of ROUTES) {
  const { html, helmet } = render(route);

  const helmetHead = helmet
    ? [
        helmet.title?.toString() || '',
        helmet.meta?.toString() || '',
        helmet.link?.toString() || '',
        helmet.script?.toString() || '',
      ]
        .filter(Boolean)
        .join('\n    ')
    : '';

  let pageHtml = template.replace('<!--app-html-->', () => html);

  if (helmetHead) {
    // Avoid duplicate <title> or <meta name="description"> when Helmet provides route-specific tags
    if (helmet?.title?.toString()) {
      pageHtml = pageHtml.replace(/<title>[\s\S]*?<\/title>\s*/i, '');
    }
    if (helmet?.meta?.toString()?.includes('name="description"')) {
      pageHtml = pageHtml.replace(/<meta\s+name="description"[^>]*>\s*/i, '');
    }
    pageHtml = pageHtml.replace('<!--app-head-->', () => helmetHead);
  } else {
    pageHtml = pageHtml.replace('<!--app-head-->', '');
  }

  const outPath =
    route === '/'
      ? path.join(distDir, 'index.html')
      : path.join(distDir, route.replace(/^\//, ''), 'index.html');

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, pageHtml, 'utf-8');
  console.log(`Prerendered ${route} -> ${path.relative(distDir, outPath)}`);
}

// Clean up temporary SSR bundle
fs.rmSync(path.join(distDir, 'server'), { recursive: true, force: true });
console.log('Prerendering complete.');

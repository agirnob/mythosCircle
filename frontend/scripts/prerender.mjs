import process from 'node:process'
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises'
import { render } from '../.prerender/prerender.js'
const raw = process.env.VITE_PUBLIC_URL?.replace(/\/$/, '') ?? ''
if (raw && !/^https?:\/\/[a-zA-Z0-9.:-]+$/.test(raw))
  throw new Error('VITE_PUBLIC_URL must be an http(s) origin without a path')
const escape = (value) =>
  value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
const template = await readFile('dist/index.html', 'utf8')
await writeFile('dist/app.html', template.replace('index,follow', 'noindex,nofollow'))
const publicCss = (await readdir('dist/assets'))
  .filter((name) => /^(PublicLayout|LandingView)-.*\.css$/.test(name))
  .map((name) => `<link rel="stylesheet" href="/assets/${name}">`)
  .join('')
const routes = [
  [
    '/',
    'Mythos Circle — Connected worlds for your next session',
    'Campaign management for interconnected TTRPG worlds. Connect characters, factions, places and session history. Explore a sample campaign in the workspace without signing up.',
  ],
  [
    '/demo',
    'Explore the Ember Vale — Mythos Circle demo',
    'Explore 24 characters, six factions and twelve places in a connected campaign. Explore the real workspace with a temporary sample campaign.',
  ],
  [
    '/data-practices',
    'Privacy & data practices — Mythos Circle',
    'Current implementation details for campaign privacy, export, deletion, optional analytics and AI processing.',
  ],
]
for (const [path, title, description] of routes) {
  const canonical = raw ? `${raw}${path}` : ''
  const meta = `<meta name="description" content="${escape(description)}"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image">${canonical ? `<link rel="canonical" href="${canonical}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${raw}/social-preview.png">` : ''}`
  const schema =
    path === '/'
      ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Mythos Circle', applicationCategory: 'GameApplication', operatingSystem: 'Web browser', description, ...(raw ? { url: raw } : {}) })}</script>`
      : ''
  const html = template
    .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
    .replace('index,follow', path === '/demo' ? 'noindex,nofollow' : 'index,follow')
    .replace('</head>', `${publicCss}${meta}${schema}</head>`)
    .replace('<div id="app"></div>', `<div id="app">${await render(path)}</div>`)
  const folder = path === '/' ? 'dist' : `dist${path}`
  await mkdir(folder, { recursive: true })
  await writeFile(`${folder}/index.html`, html)
}
await writeFile(
  'dist/robots.txt',
  `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /campaigns/\nDisallow: /worlds\nDisallow: /admin\nDisallow: /forge\nDisallow: /login\nDisallow: /register\n${raw ? `Sitemap: ${raw}/sitemap.xml\n` : ''}`,
)
if (raw)
  await writeFile(
    'dist/sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes
      .filter(([path]) => path !== '/demo')
      .map(([p]) => `<url><loc>${raw}${p}</loc></url>`)
      .join('')}</urlset>`,
  )

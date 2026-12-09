import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { build } from 'vite'
import { contentEntries, ROOT } from './helpers.js'

// Compila el sitio en una carpeta temporal y revisa lo que genera el plugin de contenido
const SITE = 'https://portafolio-goap.vercel.app'
const routes = { blog: 'blog', projects: 'projects' }
let outDir
const read = (...parts) => fs.readFileSync(path.join(outDir, ...parts), 'utf8')

beforeAll(async () => {
  outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'portafolio-build-'))
  await build({ root: ROOT, logLevel: 'silent', build: { outDir, emptyOutDir: true } })
}, 120_000)

afterAll(() => fs.rmSync(outDir, { recursive: true, force: true }))

describe('build de producción', () => {
  it('index.html trae el JSON-LD de la persona y la URL canónica', () => {
    const html = read('index.html')
    expect(html).toContain('"@type":"Person"')
    expect(html).toContain(`<link rel="canonical" href="${SITE}/"`)
  })

  it('sitemap.xml y robots.txt incluyen todas las páginas', () => {
    const sitemap = read('sitemap.xml')
    expect(sitemap).toContain(`<loc>${SITE}/</loc>`)
    for (const e of contentEntries()) expect(sitemap).toContain(`<loc>${SITE}/${routes[e.collection]}/${e.slug}</loc>`)
    expect(read('robots.txt')).toContain(`Sitemap: ${SITE}/sitemap.xml`)
  })

  it.each(contentEntries().map((e) => [`${e.collection}/${e.slug}`, e]))('%s tiene su página de vista previa para redes', (_, e) => {
    const html = read(routes[e.collection], `${e.slug}.html`)
    const { title, summary } = e.files.es.data
    expect(html).toContain(`<title>${title} — Carlos Castro</title>`)
    expect(html).toContain(`<link rel="canonical" href="${SITE}/${routes[e.collection]}/${e.slug}"`)
    expect(html).toMatch(new RegExp(`property="og:title" content="[^"]*${title.slice(0, 10).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`))
    expect(html).toContain('application/ld+json')
    expect(summary.length).toBeGreaterThan(0)
  })

  it('el CV en PDF llega al build', () => {
    for (const lang of ['es', 'en']) expect(fs.existsSync(path.join(outDir, 'cv', `carlos-castro-cv-${lang}.pdf`))).toBe(true)
  })
})

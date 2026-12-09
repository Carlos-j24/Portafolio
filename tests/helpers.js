import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseFrontMatter } from '../vite-plugin-content.js'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const LANGS = ['es', 'en']
export const COLLECTIONS = ['blog', 'projects']

export const fromRoot = (...parts) => path.join(ROOT, ...parts)

// Ruta pública ("/gallery/x.webp") → archivo dentro de public/
export const publicFile = (href) => fromRoot('public', ...href.split('/').filter(Boolean))

// Todas las entradas de content/<colección>/<slug>/<idioma>.md
export const contentEntries = () =>
  COLLECTIONS.flatMap((collection) => {
    const dir = fromRoot('content', collection)
    if (!fs.existsSync(dir)) return []
    return fs.readdirSync(dir).map((slug) => ({
      collection,
      slug,
      files: Object.fromEntries(
        LANGS.map((lang) => {
          const file = path.join(dir, slug, `${lang}.md`)
          return [lang, fs.existsSync(file) ? parseFrontMatter(fs.readFileSync(file, 'utf8')) : null]
        })
      )
    }))
  })

// Imágenes del Markdown: ![alt](/ruta)
export const markdownImages = (body) => [...body.matchAll(/!\[([^\]]*)\]\(([^)\s]+)/g)].map((m) => ({ alt: m[1], href: m[2] }))

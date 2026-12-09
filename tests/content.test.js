import fs from 'node:fs'
import { describe, it, expect } from 'vitest'
import { contentEntries, markdownImages, publicFile, LANGS } from './helpers.js'

const entries = contentEntries()
const REQUIRED = { blog: ['title', 'date', 'summary', 'readingTime', 'tags'], projects: ['title', 'date', 'summary', 'readingTime', 'role', 'stack', 'repo'] }

describe('contenido en Markdown', () => {
  it('hay artículos y casos de estudio', () => {
    expect(entries.some((e) => e.collection === 'blog')).toBe(true)
    expect(entries.some((e) => e.collection === 'projects')).toBe(true)
  })

  describe.each(entries.map((e) => [`${e.collection}/${e.slug}`, e]))('%s', (_, entry) => {
    it('existe en español y en inglés', () => {
      for (const lang of LANGS) expect(entry.files[lang], `falta ${lang}.md`).not.toBeNull()
    })

    it('tiene el front matter completo', () => {
      for (const lang of LANGS) {
        const { data } = entry.files[lang]
        for (const field of REQUIRED[entry.collection]) expect(data[field], `${lang}: falta ${field}`).toBeTruthy()
        expect(String(data.date)).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      }
    })

    it('comparte fecha, stack, repositorio e imagen entre idiomas', () => {
      const [es, en] = LANGS.map((lang) => entry.files[lang].data)
      for (const field of ['date', 'repo', 'image', 'stack']) expect(en[field], field).toEqual(es[field])
      // Las etiquetas se traducen (IA / AI): basta con que sean las mismas en número
      expect(en.tags?.length, 'tags').toBe(es.tags?.length)
    })

    it('usa imágenes que existen en public/', () => {
      for (const lang of LANGS) {
        const { data, body } = entry.files[lang]
        const hrefs = [data.image, ...markdownImages(body).map((img) => img.href)].filter((href) => href?.startsWith('/'))
        for (const href of hrefs) expect(fs.existsSync(publicFile(href)), `${lang}: no existe ${href}`).toBe(true)
      }
    })

    it('tiene las mismas capturas en los dos idiomas, con texto alternativo', () => {
      const images = (lang) => markdownImages(entry.files[lang].body)
      expect(images('en').map((img) => img.href)).toEqual(images('es').map((img) => img.href))
      for (const lang of LANGS) {
        for (const img of images(lang)) expect(img.alt.trim(), `${lang}: ${img.href} sin alt`).not.toBe('')
      }
    })

    it('no repite la portada dentro del artículo', () => {
      for (const lang of LANGS) {
        const { data, body } = entry.files[lang]
        if (data.image) expect(markdownImages(body).map((img) => img.href)).not.toContain(data.image)
      }
    })

    it('guarda la galería fuera de /projects/ (con cleanUrls chocaría con la página del proyecto)', () => {
      for (const lang of LANGS) {
        for (const img of markdownImages(entry.files[lang].body)) expect(img.href).not.toMatch(/^\/projects\/[^/]+\//)
      }
    })
  })
})

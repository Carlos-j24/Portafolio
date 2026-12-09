import { describe, it, expect } from 'vitest'
import { translations } from '../src/i18n.js'

// Recorre un objeto y devuelve [ruta, valor] de cada hoja ("skills.groups.0.title", ...)
const leaves = (value, prefix = '') => {
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, child]) => leaves(child, prefix ? `${prefix}.${key}` : key))
  }
  return [[prefix, value]]
}

describe('traducciones', () => {
  it('existen en inglés y en español', () => {
    expect(Object.keys(translations).sort()).toEqual(['en', 'es'])
  })

  it('tienen las mismas claves en los dos idiomas', () => {
    const keys = (lang) => leaves(translations[lang]).map(([key]) => key).sort()
    expect(keys('es')).toEqual(keys('en'))
  })

  it('no tienen textos vacíos', () => {
    for (const lang of ['es', 'en']) {
      const empty = leaves(translations[lang]).filter(([, value]) => typeof value === 'string' && value.trim() === '')
      expect(empty, `textos vacíos en ${lang}`).toEqual([])
    }
  })

  it('los enlaces internos de la sección IA llevan a páginas que existen', async () => {
    const { contentEntries } = await import('./helpers.js')
    const routes = new Set(contentEntries().map((e) => `/${e.collection}/${e.slug}`))
    for (const lang of ['es', 'en']) {
      const links = leaves(translations[lang].ai).filter(([key]) => key.endsWith('.to')).map(([, to]) => to)
      expect(links.length).toBeGreaterThan(0)
      for (const to of links) expect(routes, `${lang}: ${to}`).toContain(to)
    }
  })
})

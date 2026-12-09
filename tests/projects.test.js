import fs from 'node:fs'
import { describe, it, expect } from 'vitest'
import { projects } from '../src/data/projects.js'
import { journey } from '../src/data/journey.js'
import { cvUrl } from '../src/data/contact.js'
import { contentEntries, publicFile, fromRoot, LANGS } from './helpers.js'

const caseStudies = new Set(contentEntries().filter((e) => e.collection === 'projects').map((e) => e.slug))

describe('proyectos', () => {
  it.each(projects.map((p) => [p.title, p]))('%s tiene descripción y estado en los dos idiomas', (_, project) => {
    for (const lang of LANGS) {
      expect(project.description[lang]?.trim(), `descripción ${lang}`).toBeTruthy()
      expect(project.status[lang]?.trim(), `estado ${lang}`).toBeTruthy()
    }
    expect(project.stack.length).toBeGreaterThan(0)
  })

  it.each(projects.map((p) => [p.title, p]))('%s apunta a imágenes, caso de estudio y enlaces válidos', (_, project) => {
    if (project.image) expect(fs.existsSync(publicFile(project.image)), project.image).toBe(true)
    if (project.slug) expect(caseStudies, `falta content/projects/${project.slug}`).toContain(project.slug)
    for (const url of [project.demo, project.repo].filter(Boolean)) expect(url).toMatch(/^https:\/\//)
  })

  it('cada caso de estudio tiene su tarjeta de proyecto', () => {
    const slugs = projects.map((p) => p.slug).filter(Boolean)
    for (const slug of caseStudies) expect(slugs, slug).toContain(slug)
  })

  it('no repite títulos ni slugs', () => {
    const titles = projects.map((p) => p.title)
    const slugs = projects.map((p) => p.slug).filter(Boolean)
    expect(new Set(titles).size).toBe(titles.length)
    expect(new Set(slugs).size).toBe(slugs.length)
  })
})

describe('trayectoria', () => {
  it.each(journey.map((item) => [item.title.es, item]))('%s tiene tipo, títulos y fechas válidos', (_, item) => {
    expect(['edu', 'course', 'cert', 'hack', 'work']).toContain(item.type)
    for (const lang of LANGS) expect(item.title[lang]?.trim(), `título ${lang}`).toBeTruthy()
    expect(item.start).toMatch(/^\d{4}-\d{2}$/)
    if (item.end !== null) {
      expect(item.end).toMatch(/^\d{4}-\d{2}$/)
      expect(item.end >= item.start, 'termina antes de empezar').toBe(true)
    }
  })

  it('va de la más reciente a la más antigua (por fecha de fin; lo que sigue en curso va primero)', () => {
    const ends = journey.map((item) => item.end ?? '9999-12')
    expect(ends).toEqual([...ends].sort().reverse())
  })
})

describe('CV', () => {
  it.each(LANGS)('el PDF en %s existe y pesa menos de 1 MB', (lang) => {
    const file = publicFile(cvUrl(lang))
    expect(fs.existsSync(file)).toBe(true)
    expect(fs.statSync(file).size).toBeLessThan(1024 * 1024)
  })

  it('la fuente del CV y el sitio no traen un número de celular', () => {
    const celular = /(?<!\d)(\+?57[\s-]?)?3\d{2}[\s.-]?\d{3}[\s.-]?\d{4}(?!\d)/
    const files = [fromRoot('cv', 'cv.html'), fromRoot('src', 'data', 'contact.js'), fromRoot('index.html')]
    for (const file of files) expect(fs.readFileSync(file, 'utf8'), file).not.toMatch(celular)
  })
})

describe('Vercel', () => {
  it('reescribe a /index sin extensión (con cleanUrls, /index.html da 404)', () => {
    const config = JSON.parse(fs.readFileSync(fromRoot('vercel.json'), 'utf8'))
    expect(config.cleanUrls).toBe(true)
    for (const rewrite of config.rewrites) expect(rewrite.destination).not.toMatch(/\.html$/)
  })
})

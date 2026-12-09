import { describe, it, expect } from 'vitest'
import { parseFrontMatter } from '../vite-plugin-content.js'

describe('parseFrontMatter', () => {
  it('lee textos, números y listas', () => {
    const { data, body } = parseFrontMatter('---\ntitle: "Hola: mundo"\nreadingTime: 5\nstack: [Vue 3, "Django"]\n---\nCuerpo')
    expect(data).toEqual({ title: 'Hola: mundo', readingTime: 5, stack: ['Vue 3', 'Django'] })
    expect(body).toBe('Cuerpo')
  })

  it('acepta finales de línea de Windows (CRLF)', () => {
    const { data, body } = parseFrontMatter('---\r\ntitle: Algo\r\ndate: 2026-12-09\r\n---\r\nCuerpo\r\n')
    expect(data).toEqual({ title: 'Algo', date: '2026-12-09' })
    expect(body).toBe('Cuerpo\r\n')
  })

  it('mantiene los dos puntos de una URL', () => {
    expect(parseFrontMatter('---\nrepo: https://github.com/Carlos-j24/Portafolio\n---\n').data.repo).toBe('https://github.com/Carlos-j24/Portafolio')
  })

  it('sin front matter devuelve todo como cuerpo', () => {
    expect(parseFrontMatter('# Título')).toEqual({ data: {}, body: '# Título' })
  })
})

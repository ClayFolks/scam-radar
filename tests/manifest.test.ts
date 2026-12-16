import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('PWA manifest', () => {
  it('keeps the maker credit in the manifest description', () => {
    const manifest = JSON.parse(readFileSync(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8')) as {
      name: string
      short_name: string
      description: string
      start_url: string
      scope: string
      icons: Array<{ src: string; sizes: string }>
    }
    expect(manifest.name).toBe('Scam Radar')
    expect(manifest.short_name).toBe('Scam Radar')
    expect(manifest.description).toContain('Made by Farbod Yekta.')
    expect(manifest.start_url.startsWith('./')).toBe(true)
    expect(manifest.scope.startsWith('./')).toBe(true)
    expect(manifest.icons.length).toBeGreaterThanOrEqual(2)
    for (const icon of manifest.icons) {
      expect(icon.src.startsWith('./')).toBe(true)
      expect(icon.sizes).toMatch(/^\d+x\d+$/)
    }
  })
})

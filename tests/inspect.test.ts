import { domainToUnicode } from 'node:url'
import { describe, expect, it } from 'vitest'
import { inspectLink } from '../src/links/inspect'
import { toUnicodeHost } from '../src/links/punycode'

function flagIds(input: string): string[] {
  return inspectLink(input).flags.map((flag) => flag.id)
}

describe('link inspector', () => {
  it('decodes punycode hosts the same way as the platform', () => {
    for (const host of ['xn--80ak6aa92e.com', 'xn--pple-43d.com', 'www.paypal.com']) {
      expect(toUnicodeHost(host)).toBe(domainToUnicode(host))
    }
  })

  it('flags punycode and homoglyph lookalikes', () => {
    const encoded = inspectLink('https://xn--80ak6aa92e.com/login')
    expect(encoded.ok).toBe(true)
    expect(flagIds(encoded.raw)).toContain('punycode')
    const mixed = inspectLink('https://p\u0430ypal.com/signin')
    expect(flagIds(mixed.raw)).toContain('punycode')
    expect(flagIds(mixed.raw)).toContain('lookalike')
    expect(inspectLink('https://g00gle.com').flags.some((flag) => flag.id === 'lookalike')).toBe(true)
    expect(inspectLink('https://paypa1.com').flags.some((flag) => flag.id === 'lookalike')).toBe(true)
    expect(inspectLink('https://paypel.com').flags.some((flag) => flag.id === 'lookalike')).toBe(true)
  })

  it('flags a brand on the wrong domain and ignores the real one', () => {
    const foreign = inspectLink('https://amazon-secure-login.com/account')
    expect(foreign.flags.some((flag) => flag.id === 'brand-foreign')).toBe(true)
    for (const safe of [
      'https://www.paypal.com/signin',
      'https://smile.amazon.com/gp',
      'https://www.irs.gov/refunds',
      'https://mail.google.com/',
      'https://a.b.c.google.com/path',
    ]) {
      const report = inspectLink(safe)
      expect(report.flags.some((flag) => flag.id === 'lookalike' || flag.id === 'brand-foreign'), safe).toBe(false)
      expect(report.level, safe).toBe('low')
    }
  })

  it('does not treat nearby English words as brand typos', () => {
    expect(flagIds('https://maple.com')).not.toContain('lookalike')
    expect(flagIds('https://apply.com')).not.toContain('lookalike')
    expect(flagIds('https://pineapple.com')).not.toContain('lookalike')
    expect(flagIds('https://pineapple.com')).not.toContain('brand-foreign')
  })

  it('flags IP hosts, shorteners, risky endings, @ tricks, and long subdomain chains', () => {
    const ip = inspectLink('http://192.0.2.10/login')
    expect(ip.flags.map((flag) => flag.id)).toEqual(expect.arrayContaining(['ip-host', 'insecure-http']))
    expect(ip.level).not.toBe('low')
    expect(inspectLink('https://[2001:db8::1]/admin').flags.some((flag) => flag.id === 'ip-host')).toBe(true)
    const short = inspectLink('https://bit.ly/3abc')
    expect(short.flags.some((flag) => flag.id === 'shortener')).toBe(true)
    expect(short.level).not.toBe('low')
    expect(flagIds('https://evilbit.ly/x')).not.toContain('shortener')
    expect(inspectLink('https://invoice.zip/pay').flags.some((flag) => flag.id === 'suspicious-tld')).toBe(true)
    const trick = inspectLink('https://paypal.com@evil.example/secure')
    expect(trick.flags.some((flag) => flag.id === 'userinfo')).toBe(true)
    expect(trick.hostname?.endsWith('evil.example')).toBe(true)
    expect(trick.level).not.toBe('low')
    expect(inspectLink('https://login.secure.verify.example.com/reset').flags.some((flag) => flag.id === 'excessive-subdomains')).toBe(
      true,
    )
  })

  it('treats plain http as a weak sign and rejects text that is not an address', () => {
    const http = inspectLink('http://example.com/docs')
    expect(http.flags.map((flag) => flag.id)).toEqual(['insecure-http'])
    expect(http.level).toBe('low')
    const clean = inspectLink('https://example.com')
    expect(clean.ok).toBe(true)
    expect(clean.flags).toEqual([])
    expect(clean.score).toBe(0)
    const nonsense = inspectLink('not a url')
    expect(nonsense.ok).toBe(false)
    expect(nonsense.flags).toEqual([])
    const scheme = inspectLink('javascript:alert(1)')
    expect(scheme.flags.some((flag) => flag.id === 'unusual-scheme')).toBe(true)
    expect(scheme.level).not.toBe('low')
  })
})

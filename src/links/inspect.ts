import type { LinkFlag, LinkReport } from '../engine/types'
import { levelFor, scoreHits } from '../engine/score'
import { brandFlagsForHost, isAnyOfficialHost, isShortenerHost } from './brands'
import { toUnicodeHost } from './punycode'

const HIGH_TLDS = new Set(['zip', 'mov', 'tk', 'gq', 'ml', 'cf', 'ga', 'click', 'loan'])
const MILD_TLDS = new Set(['xyz', 'top', 'country', 'buzz', 'rest', 'monster', 'quest', 'cyou', 'cam', 'icu', 'bond', 'work', 'support'])

function emptyReport(raw: string, error: string): LinkReport {
  return {
    raw,
    normalized: null,
    ok: false,
    error,
    protocol: null,
    hostname: null,
    pathname: null,
    flags: [],
    score: 0,
    level: 'low',
  }
}

function isIp(hostname: string): boolean {
  const bare = hostname.replace(/^\[|\]$/g, '')
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(bare)) {
    return bare.split('.').every((part) => Number(part) <= 255)
  }
  return bare.includes(':') && /^[0-9a-f:]+$/i.test(bare)
}

export function inspectLink(input: string): LinkReport {
  const raw = input.trim()
  if (!raw) return emptyReport(raw, 'Enter a web address to inspect.')

  let candidate = raw
  if (!/^[a-z][a-z0-9+.-]*:/i.test(candidate)) candidate = `https://${candidate}`

  let url: URL
  try {
    url = new URL(candidate)
  } catch {
    return emptyReport(raw, 'That does not look like a web address.')
  }

  const protocol = url.protocol
  const asciiHost = url.hostname
  const hostname = toUnicodeHost(asciiHost)
  if ((protocol === 'http:' || protocol === 'https:') && !asciiHost) {
    return emptyReport(raw, 'That address is missing a site name.')
  }
  if ((protocol === 'http:' || protocol === 'https:') && !asciiHost.includes('.') && !isIp(asciiHost)) {
    return emptyReport(raw, 'That address is missing an ending like .com.')
  }

  const flags: LinkFlag[] = []
  const official = isAnyOfficialHost(hostname) || isAnyOfficialHost(asciiHost)

  if (protocol !== 'http:' && protocol !== 'https:') {
    flags.push({
      id: 'unusual-scheme',
      title: 'Not a normal web link',
      explanation: `This uses ${protocol.replace(':', '')} instead of a normal web address. Do not open it.`,
      weight: 34,
    })
  }

  if (url.username || url.password || /^[a-z][a-z0-9+.-]*:\/\/[^/\s]*@/i.test(raw)) {
    flags.push({
      id: 'userinfo',
      title: 'Address hides the real site after @',
      explanation: 'Text before an @ sign can pretend to be a brand. The real site is the part after the @.',
      weight: 34,
    })
  }

  if (isIp(asciiHost)) {
    flags.push({
      id: 'ip-host',
      title: 'Site is a raw number',
      explanation: `${asciiHost} is an IP address. Banks, carriers, and agencies almost never send you to a raw number.`,
      weight: 30,
    })
  }

  if (raw.toLowerCase().includes('xn--') || asciiHost.toLowerCase().includes('xn--') || hostname !== asciiHost) {
    flags.push({
      id: 'punycode',
      title: 'Punycode or special characters',
      explanation: 'The address uses punycode (xn--), which can disguise letters from another alphabet as a familiar name.',
      weight: 28,
    })
  }

  if (isShortenerHost(asciiHost)) {
    flags.push({
      id: 'shortener',
      title: 'Shortened link',
      explanation: `${hostname} hides the real destination. Short links show up constantly in scam texts.`,
      weight: 26,
    })
  }

  const tld = hostname.split('.').filter(Boolean).pop()?.toLowerCase() ?? ''
  if (!official && HIGH_TLDS.has(tld)) {
    flags.push({
      id: 'suspicious-tld',
      title: 'Risky address ending',
      explanation: `.${tld} is an ending scammers lean on. Some, like .zip, are also easy to mistake for a file name.`,
      weight: 28,
    })
  } else if (!official && MILD_TLDS.has(tld)) {
    flags.push({
      id: 'suspicious-tld',
      title: 'Uncommon address ending',
      explanation: `.${tld} is not proof of a scam, but it is a common choice for throwaway scam sites.`,
      weight: 16,
    })
  }

  const labels = hostname.split('.').filter((label) => label && label.toLowerCase() !== 'www')
  if (!official && !isIp(asciiHost) && labels.length >= 5) {
    flags.push({
      id: 'excessive-subdomains',
      title: 'Long chain of subdomains',
      explanation: `${hostname} stacks extra words in front of the real ending. Scam links do this to look official.`,
      weight: 16,
    })
  }

  if (!isIp(asciiHost) && protocol !== 'javascript:' && protocol !== 'data:') {
    flags.push(...brandFlagsForHost(hostname))
  }

  if (protocol === 'http:') {
    flags.push({
      id: 'insecure-http',
      title: 'Not encrypted',
      explanation: 'This address uses http, not https. On its own that is a weak sign. It matters more beside other clues.',
      weight: 8,
    })
  }

  const score = scoreHits(flags.map((flag) => ({ ruleId: `link:${flag.id}`, weight: flag.weight })))
  return {
    raw,
    normalized: url.toString(),
    ok: true,
    protocol,
    hostname,
    pathname: url.pathname,
    flags,
    score,
    level: levelFor(score),
  }
}

export interface FoundUrl {
  raw: string
  start: number
  end: number
}

export function extractUrls(text: string): FoundUrl[] {
  const re = /\b(?:https?:\/\/|www\.)[^\s<>"'`]+/gi
  const found: FoundUrl[] = []
  let match: RegExpExecArray | null
  while ((match = re.exec(text))) {
    let raw = match[0]
    raw = raw.replace(/[.,;:!?)\]]+$/g, '')
    if (raw.length < 4 || raw.length > 2000) continue
    const start = match.index
    found.push({ raw, start, end: start + raw.length })
    if (match.index === re.lastIndex) re.lastIndex++
  }
  return found
}

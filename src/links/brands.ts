import type { LinkFlag } from '../engine/types'

export interface Brand {
  id: string
  label: string
  roots: string[]
  domains: string[]
  mentions: RegExp
}

export const BRANDS: Brand[] = [
  { id: 'paypal', label: 'PayPal', roots: ['paypal'], domains: ['paypal.com'], mentions: /\bpaypal\b/i },
  { id: 'amazon', label: 'Amazon', roots: ['amazon'], domains: ['amazon.com', 'amazon.co.uk', 'amazon.ca', 'amazon.de'], mentions: /\bamazon\b/i },
  { id: 'apple', label: 'Apple', roots: ['apple', 'icloud'], domains: ['apple.com', 'icloud.com'], mentions: /\b(apple|icloud)\b/i },
  {
    id: 'microsoft',
    label: 'Microsoft',
    roots: ['microsoft', 'outlook'],
    domains: ['microsoft.com', 'microsoftonline.com', 'office.com', 'office365.com', 'outlook.com', 'live.com'],
    mentions: /\b(microsoft|outlook)\b/i,
  },
  { id: 'google', label: 'Google', roots: ['google', 'gmail'], domains: ['google.com', 'gmail.com', 'youtube.com'], mentions: /\b(google|gmail)\b/i },
  { id: 'netflix', label: 'Netflix', roots: ['netflix'], domains: ['netflix.com'], mentions: /\bnetflix\b/i },
  { id: 'chase', label: 'Chase', roots: ['chase'], domains: ['chase.com'], mentions: /\bchase\b/i },
  { id: 'wellsfargo', label: 'Wells Fargo', roots: ['wellsfargo'], domains: ['wellsfargo.com'], mentions: /\bwells fargo\b/i },
  {
    id: 'bofa',
    label: 'Bank of America',
    roots: ['bankofamerica'],
    domains: ['bankofamerica.com'],
    mentions: /\bbank of america\b/i,
  },
  { id: 'coinbase', label: 'Coinbase', roots: ['coinbase'], domains: ['coinbase.com'], mentions: /\bcoinbase\b/i },
  { id: 'venmo', label: 'Venmo', roots: ['venmo'], domains: ['venmo.com'], mentions: /\bvenmo\b/i },
  { id: 'usps', label: 'USPS', roots: ['usps'], domains: ['usps.com'], mentions: /\b(usps|u\.s\. postal)\b/i },
  { id: 'ups', label: 'UPS', roots: ['ups'], domains: ['ups.com'], mentions: /\bups\b/i },
  { id: 'fedex', label: 'FedEx', roots: ['fedex'], domains: ['fedex.com'], mentions: /\bfedex\b/i },
  { id: 'dhl', label: 'DHL', roots: ['dhl'], domains: ['dhl.com'], mentions: /\bdhl\b/i },
  { id: 'irs', label: 'the tax agency', roots: ['irs'], domains: ['irs.gov'], mentions: /\b(irs|internal revenue)\b/i },
]

export const SHORTENERS = [
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'cutt.ly',
  'rb.gy',
  'shorturl.at',
  'tiny.cc',
  'buff.ly',
  'rebrand.ly',
  't.ly',
  'lnkd.in',
  'adf.ly',
  'bc.vc',
  'soo.gd',
  's.id',
  'v.gd',
  'clck.ru',
  'short.link',
  'trib.al',
  'tiny.one',
  'youtu.be',
  'rotf.lol',
]

const SCAM_TAILS = new Set([
  'secure',
  'login',
  'account',
  'verify',
  'support',
  'service',
  'alert',
  'update',
  'billing',
  'unlock',
  'help',
  'center',
  'online',
  'auth',
  'signin',
  'security',
  'team',
  'pay',
  'payment',
  'wallet',
  'refund',
  'delivery',
  'track',
  'tracking',
  'info',
  'notice',
  'desk',
  'care',
  'redelivery',
  'held',
  'customs',
  'prize',
  'reward',
  'bonus',
  'giveaway',
  'check',
])

const BLOCK = new Set(['apply', 'maple', 'ample', 'googly'])

const HOMO_L: Record<string, string> = {
  '0': 'o',
  '1': 'l',
  '3': 'e',
  '4': 'a',
  '5': 's',
  '7': 't',
  '@': 'a',
  $: 's',
  а: 'a',
  е: 'e',
  о: 'o',
  р: 'p',
  с: 'c',
  х: 'x',
  у: 'y',
  к: 'k',
  т: 't',
  і: 'i',
  ї: 'i',
  ѕ: 's',
  һ: 'h',
  ј: 'j',
  ӏ: 'l',
  ԁ: 'd',
  ν: 'v',
  ι: 'i',
}

function fold(label: string, digitOne: 'l' | 'i'): string {
  const n = label.normalize('NFKC').toLowerCase()
  let out = ''
  for (const ch of n) {
    if (ch === '1') out += digitOne
    else out += HOMO_L[ch] ?? ch
  }
  return out
}

export function foldVariants(label: string): string[] {
  return [...new Set([fold(label, 'l'), fold(label, 'i')])]
}

export function editDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 99
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = 0; i <= a.length; i++) dp[i][0] = i
  for (let j = 0; j <= b.length; j++) dp[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost)
    }
  }
  return dp[a.length][b.length]
}

export function isOfficialHost(hostname: string, domains: string[]): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, '')
  return domains.some((domain) => host === domain || host.endsWith(`.${domain}`))
}

export function isAnyOfficialHost(hostname: string): boolean {
  return BRANDS.some((brand) => isOfficialHost(hostname, brand.domains))
}

function lookalike(brand: Brand, hostname: string, how: string): LinkFlag {
  return {
    id: 'lookalike',
    title: 'Lookalike web address',
    explanation: `${hostname} is written to resemble ${brand.label}. ${how} The real site is not this one.`,
    weight: 32,
  }
}

function foreign(brand: Brand, hostname: string): LinkFlag {
  return {
    id: 'brand-foreign',
    title: 'Brand name on the wrong site',
    explanation: `The address uses the ${brand.label} name, but ${hostname} is not an official ${brand.label} domain.`,
    weight: 28,
  }
}

function judgeLabel(label: string, root: string, brand: Brand, hostname: string): LinkFlag | null {
  const raw = label.toLowerCase()
  if (BLOCK.has(raw)) return null
  const variants = foldVariants(label)
  if (variants.some((variant) => variant === root) && raw !== root) {
    return lookalike(brand, hostname, 'Letters were swapped for lookalike characters.')
  }
  if (raw === root) return foreign(brand, hostname)
  if (root.length <= 3) {
    for (const folded of variants) {
      const parts = folded.split(/[^a-z0-9]+/).filter(Boolean)
      if (parts.some((part) => part === root)) return foreign(brand, hostname)
    }
    return null
  }
  for (const folded of variants) {
    if (BLOCK.has(folded)) continue
    const parts = folded.split(/[^a-z0-9]+/).filter(Boolean)
    if (parts.some((part) => part === root)) return foreign(brand, hostname)
    if (folded.startsWith(root) && SCAM_TAILS.has(folded.slice(root.length))) return foreign(brand, hostname)
    if (folded.endsWith(root) && SCAM_TAILS.has(folded.slice(0, -root.length))) return foreign(brand, hostname)
    if (root.length >= 5 && folded.length === root.length && editDistance(folded, root) === 1) {
      return lookalike(brand, hostname, 'It is one small typo away from the real name.')
    }
    if (root.length >= 5 && folded.length === root.length - 1 && editDistance(folded, root) === 1) {
      return lookalike(brand, hostname, 'A letter is missing from the real name.')
    }
  }
  return null
}

export function brandFlagsForHost(hostname: string): LinkFlag[] {
  const host = hostname.toLowerCase().replace(/\.$/, '').replace(/^\[|\]$/g, '')
  if (!host || host.includes(':') || /^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return []
  const labels = host.split('.').filter((label) => label && label !== 'www')
  let best: LinkFlag | null = null
  const roots = BRANDS.flatMap((brand) => brand.roots.map((root) => ({ brand, root }))).sort((a, b) => b.root.length - a.root.length)
  for (const { brand, root } of roots) {
    if (isOfficialHost(host, brand.domains)) continue
    for (const label of labels) {
      const flag = judgeLabel(label, root, brand, host)
      if (flag && (!best || flag.weight > best.weight)) best = flag
    }
  }
  return best ? [best] : []
}

export function mentionBrand(text: string): Brand | null {
  for (const brand of BRANDS) {
    if (brand.mentions.test(text)) return brand
  }
  return null
}

export function isShortenerHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, '')
  return SHORTENERS.some((domain) => host === domain || host.endsWith(`.${domain}`))
}

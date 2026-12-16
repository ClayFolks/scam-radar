import type { FlagCategory, FlagHit } from './types'
import { extractUrls, inspectLink } from '../links/inspect'
import { brandFlagsForHost, isOfficialHost, mentionBrand } from '../links/brands'

interface PatternRule {
  id: string
  category: FlagCategory
  title: string
  explanation: string
  weight: number
  pattern: RegExp
}

const PATTERN_RULES: PatternRule[] = [
  {
    id: 'urgency',
    category: 'urgency',
    title: 'Urgency or a countdown',
    explanation: 'A tight deadline is there to stop you from thinking or asking someone else.',
    weight: 16,
    pattern:
      /\b(act now|right away|immediately|within \d{1,3} hours?|expires? (?:today|tonight)|expires? in \d{1,3} (?:hours?|minutes?)|final notice|last warning|urgent(?:ly)?|limited time|respond now)\b/gi,
  },
  {
    id: 'secrecy',
    category: 'secrecy',
    title: 'Pressure to keep it secret',
    explanation: 'Scammers isolate you. A real company will not order you to hide the conversation.',
    weight: 22,
    pattern:
      /\b((?:do not|don'?t) tell (?:anyone|a soul|your (?:bank|family|parents|mom|dad|wife|husband))|keep this (?:private|secret)|stay on the (?:line|phone)|(?:do not|don'?t) hang up|(?:do not|don'?t) call (?:the )?(?:bank|police|your family|mom|dad|parents))\b/gi,
  },
  {
    id: 'payment-untraceable',
    category: 'payment',
    title: 'Payment that is hard to reverse',
    explanation: 'Gift cards, wire transfers, and cash-style apps are how scammers get money they can keep.',
    weight: 34,
    pattern:
      /\b((?:apple|itunes|google play|steam|amazon) ?gift cards?|gift cards?|prepaid (?:debit )?cards?|wire transfer|by wire|western union|moneygram)\b/gi,
  },
  {
    id: 'payment-transfer',
    category: 'payment',
    title: 'Payment app or crypto',
    explanation: 'Zelle, Cash App, Venmo, and crypto show up in scams because the payment is hard to undo. Friends use them too, so read the rest of the message.',
    weight: 18,
    pattern: /\b(zelle|cash app|venmo|bitcoin|btc|ethereum|usdt|crypto wallet)\b/gi,
  },
  {
    id: 'credentials',
    category: 'credentials',
    title: 'Asks for a code or password',
    explanation: 'A code, password, card number, or Social Security number is enough to take over an account or steal money.',
    weight: 36,
    pattern:
      /\b(one[-\s]?time (?:code|password|pin)|verification code|security code|authentication code|2fa code|your password|your passcode|your pin|social security number|\bssn\b|seed phrase|recovery phrase|card number|\bcvv\b|routing number)\b/gi,
  },
  {
    id: 'code-relay',
    category: 'credentials',
    title: 'Asks you to read a code aloud',
    explanation: 'If someone wants the code that just arrived, they are trying to log in as you. Do not read it out or type it back.',
    weight: 24,
    pattern:
      /\b(read (?:me |us )?(?:back )?(?:the |that )?(?:verification |security |one-time )?(?:code|pin)|tell (?:me|us) the code|send (?:me |us )?the code|share (?:the |your )?code)\b/gi,
  },
  {
    id: 'prize',
    category: 'prize',
    title: 'Prize or unexpected money',
    explanation: 'Unexpected prizes, rewards, and “claim your refund” notes are a common bait. You did not enter, so you did not win.',
    weight: 28,
    pattern:
      /\b(you(?:'ve| have) won|you(?:'re| are) (?:a )?winner|lottery|unclaimed (?:funds|prize)|claim your (?:prize|reward|refund)|dear winner|selected .{0,40}?reward)\b/gi,
  },
  {
    id: 'job',
    category: 'job',
    title: 'Job that asks you to pay',
    explanation: 'Guaranteed pay, “no experience,” or buying equipment you will be reimbursed for is a hiring scam pattern.',
    weight: 30,
    pattern:
      /\b(no experience (?:needed|required)|guaranteed (?:income|pay|salary)|training fee|equipment fee|we(?:'ll| will) reimburse you|buy (?:a |an )?.{0,24}?(?:laptop|macbook|phone|chromebook)|earn \$\s?\d[\d,]*(?:\s*(?:a|per)\s*(?:day|week|hour)))\b/gi,
  },
  {
    id: 'crypto-pitch',
    category: 'crypto',
    title: 'Crypto or investment promise',
    explanation: 'Guaranteed daily returns and a stranger who will “guide” your investment are a classic setup.',
    weight: 28,
    pattern:
      /\b(double your (?:money|bitcoin|crypto)|guarantee[ds]? returns?|\d{1,3}% a day|investment desk|limited slots|account manager)\b/gi,
  },
  {
    id: 'impersonation',
    category: 'impersonation',
    title: 'Pretends to be a company or agency',
    explanation: 'The message claims to be a bank, a store, tech support, or the tax office. The name in the text is not proof.',
    weight: 20,
    pattern:
      /\b(this is the irs|internal revenue service|social security administration|apple support|microsoft support|amazon customer support|amazon support|paypal support|fraud department|bank fraud department)\b/gi,
  },
  {
    id: 'threat',
    category: 'threat',
    title: 'Threat or account lockdown',
    explanation: 'Arrest, officers at the door, or an account that is about to die is meant to scare you into paying or clicking.',
    weight: 24,
    pattern:
      /\b(you will be arrested|arrest warrant|warrant (?:is|for)|officers will|legal action|account (?:will be|has been) (?:suspended|locked|closed|terminated)|files will be (?:locked|deleted|encrypted)|suspend your social security)\b/gi,
  },
  {
    id: 'remote-tool',
    category: 'impersonation',
    title: 'Remote-control software',
    explanation: 'AnyDesk, TeamViewer, and similar tools let a stranger operate your computer. Real support does not start that way from a surprise message.',
    weight: 26,
    pattern: /\b(anydesk|teamviewer|ultraviewer|remote access software)\b/gi,
  },
  {
    id: 'grammar-phrase',
    category: 'grammar',
    title: 'Stock scam wording',
    explanation: 'Phrases like “kindly” and “dear beneficiary” are leftovers from mass scam scripts. They are a clue, not proof.',
    weight: 10,
    pattern: /\b(dear (?:beneficiary|customer|account holder)|kindly|do the needful|compliment of the day|i am contacting you)\b/gi,
  },
]

function runPattern(text: string, rule: PatternRule): FlagHit[] {
  const re = new RegExp(rule.pattern.source, rule.pattern.flags.includes('i') ? 'gi' : 'g')
  const hits: FlagHit[] = []
  let match: RegExpExecArray | null
  while ((match = re.exec(text))) {
    if (!match[0]) {
      re.lastIndex++
      continue
    }
    hits.push({
      ruleId: rule.id,
      category: rule.category,
      title: rule.title,
      explanation: rule.explanation,
      weight: rule.weight,
      start: match.index,
      end: match.index + match[0].length,
      text: match[0],
    })
    if (match.index === re.lastIndex) re.lastIndex++
  }
  return hits
}

function findNear(text: string, left: RegExp, right: RegExp, window: number): Array<{ start: number; end: number; text: string }> {
  const results: Array<{ start: number; end: number; text: string }> = []
  const lre = new RegExp(left.source, 'gi')
  let match: RegExpExecArray | null
  while ((match = lre.exec(text))) {
    const from = Math.max(0, match.index - window)
    const to = Math.min(text.length, match.index + match[0].length + window)
    const slice = text.slice(from, to)
    const rightMatch = new RegExp(right.source, 'i').exec(slice)
    if (rightMatch) {
      const start = from + Math.min(match.index - from, rightMatch.index)
      const end = from + Math.max(match.index - from + match[0].length, rightMatch.index + rightMatch[0].length)
      results.push({ start, end, text: text.slice(start, end) })
    }
    if (match.index === lre.lastIndex) lre.lastIndex++
  }
  return results
}

function deliveryHits(text: string): FlagHit[] {
  const pairs = findNear(
    text,
    /\b(usps|ups|fedex|dhl|u\.s\. postal|postal service|package|parcel)\b/i,
    /\b(on hold|held|seized|customs|re-?delivery|address problem|unable to deliver|delivery fee)\b/i,
    90,
  )
  return pairs.map((pair) => ({
    ruleId: 'delivery',
    category: 'delivery' as const,
    title: 'Delivery problem that needs action',
    explanation: 'A package that is “on hold” until you pay or tap a link is a very common text scam.',
    weight: 20,
    start: pair.start,
    end: pair.end,
    text: pair.text,
  }))
}

function bankAlertHits(text: string): FlagHit[] {
  const pairs = findNear(
    text,
    /\b(chase|wells fargo|bank of america|citibank|capital one|paypal|venmo|coinbase|cash app)\b/i,
    /\b(locked|suspended|unusual (?:sign-in|signin|activity)|verify your|confirm your (?:identity|password))\b/i,
    80,
  )
  return pairs.map((pair) => ({
    ruleId: 'bank-alert',
    category: 'impersonation' as const,
    title: 'Bank or payment alert',
    explanation: 'The message pairs a financial brand with a lock, a freeze, or a demand to verify. Check in the official app, not from this text.',
    weight: 18,
    start: pair.start,
    end: pair.end,
    text: pair.text,
  }))
}

function grammarShoutHits(text: string): FlagHit[] {
  const hits: FlagHit[] = []
  const bangs = /!{4,}/g
  let match: RegExpExecArray | null
  while ((match = bangs.exec(text))) {
    hits.push({
      ruleId: 'grammar-shout',
      category: 'grammar',
      title: 'Shouting or heavy punctuation',
      explanation: 'A pile of exclamation marks or a message in all caps is trying to overwhelm you. It is a weak clue by itself.',
      weight: 8,
      start: match.index,
      end: match.index + match[0].length,
      text: match[0],
    })
  }
  const letters = text.replace(/[^A-Za-z]/g, '')
  if (letters.length >= 30) {
    const caps = letters.replace(/[^A-Z]/g, '').length
    if (caps / letters.length >= 0.6) {
      const span = /[A-Z][A-Z\s',.]{12,}/.exec(text)
      const start = span?.index ?? 0
      const end = span ? start + span[0].length : Math.min(text.length, 48)
      hits.push({
        ruleId: 'grammar-shout',
        category: 'grammar',
        title: 'Shouting or heavy punctuation',
        explanation: 'A pile of exclamation marks or a message in all caps is trying to overwhelm you. It is a weak clue by itself.',
        weight: 8,
        start,
        end,
        text: text.slice(start, end),
      })
    }
  }
  return hits
}

function senderHits(text: string): FlagHit[] {
  const hits: FlagHit[] = []
  const seen = new Set<string>()
  const patterns: Array<{ named: boolean; re: RegExp }> = [
    {
      named: true,
      re: /([A-Za-z][A-Za-z0-9 .&'-]{0,40})\s*<\s*([A-Za-z0-9._%+-]{1,64})@([A-Za-z0-9.-]{1,253}\.[A-Za-z]{2,24})\s*>/g,
    },
    {
      named: false,
      re: /\b([A-Za-z0-9._%+-]{1,64})@([A-Za-z0-9.-]{1,253}\.[A-Za-z]{2,24})\b/g,
    },
  ]
  for (const pattern of patterns) {
    let match: RegExpExecArray | null
    while ((match = pattern.re.exec(text))) {
      const localRaw = pattern.named ? match[2] : match[1]
      const domainRaw = pattern.named ? match[3] : match[2]
      if (!domainRaw || !localRaw) continue
      const domain = domainRaw.toLowerCase()
      const full = `${localRaw}@${domainRaw}`
      const localStart = match.index + match[0].lastIndexOf(full)
      if (localStart < match.index) continue
      const key = `${domain}@${localStart}`
      if (seen.has(key)) continue
      seen.add(key)
      const before = text.slice(Math.max(0, match.index - 48), match.index)
      const display = pattern.named ? (match[1] ?? before) : before
      const mentioned = mentionBrand(display)
      const domainFlags = brandFlagsForHost(domain)
      const official = mentioned ? isOfficialHost(domain, mentioned.domains) : false
      if (domainFlags.length > 0) {
        const flag = domainFlags[0]
        hits.push({
          ruleId: 'sender-mismatch',
          category: 'sender',
          title: 'Sender does not match the name',
          explanation: flag.explanation,
          weight: 34,
          start: localStart,
          end: localStart + full.length,
          text: full,
        })
      } else if (mentioned && !official) {
        hits.push({
          ruleId: 'sender-mismatch',
          category: 'sender',
          title: 'Sender does not match the name',
          explanation: `The name mentions ${mentioned.label}, but ${domain} is not one of its official domains.`,
          weight: 28,
          start: localStart,
          end: localStart + full.length,
          text: full,
        })
      }
      if (match.index === pattern.re.lastIndex) pattern.re.lastIndex++
      if (hits.length >= 6) break
    }
  }
  return hits
}

function linkHits(text: string): FlagHit[] {
  const hits: FlagHit[] = []
  for (const found of extractUrls(text)) {
    const report = inspectLink(found.raw)
    if (!report.ok) continue
    for (const flag of report.flags) {
      hits.push({
        ruleId: `link:${flag.id}`,
        category: 'link',
        title: flag.title,
        explanation: flag.explanation,
        weight: flag.weight,
        start: found.start,
        end: found.end,
        text: found.raw,
      })
    }
  }
  return hits
}

function suppressOfficialMentions(text: string, hits: FlagHit[]): FlagHit[] {
  const lower = text.toLowerCase()
  return hits.filter((hit) => {
    if (hit.ruleId !== 'impersonation' && hit.ruleId !== 'bank-alert') return true
    const brand = mentionBrand(hit.text)
    if (!brand) return true
    return !brand.domains.some((domain) => lower.includes(domain))
  })
}

export function detectScanHits(text: string): FlagHit[] {
  const hits: FlagHit[] = []
  for (const rule of PATTERN_RULES) hits.push(...runPattern(text, rule))
  hits.push(...deliveryHits(text), ...bankAlertHits(text), ...grammarShoutHits(text), ...senderHits(text), ...linkHits(text))
  return suppressOfficialMentions(text, hits)
}

export function collectLinkReports(text: string) {
  return extractUrls(text).map((found) => inspectLink(found.raw))
}

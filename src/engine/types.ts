export type RiskLevel = 'low' | 'medium' | 'high'

export type FlagCategory =
  | 'urgency'
  | 'secrecy'
  | 'payment'
  | 'credentials'
  | 'prize'
  | 'job'
  | 'crypto'
  | 'impersonation'
  | 'threat'
  | 'delivery'
  | 'link'
  | 'sender'
  | 'grammar'

export interface FlagHit {
  ruleId: string
  category: FlagCategory
  title: string
  explanation: string
  weight: number
  start: number
  end: number
  text: string
}

export type LinkFlagId =
  | 'userinfo'
  | 'ip-host'
  | 'punycode'
  | 'lookalike'
  | 'brand-foreign'
  | 'shortener'
  | 'suspicious-tld'
  | 'excessive-subdomains'
  | 'insecure-http'
  | 'unusual-scheme'

export interface LinkFlag {
  id: LinkFlagId
  title: string
  explanation: string
  weight: number
}

export interface LinkReport {
  raw: string
  normalized: string | null
  ok: boolean
  error?: string
  protocol: string | null
  hostname: string | null
  pathname: string | null
  flags: LinkFlag[]
  score: number
  level: RiskLevel
}

export interface Analysis {
  inputLength: number
  truncated: boolean
  score: number
  level: RiskLevel
  hits: FlagHit[]
  links: LinkReport[]
  advice: string[]
  summary: string
}

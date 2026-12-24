import type { FlagCategory, FlagHit, RiskLevel } from './types'

const ADVICE: Record<FlagCategory, string> = {
  credentials:
    'Do not share a one-time code, password, or Social Security number with someone who contacted you. A real company will not ask you to read a code back.',
  payment:
    'Do not pay with gift cards, a wire, or crypto because a message told you to. Those payments are very hard to get back.',
  crypto:
    'Guaranteed crypto returns are a sales pitch. Do not send coins, and never share a wallet seed phrase.',
  prize: 'You cannot win a contest you did not enter. A prize that needs a fee first is a scam.',
  job: 'A real employer does not ask you to pay for a laptop, training, or gift cards, and does not promise pay for no work.',
  impersonation:
    'Do not use the number or link in the message. Open the official app, or type the address yourself, and ask if the alert is real.',
  link: 'Do not open the link. If you need the site, type the address you already know, or use the app you installed yourself.',
  sender:
    'The display name can say anything. Read the part after the @ sign. A bank or agency will not use a free email account or a lookalike domain.',
  secrecy:
    'Being told to stay quiet, stay on the line, or avoid your family is a control tactic. Stop and talk to someone you trust.',
  threat:
    'Threats of arrest, a lawsuit, or a locked account are a push to make you panic. Hang up and check the organization yourself.',
  urgency:
    'Real banks, delivery services, and agencies let you check later. A countdown is pressure, not proof.',
  delivery:
    'Carriers do not text you a small fee to release a package. Check tracking in the app, or on the site you typed yourself.',
  grammar:
    'Odd phrasing and shouting are clues, not proof. Use them together with the other signs.',
}

const ORDER: FlagCategory[] = [
  'credentials',
  'payment',
  'crypto',
  'prize',
  'job',
  'impersonation',
  'link',
  'sender',
  'secrecy',
  'threat',
  'urgency',
  'delivery',
  'grammar',
]

export const CATEGORY_COPY: Array<{ id: FlagCategory; title: string; plain: string }> = [
  { id: 'urgency', title: 'Urgency', plain: 'Deadlines, “act now,” and “expires tonight.”' },
  { id: 'secrecy', title: 'Secrecy', plain: 'Orders to stay on the line or not tell anyone.' },
  { id: 'threat', title: 'Threats', plain: 'Arrest, lawsuits, or an account that is about to be closed.' },
  { id: 'payment', title: 'Hard-to-reverse payment', plain: 'Gift cards, wire transfers, and similar demands.' },
  { id: 'credentials', title: 'Codes and passwords', plain: 'One-time codes, passwords, card numbers, or a Social Security number.' },
  { id: 'impersonation', title: 'Impersonation', plain: 'Pretending to be a bank, a delivery service, the tax office, or tech support.' },
  { id: 'delivery', title: 'Delivery problems', plain: 'A package “on hold” that needs a fee or a new link.' },
  { id: 'prize', title: 'Prizes and refunds', plain: 'Winnings, unexpected rewards, or a refund you must claim.' },
  { id: 'job', title: 'Too-good jobs', plain: 'Guaranteed pay, no experience, or buying equipment “we will reimburse.”' },
  { id: 'crypto', title: 'Crypto promises', plain: 'Guaranteed returns, a mystery account manager, or a seed phrase.' },
  { id: 'link', title: 'Risky links', plain: 'Shorteners, lookalike names, odd endings, IP addresses, and @ tricks.' },
  { id: 'sender', title: 'Sender mismatch', plain: 'A famous name paired with a free inbox or a fake domain.' },
  { id: 'grammar', title: 'Odd wording', plain: 'Stock scam phrases, all caps, or a pile of exclamation marks.' },
]

export function buildAdvice(hits: FlagHit[], level: RiskLevel, truncated: boolean): string[] {
  const present = new Set(hits.map((hit) => hit.category))
  const lines: string[] = []
  if (truncated) lines.push('Only the first 20,000 characters were checked.')
  if (level === 'high') {
    lines.push('Pause. Do not tap, pay, or reply until you have checked this through a channel you already trust.')
  } else if (level === 'medium') {
    lines.push('Slow down. There are some warning signs, and it is worth a minute to verify before you act.')
  } else if (hits.length === 0) {
    lines.push('No common scam pattern stood out. If money, a code, or a link shows up, confirm it with a person or app you already know.')
  } else {
    lines.push('The signals here are weak on their own. Treat them as a nudge to double-check, not as a verdict.')
  }
  for (const category of ORDER) {
    if (present.has(category)) lines.push(ADVICE[category])
  }
  if (level !== 'low') {
    lines.push('If you already sent money or a code, call your bank using the number on your card, and change the password from the official site.')
  }
  return lines.slice(0, 7)
}

export type ScenarioKind = 'delivery' | 'bank' | 'support' | 'job'

export function generateScamScenario(kind: ScenarioKind): { label: string; text: string } {
  switch (kind) {
    case 'delivery':
      return {
        label: 'SMS Delivery Trap',
        text: 'USPS ALERT: Your package is held at the warehouse due to an incomplete address. Pay the $2.95 redelivery fee within 12 hours at http://usps-redeliver-verify.xyz or it will be returned immediately.',
      }
    case 'bank':
      return {
        label: 'Urgent Bank Alert',
        text: 'FINAL NOTICE from Fraud Dept: A wire transfer of $1,840 was requested on your account. Reply with your 6-digit one-time verification code right now or click http://secure-bank-unlock.top to cancel.',
      }
    case 'support':
      return {
        label: 'Tech Support / Gift Card',
        text: 'CRITICAL SECURITY WARNING: Your computer has been compromised. Call our support desk immediately and purchase $400 in Apple gift cards to unlock your encrypted files before permanent deletion.',
      }
    case 'job':
      return {
        label: 'Remote Job Overpayment',
        text: 'Congratulations! You are hired for Remote Data Entry ($45/hr). Deposit the $2,500 check we emailed you today and send $1,900 back via Zelle or crypto to our equipment vendor right away.',
      }
  }
}

export function buildSafetyChecklist(score: number, level: string, hitTitles: string[]): string {
  const lines = [
    'Scam Radar — Personal Safety Checklist',
    'Risk Score: ' + score + '/100 (' + level + ')',
    '',
    'Red flags detected in this message:',
    ...(hitTitles.length ? hitTitles.map((t) => '  - ' + t) : ['  - No automated rule hits (still verify independently)']),
    '',
    'Immediate Safety Steps:',
    '  [ ] Do NOT click links or download attachments from the message.',
    '  [ ] Do NOT share one-time passcodes, PINs, SSN, or gift-card numbers.',
    '  [ ] Contact the organization using the official number on your card or their real website.',
    '  [ ] Block the sender and report spam/phishing in your messaging app.',
    '  [ ] If you already sent money or credentials, contact your bank and change passwords immediately.',
  ]
  return lines.join('\n')
}

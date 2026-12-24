import { describe, expect, it } from 'vitest'
import { quizItems } from '../src/data/content'
import { analyze } from '../src/engine/analyze'
import { segmentText } from '../src/engine/segment'
import { shareSummary } from '../src/engine/score'
import type { FlagHit } from '../src/engine/types'

const IRS =
  'This is the IRS. A warrant is out because of unpaid taxes. You must pay $900 in Apple gift cards within 2 hours or officers will come to your home. Stay on the line.'

function ids(text: string): string[] {
  return analyze(text).hits.map((hit) => hit.ruleId)
}

describe('message analyzer', () => {
  it('scores empty and whitespace as low with no clues', () => {
    expect(analyze('').level).toBe('low')
    expect(analyze('').score).toBe(0)
    expect(analyze('   \n\t').hits).toEqual([])
  })

  it('flags urgency and ignores letter case', () => {
    const result = analyze('Please ACT NOW before your session ends.')
    expect(ids(result.summary && 'Please ACT NOW')).toContain('urgency')
    const hit = result.hits.find((item) => item.ruleId === 'urgency')
    expect(hit).toBeTruthy()
    expect(result.hits[0] && 'Please ACT NOW'.slice(hit!.start, hit!.end).toLowerCase()).toBe('act now')
  })

  it('keeps repeated phrases from stacking the full weight', () => {
    const once = analyze('Please act now.')
    const many = analyze('Please act now. act now. act now. act now.')
    expect(many.score - once.score).toBeLessThanOrEqual(6)
    expect(many.hits.filter((hit) => hit.ruleId === 'urgency').length).toBeGreaterThan(1)
  })

  it('rates a gift-card tax threat as high and caps the score at 100', () => {
    const result = analyze(IRS)
    expect(result.level).toBe('high')
    expect(result.score).toBeLessThanOrEqual(100)
    expect(result.score).toBeGreaterThanOrEqual(55)
    expect(ids(IRS)).toEqual(expect.arrayContaining(['impersonation', 'threat', 'payment-untraceable', 'urgency', 'secrecy']))
  })

  it('flags crypto pitches, seed phrases, and remote-control tools', () => {
    const crypto = analyze(
      'Your account manager here. Deposit bitcoin to the investment desk and we guarantee returns of 4% a day. Do not tell your bank.',
    )
    expect(crypto.level).toBe('high')
    expect(ids(crypto.summary && 'bitcoin')).toBeTruthy()
    expect(analyze('Send your seed phrase to continue.').hits.some((hit) => hit.ruleId === 'credentials')).toBe(true)
    const remote = analyze('Install AnyDesk so we can fix the machine.')
    expect(remote.hits.some((hit) => hit.ruleId === 'remote-tool')).toBe(true)
    expect(remote.level).not.toBe('low')
  })

  it('treats a code read-back as high risk', () => {
    const result = analyze(
      'Chase Fraud Department: read me the verification code we just texted you. Do not tell anyone.',
    )
    expect(result.level).toBe('high')
    expect(result.hits.some((hit) => hit.ruleId === 'code-relay')).toBe(true)
    expect(result.hits.some((hit) => hit.ruleId === 'credentials')).toBe(true)
  })

  it('flags prizes, hiring scams, and delivery links', () => {
    const prize = analyze(
      'Dear winner, you were selected for a $750 Walmart reward. Kindly pay by Zelle. Act now, this expires tonight.',
    )
    expect(prize.level).toBe('high')
    expect(prize.hits.some((hit) => hit.ruleId === 'prize')).toBe(true)
    const job = analyze('No experience needed. Buy a $1,400 laptop and we will reimburse you by wire.')
    expect(job.level).not.toBe('low')
    expect(job.hits.some((hit) => hit.ruleId === 'job')).toBe(true)
    const delivery = analyze(
      'USPS: Your parcel is on hold because of an address problem. Pay within 24 hours: http://usps-redelivery.top/claim',
    )
    expect(delivery.level).toBe('high')
    expect(delivery.links[0]?.flags.some((flag) => flag.id === 'brand-foreign' || flag.id === 'suspicious-tld')).toBe(true)
  })

  it('leaves ordinary notes at low risk', () => {
    const samples = [
      'Hi Sam, your dentist appointment is Tuesday at 2pm. Reply YES to confirm. Thanks, River Dental.',
      'Running about 10 minutes late. If you get there first, grab a table. I will have a tea.',
      'I sent the rent on Zelle yesterday, thanks!',
      'Your package was delivered at 3:12 and left by the side door.',
      'Track it at https://www.ups.com/track when you have a minute.',
      'Maya Chen <maya@gmail.com> said the notes are in the shared folder.',
    ]
    for (const sample of samples) {
      const result = analyze(sample)
      expect(result.level, sample).toBe('low')
    }
  })

  it('catches a brand name on a free inbox and ignores a real company domain', () => {
    const mismatch = analyze('PayPal Service <alert@gmail.com> says the account is unusual.')
    expect(mismatch.hits.some((hit) => hit.ruleId === 'sender-mismatch')).toBe(true)
    expect(mismatch.level).not.toBe('low')
    const official = analyze('Apple Support <help@apple.com> will email the receipt tomorrow.')
    expect(official.hits.some((hit) => hit.ruleId === 'sender-mismatch')).toBe(false)
    const lookalike = analyze('Please write billing@paypa1.com about the invoice.')
    expect(lookalike.hits.some((hit) => hit.ruleId === 'sender-mismatch')).toBe(true)
  })

  it('treats stock wording and shouting as weak clues', () => {
    const kindly = analyze('Kindly review the note when you can.')
    expect(kindly.hits.some((hit) => hit.ruleId === 'grammar-phrase')).toBe(true)
    expect(kindly.level).toBe('low')
    const shout = analyze('PLEASE SEND THIS NOTE TO THE TEAM BEFORE THE MEETING STARTS TODAY')
    expect(shout.hits.some((hit) => hit.ruleId === 'grammar-shout')).toBe(true)
    expect(shout.level).toBe('low')
  })

  it('still matches curly apostrophes and zero-width breaks', () => {
    expect(analyze('Please don\u2019t tell anyone about this').hits.some((hit) => hit.ruleId === 'secrecy')).toBe(true)
    const hidden = 'Please act\u200b now'
    const hit = analyze(hidden).hits.find((item) => item.ruleId === 'urgency')
    expect(hit).toBeTruthy()
    expect(hidden.slice(hit!.start, hit!.end).replace(/\u200b/g, '')).toBe('act now')
  })

  it('uses advice that matches the clue and marks long pastes as truncated', () => {
    const advice = analyze('Pay with Apple gift cards within 2 hours.').advice.join(' ').toLowerCase()
    expect(advice).toContain('gift card')
    const huge = analyze(`${'a'.repeat(20_001)} act now`)
    expect(huge.truncated).toBe(true)
    expect(huge.advice.join(' ')).toContain('20,000')
    expect(huge.hits.some((hit) => hit.ruleId === 'urgency')).toBe(false)
  })

  it('flags a shortened link inside a message and trims trailing punctuation', () => {
    const result = analyze('See https://bit.ly/abc. for the details.')
    expect(result.level).not.toBe('low')
    expect(result.links[0]?.raw).toBe('https://bit.ly/abc')
    expect(result.links[0]?.flags.some((flag) => flag.id === 'shortener')).toBe(true)
  })

  it('rates every quiz scam above every quiz legit message', () => {
    const scams = quizItems.filter((item) => item.verdict === 'scam')
    const legits = quizItems.filter((item) => item.verdict === 'legit')
    expect(scams.length).toBeGreaterThanOrEqual(8)
    expect(legits.length).toBeGreaterThanOrEqual(8)
    for (const item of scams) {
      expect(analyze(item.text).level, item.id).not.toBe('low')
    }
    for (const item of legits) {
      expect(analyze(item.text).level, item.id).toBe('low')
    }
  })

  it('builds a share summary that leaves the message out', () => {
    const token = 'ZZ-PRIVATE-NOTE'
    const analysis = analyze(`${IRS} Reference ${token}.`)
    const summary = shareSummary(analysis)
    expect(summary).not.toContain(token)
    expect(summary.toLowerCase()).toContain('high risk')
    expect(summary).toContain('Educational aid, not a guarantee.')
    expect(summary).toContain('The original message is not included.')
  })
})

describe('highlight segments', () => {
  it('splits overlapping clues into readable pieces', () => {
    const text = 'act now'
    const hits: FlagHit[] = [
      {
        ruleId: 'a',
        category: 'urgency',
        title: 'A',
        explanation: 'First',
        weight: 10,
        start: 0,
        end: 7,
        text: 'act now',
      },
      {
        ruleId: 'b',
        category: 'urgency',
        title: 'B',
        explanation: 'Second',
        weight: 5,
        start: 4,
        end: 7,
        text: 'now',
      },
    ]
    const segments = segmentText(text, hits)
    expect(segments.map((segment) => segment.text)).toEqual(['act ', 'now'])
    expect(segments[0]?.hits.map((hit) => hit.ruleId)).toEqual(['a'])
    expect(segments[1]?.hits.map((hit) => hit.ruleId)).toEqual(['a', 'b'])
  })
})

import { buildSafetyChecklist, generateScamScenario } from '../src/engine/advice'

it('generateScamScenario and buildSafetyChecklist produce realistic flagged scenarios', () => {
  const sc = generateScamScenario('bank')
  const res = analyze(sc.text)
  expect(res.score).toBeGreaterThan(20)
  const checklist = buildSafetyChecklist(res.score, 'High', ['Urgency'])
  expect(checklist).toContain('Scam Radar')
  expect(checklist).toContain('Immediate Safety Steps')
})

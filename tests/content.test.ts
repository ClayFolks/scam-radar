import { describe, expect, it } from 'vitest'
import { guides, quizItems } from '../src/data/content'

describe('learning content', () => {
  it('includes a mixed quiz of at least 15 messages and several guides', () => {
    expect(quizItems.length).toBeGreaterThanOrEqual(15)
    expect(quizItems.some((item) => item.verdict === 'scam')).toBe(true)
    expect(quizItems.some((item) => item.verdict === 'legit')).toBe(true)
    expect(new Set(quizItems.map((item) => item.id)).size).toBe(quizItems.length)
    expect(guides.length).toBeGreaterThanOrEqual(8)
    for (const item of quizItems) {
      expect(item.text.length).toBeGreaterThan(40)
      expect(item.why.length).toBeGreaterThan(20)
      expect(item.lesson.length).toBeGreaterThan(20)
    }
  })
})

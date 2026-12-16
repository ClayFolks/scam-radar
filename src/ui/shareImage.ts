import { groupHits, levelLabel } from '../engine/score'
import type { Analysis } from '../engine/types'

interface Palette {
  bg: string
  panel: string
  ink: string
  muted: string
  pine: string
  pineInk: string
  line: string
  high: string
  medium: string
}

const PALETTES: Record<'light' | 'dark', Palette> = {
  light: {
    bg: '#efeae0',
    panel: '#fffdf8',
    ink: '#1c1915',
    muted: '#5e584e',
    pine: '#0c6b52',
    pineInk: '#f4fff9',
    line: '#e3dacb',
    high: '#9f1d1d',
    medium: '#8a4b08',
  },
  dark: {
    bg: '#121410',
    panel: '#1c201b',
    ink: '#f6f1e6',
    muted: '#c0b8a8',
    pine: '#3ddc97',
    pineInk: '#082117',
    line: '#31362e',
    high: '#ff9b90',
    medium: '#f0b429',
  },
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  }
  if (line) lines.push(line)
  return lines
}

export async function renderShareCard(analysis: Analysis, theme: 'light' | 'dark'): Promise<Blob> {
  if (document.fonts?.load) {
    await document.fonts.load('700 88px Fraunces')
    await document.fonts.load('500 32px Outfit')
  }
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1080
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Could not draw the share card')
  const color = PALETTES[theme]
  const levelColor = analysis.level === 'high' ? color.high : analysis.level === 'medium' ? color.medium : color.pine

  ctx.fillStyle = color.bg
  ctx.fillRect(0, 0, 1080, 1350)
  ctx.fillStyle = color.pine
  ctx.fillRect(0, 0, 1080, 300)
  ctx.fillStyle = color.pineInk
  ctx.font = '700 36px Outfit, sans-serif'
  ctx.fillText('SCAM RADAR', 88, 120)
  ctx.font = '500 28px Outfit, sans-serif'
  ctx.fillText('A private check. Nothing was uploaded.', 88, 172)

  ctx.beginPath()
  ctx.strokeStyle = color.pineInk
  ctx.lineWidth = 6
  ctx.arc(900, 150, 54, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(900, 150, 28, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(900, 150)
  ctx.lineTo(948, 118)
  ctx.stroke()

  ctx.fillStyle = levelColor
  ctx.font = '700 92px Fraunces, Georgia, serif'
  ctx.fillText(levelLabel(analysis.level), 88, 460)
  ctx.fillStyle = color.ink
  ctx.font = '500 36px Outfit, sans-serif'
  ctx.fillText(`${analysis.score} out of 100`, 88, 520)

  ctx.strokeStyle = color.line
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(88, 580)
  ctx.lineTo(992, 580)
  ctx.stroke()

  ctx.fillStyle = color.muted
  ctx.font = '700 22px Outfit, sans-serif'
  ctx.fillText('CLUES ON THE CARD', 88, 640)
  const titles = [...new Set(groupHits(analysis.hits).map((hit) => hit.title))].slice(0, 4)
  ctx.fillStyle = color.ink
  ctx.font = '500 36px Outfit, sans-serif'
  let y = 700
  const lines = titles.length > 0 ? titles : ['No common scam pattern stood out.']
  for (const title of lines) {
    for (const line of wrap(ctx, title, 880)) {
      ctx.fillText(line, 88, y)
      y += 50
    }
  }

  ctx.fillStyle = color.muted
  ctx.font = '500 28px Outfit, sans-serif'
  const notes = [
    'The original message is not on this card.',
    'Educational aid, not a guarantee.',
    'clayfolks.github.io/scam-radar',
  ]
  const footerY = Math.min(y + 70, 900)
  notes.forEach((note, index) => {
    ctx.fillText(note, 88, footerY + index * 44)
  })

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob((value) => resolve(value), 'image/png'))
  if (!blob) throw new Error('Could not create the image')
  return blob
}

export async function downloadShareCard(analysis: Analysis, theme: 'light' | 'dark'): Promise<string> {
  const blob = await renderShareCard(analysis, theme)
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `scam-radar-${analysis.level}-risk.png`
  document.body.append(link)
  link.click()
  link.remove()
  return url
}

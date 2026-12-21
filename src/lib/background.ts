import type { BackgroundCheck, BackgroundId } from '../types'

export interface BackgroundOption {
  id: BackgroundId
  label: string
  color: string
  hint: string
  defaultFormat: 'jpeg' | 'png'
}

export const BACKGROUNDS: BackgroundOption[] = [
  { id: 'red', label: '红底', color: '#e60012', hint: '常用证件照底色', defaultFormat: 'jpeg' },
  { id: 'blue', label: '蓝底', color: '#438edb', hint: '学历 / 考试常用', defaultFormat: 'jpeg' },
  { id: 'white', label: '白底', color: '#ffffff', hint: '签证 / 简历常用', defaultFormat: 'jpeg' },
  { id: 'transparent', label: '透明底', color: 'transparent', hint: '人物抠像 PNG', defaultFormat: 'png' },
]

export function getBackground(id: BackgroundId): BackgroundOption {
  return BACKGROUNDS.find((item) => item.id === id) ?? BACKGROUNDS[0]!
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ]
}

export function isRedPixel(r: number, g: number, b: number): boolean {
  return r >= 105 && r > g * 1.35 && r > b * 1.25 && r - g >= 32 && r - b >= 28
}

/** 沿用原项目思路：只采样照片四周，避免人物衣服颜色干扰底色判断。 */
export function inspectRedBackground(image: HTMLImageElement): BackgroundCheck {
  const max = 512
  const sourceW = image.naturalWidth || image.width
  const sourceH = image.naturalHeight || image.height
  const scale = Math.min(1, max / Math.max(sourceW, sourceH))
  const w = Math.max(1, Math.round(sourceW * scale))
  const h = Math.max(1, Math.round(sourceH * scale))
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return { isRed: false, ratio: 0 }

  ctx.drawImage(image, 0, 0, w, h)
  const pixels = ctx.getImageData(0, 0, w, h).data
  const border = Math.max(2, Math.floor(Math.min(w, h) * 0.18))
  let total = 0
  let red = 0

  for (let y = 0; y < h; y += 3) {
    for (let x = 0; x < w; x += 3) {
      if (x >= border && x < w - border && y >= border && y < h - border) continue
      const i = (y * w + x) * 4
      total += 1
      if (isRedPixel(pixels[i]!, pixels[i + 1]!, pixels[i + 2]!)) red += 1
    }
  }

  const ratio = total ? red / total : 0
  return { isRed: ratio >= 0.42, ratio }
}

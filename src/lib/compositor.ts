import type { PersonMask, RenderSettings, SizePreset, SourceImage } from '../types'
import { getBackground, hexToRgb } from './background'

const MAX_DIM = 2048

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function resolveSize(sourceW: number, sourceH: number, preset: SizePreset) {
  if (preset === 'one-inch') return { width: 295, height: 413 }
  if (preset === 'two-inch') return { width: 413, height: 579 }

  const scale = Math.min(1, MAX_DIM / Math.max(sourceW, sourceH))
  return {
    width: Math.max(1, Math.round(sourceW * scale)),
    height: Math.max(1, Math.round(sourceH * scale)),
  }
}

function sampleMask(mask: PersonMask, u: number, v: number): number {
  const x = clamp(u, 0, 1) * (mask.width - 1)
  const y = clamp(v, 0, 1) * (mask.height - 1)
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const x1 = Math.min(mask.width - 1, x0 + 1)
  const y1 = Math.min(mask.height - 1, y0 + 1)
  const dx = x - x0
  const dy = y - y0
  const top = mask.values[y0 * mask.width + x0]! * (1 - dx) + mask.values[y0 * mask.width + x1]! * dx
  const bottom = mask.values[y1 * mask.width + x0]! * (1 - dx) + mask.values[y1 * mask.width + x1]! * dx
  return top * (1 - dy) + bottom * dy
}

export function createWorkingCanvas(source: SourceImage): HTMLCanvasElement {
  const size = resolveSize(source.width, source.height, 'original')
  const canvas = document.createElement('canvas')
  canvas.width = size.width
  canvas.height = size.height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('浏览器不支持照片处理')
  ctx.drawImage(source.image, 0, 0, size.width, size.height)
  return canvas
}

/** 把原图、人像蒙版和目标底色合成为最终画布。 */
export function renderComposite(
  source: SourceImage,
  mask: PersonMask,
  settings: RenderSettings,
): HTMLCanvasElement {
  const target = resolveSize(source.width, source.height, settings.sizePreset)
  const canvas = document.createElement('canvas')
  canvas.width = target.width
  canvas.height = target.height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('浏览器不支持照片处理')

  const sampling = document.createElement('canvas')
  sampling.width = target.width
  sampling.height = target.height
  const samplingCtx = sampling.getContext('2d', { willReadFrequently: true })
  if (!samplingCtx) throw new Error('浏览器不支持照片处理')

  // cover 裁切：证件照尺寸变化时优先保持人脸比例不变形。
  const scale = Math.max(target.width / source.width, target.height / source.height)
  const cropW = target.width / scale
  const cropH = target.height / scale
  const sx = (source.width - cropW) / 2
  const sy = (source.height - cropH) / 2
  samplingCtx.drawImage(source.image, sx, sy, cropW, cropH, 0, 0, target.width, target.height)
  const pixels = samplingCtx.getImageData(0, 0, target.width, target.height)
  const data = pixels.data
  const output = ctx.createImageData(target.width, target.height)
  const out = output.data

  const background = getBackground(settings.background)
  const bg = background.id === 'transparent' ? [0, 0, 0] : hexToRgb(background.color)
  const low = clamp(settings.threshold, 0, 0.9)
  const high = Math.min(0.99, low + Math.max(0.04, settings.feather))
  const shrink = clamp(settings.edgeShrink, 0, 8) * 0.012

  for (let y = 0; y < target.height; y += 1) {
    const sourceY = sy + (y + 0.5) / scale
    for (let x = 0; x < target.width; x += 1) {
      const sourceX = sx + (x + 0.5) / scale
      const confidence = sampleMask(mask, sourceX / source.width, sourceY / source.height)
      const alpha = clamp((confidence - shrink - low) / (high - low), 0, 1)
      const i = (y * target.width + x) * 4

      if (background.id === 'transparent') {
        out[i] = data[i]!
        out[i + 1] = data[i + 1]!
        out[i + 2] = data[i + 2]!
        out[i + 3] = Math.round(alpha * 255)
      } else {
        out[i] = Math.round(data[i]! * alpha + bg[0]! * (1 - alpha))
        out[i + 1] = Math.round(data[i + 1]! * alpha + bg[1]! * (1 - alpha))
        out[i + 2] = Math.round(data[i + 2]! * alpha + bg[2]! * (1 - alpha))
        out[i + 3] = 255
      }
    }
  }

  ctx.putImageData(output, 0, 0)
  return canvas
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality = 0.92,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('结果导出失败'))),
      type,
      quality,
    )
  })
}

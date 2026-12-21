import type { PersonMask } from '../types'

// 这是从原项目提炼出来的官方 MediaPipe 打包产物，随仓库一起分发，无外部 CDN 依赖。
// @ts-expect-error vendored bundle has no TypeScript declarations
import { FilesetResolver, ImageSegmenter } from './vision_bundle.mjs'

const base = import.meta.env.BASE_URL || '/'
const TASKS_WASM = `${base}mediapipe/wasm/`
const MODEL_URL = `${base}mediapipe/models/selfie_segmenter.tflite`

let segmenterPromise: Promise<any> | null = null

async function createSegmenter(delegate: 'GPU' | 'CPU'): Promise<any> {
  const vision = await FilesetResolver.forVisionTasks(TASKS_WASM)
  return ImageSegmenter.createFromOptions(vision, {
    baseOptions: { modelAssetPath: MODEL_URL, delegate },
    runningMode: 'IMAGE',
    outputCategoryMask: true,
    outputConfidenceMasks: true,
  })
}

/** 首次调用加载本地 wasm + tflite；GPU 不可用时自动回退 CPU。 */
export function ensureSegmenter(): Promise<any> {
  if (!segmenterPromise) {
    segmenterPromise = createSegmenter('GPU').catch(() => createSegmenter('CPU'))
    segmenterPromise.catch(() => {
      segmenterPromise = null
    })
  }
  return segmenterPromise
}

/** 对人像做分割，返回归一化到 0..1 的置信度蒙版。 */
export async function segmentPerson(source: HTMLCanvasElement): Promise<PersonMask> {
  const segmenter = await ensureSegmenter()
  const result = segmenter.segment(source)
  const confidenceMasks = result?.confidenceMasks as any[] | undefined
  const categoryMask = result?.categoryMask as any | undefined
  const mask = confidenceMasks?.length
    ? confidenceMasks[confidenceMasks.length > 1 ? 1 : 0]
    : categoryMask

  if (!mask) throw new Error('人像蒙版生成失败')

  const width = Number(mask.width) || source.width
  const height = Number(mask.height) || source.height
  const raw = confidenceMasks?.length ? mask.getAsFloat32Array() : mask.getAsUint8Array()
  const values = new Float32Array(raw.length)
  for (let i = 0; i < raw.length; i += 1) {
    values[i] = confidenceMasks?.length ? Number(raw[i]) : Number(raw[i]) === 1 ? 1 : 0
  }

  confidenceMasks?.forEach((item) => item?.close?.())
  categoryMask?.close?.()

  return { values, width, height }
}

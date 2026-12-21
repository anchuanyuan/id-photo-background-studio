import { computed, onUnmounted, reactive, readonly, shallowRef, watch } from 'vue'
import type {
  BackgroundCheck,
  ModelStatus,
  OutputFormat,
  PersonMask,
  RenderSettings,
  SourceImage,
} from '../types'
import { getBackground, inspectRedBackground } from '../lib/background'
import { canvasToBlob, createWorkingCanvas, renderComposite } from '../lib/compositor'
import { ensureSegmenter, segmentPerson } from '../lib/segmenter'

const MAX_FILE_BYTES = 15 * 1024 * 1024

function loadImageFile(file: File): Promise<SourceImage> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      resolve({
        image,
        width: image.naturalWidth || image.width,
        height: image.naturalHeight || image.height,
        url,
        name: file.name,
      })
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('照片读取失败，请换一张 JPG / PNG / WebP 图片'))
    }
    image.src = url
  })
}

export function useIdPhoto() {
  const source = shallowRef<SourceImage | null>(null)
  const mask = shallowRef<PersonMask | null>(null)
  const resultCanvas = shallowRef<HTMLCanvasElement | null>(null)
  const originalUrl = shallowRef('')
  const resultUrl = shallowRef('')
  const status = shallowRef('上传一张正面人像，开始换底')
  const error = shallowRef('')
  const busy = shallowRef(false)
  const rendering = shallowRef(false)
  const modelStatus = shallowRef<ModelStatus>('idle')
  const backgroundCheck = shallowRef<BackgroundCheck>({ isRed: false, ratio: 0 })

  const settings = reactive<RenderSettings>({
    background: 'red',
    threshold: 0.18,
    feather: 0.52,
    edgeShrink: 1,
    sizePreset: 'original',
    format: 'jpeg',
  })

  const canRender = computed(() => Boolean(source.value && mask.value))
  const resultSize = computed(() => {
    if (!resultCanvas.value) return null
    return { width: resultCanvas.value.width, height: resultCanvas.value.height }
  })

  let renderToken = 0
  let loadToken = 0

  function revokeUrl(url: string) {
    if (url.startsWith('blob:')) URL.revokeObjectURL(url)
  }

  async function render() {
    if (!source.value || !mask.value) return
    const taskId = ++renderToken
    rendering.value = true
    try {
      const format: OutputFormat = settings.background === 'transparent' ? 'png' : settings.format
      const canvas = renderComposite(source.value, mask.value, settings)
      const mime = format === 'png' ? 'image/png' : 'image/jpeg'
      const blob = await canvasToBlob(canvas, mime, 0.92)
      if (taskId !== renderToken) return
      revokeUrl(resultUrl.value)
      resultCanvas.value = canvas
      resultUrl.value = URL.createObjectURL(blob)
      status.value = `已生成${getBackground(settings.background).label}照片`
    } catch (err) {
      if (taskId === renderToken) error.value = err instanceof Error ? err.message : '合成失败'
    } finally {
      if (taskId === renderToken) rendering.value = false
    }
  }

  function reset() {
    loadToken += 1
    renderToken += 1
    revokeUrl(originalUrl.value)
    revokeUrl(resultUrl.value)
    source.value = null
    mask.value = null
    resultCanvas.value = null
    originalUrl.value = ''
    resultUrl.value = ''
    backgroundCheck.value = { isRed: false, ratio: 0 }
    error.value = ''
    rendering.value = false
    status.value = '上传一张正面人像，开始换底'
  }

  async function selectFile(file: File) {
    error.value = ''
    if (!file.type.startsWith('image/')) {
      error.value = '请选择 JPG / PNG / WebP 图片'
      return
    }
    if (file.size > MAX_FILE_BYTES) {
      error.value = '图片超过 15MB，请先压缩后重试'
      return
    }

    reset()
    const taskId = ++loadToken
    busy.value = true
    try {
      status.value = '正在读取照片…'
      const loaded = await loadImageFile(file)
      if (taskId !== loadToken) {
        revokeUrl(loaded.url)
        return
      }
      source.value = loaded
      originalUrl.value = loaded.url
      backgroundCheck.value = inspectRedBackground(loaded.image)
      status.value = backgroundCheck.value.isRed
        ? '检测到原图已是红底，可直接切换其它底色'
        : '正在加载人像分割模型…'

      modelStatus.value = 'loading'
      await ensureSegmenter()
      if (taskId !== loadToken) return
      modelStatus.value = 'ready'

      status.value = '正在识别人像轮廓…'
      const working = createWorkingCanvas(loaded)
      const personMask = await segmentPerson(working)
      if (taskId !== loadToken) return
      mask.value = personMask
      await render()
    } catch (err) {
      if (taskId !== loadToken) return
      modelStatus.value = 'error'
      error.value = err instanceof Error ? err.message : '人像识别失败'
      status.value = '处理失败，请重试或换一张照片'
    } finally {
      if (taskId === loadToken) busy.value = false
    }
  }

  function updateSettings(patch: Partial<RenderSettings>) {
    Object.assign(settings, patch)
  }

  function download() {
    if (!resultCanvas.value || !source.value) return
    const format: OutputFormat = settings.background === 'transparent' ? 'png' : settings.format
    const base = source.value.name.replace(/\.[^.]+$/, '') || 'id-photo'
    const suffix = `${settings.background}-${resultCanvas.value.width}x${resultCanvas.value.height}`
    const link = document.createElement('a')
    link.href = resultUrl.value
    link.download = `${base}-${suffix}.${format === 'png' ? 'png' : 'jpg'}`
    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  async function warmup() {
    if (modelStatus.value === 'ready' || modelStatus.value === 'loading') return
    modelStatus.value = 'loading'
    try {
      await ensureSegmenter()
      modelStatus.value = 'ready'
    } catch {
      modelStatus.value = 'error'
    }
  }

  watch(
    () => [
      settings.background,
      settings.threshold,
      settings.feather,
      settings.edgeShrink,
      settings.sizePreset,
      settings.format,
    ],
    () => {
      if (canRender.value && !busy.value) void render()
    },
  )

  onUnmounted(() => {
    revokeUrl(originalUrl.value)
    revokeUrl(resultUrl.value)
  })

  return {
    settings: readonly(settings),
    source,
    mask,
    originalUrl,
    resultUrl,
    resultSize,
    status,
    error,
    busy,
    rendering,
    modelStatus,
    backgroundCheck,
    canRender,
    selectFile,
    updateSettings,
    download,
    reset,
    warmup,
  }
}

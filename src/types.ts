export type BackgroundId = 'red' | 'blue' | 'white' | 'transparent'

export type SizePreset = 'original' | 'one-inch' | 'two-inch'

export type OutputFormat = 'jpeg' | 'png'

export type ModelStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface PersonMask {
  values: Float32Array
  width: number
  height: number
}

export interface SourceImage {
  image: HTMLImageElement
  width: number
  height: number
  url: string
  name: string
}

export interface RenderSettings {
  background: BackgroundId
  threshold: number
  feather: number
  edgeShrink: number
  sizePreset: SizePreset
  format: OutputFormat
}

export interface BackgroundCheck {
  isRed: boolean
  ratio: number
}

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import type { BackgroundId, OutputFormat, RenderSettings, SizePreset } from './types'
import { useIdPhoto } from './composables/useIdPhoto'
import AdjustmentPanel from './components/AdjustmentPanel.vue'
import BackgroundPicker from './components/BackgroundPicker.vue'
import PhotoDropzone from './components/PhotoDropzone.vue'
import PreviewStage from './components/PreviewStage.vue'
import StatusBar from './components/StatusBar.vue'

const {
  settings,
  originalUrl,
  resultUrl,
  resultSize,
  status,
  error,
  busy,
  rendering,
  modelStatus,
  backgroundCheck,
  selectFile,
  updateSettings,
  download,
  reset,
  warmup,
} = useIdPhoto()

const isTransparent = computed(() => settings.background === 'transparent')

function patch<K extends keyof RenderSettings>(key: K, value: RenderSettings[K]) {
  updateSettings({ [key]: value } as Pick<RenderSettings, K>)
}

function setBackground(value: BackgroundId) {
  patch('background', value)
}

function setThreshold(value: number) {
  patch('threshold', value)
}

function setFeather(value: number) {
  patch('feather', value)
}

function setEdgeShrink(value: number) {
  patch('edgeShrink', value)
}

function setSizePreset(value: SizePreset) {
  patch('sizePreset', value)
}

function setFormat(value: OutputFormat) {
  patch('format', value)
}

onMounted(() => {
  void warmup()
})
</script>

<template>
  <div class="app-shell">
    <header class="site-header">
      <div class="header-inner">
        <div class="brand">
          <span class="brand-mark">证</span>
          <div>
            <strong>证件照换底工坊</strong>
            <small>ID Photo Background Studio</small>
          </div>
        </div>
        <span class="privacy-badge">● 本地处理 · 照片不上传</span>
      </div>
    </header>

    <main class="page">
      <section class="intro">
        <span class="eyebrow">纯前端 · 人像分割 · 一键换底</span>
        <h1>上传照片，把背景换成你要的颜色</h1>
        <p>
           从一个证件照处理场景中的「红底检测 + 自动换底」能力提炼而来。现在支持红底、蓝底、白底和透明底，
          所有识别与合成都在浏览器内完成。
        </p>
      </section>

      <div class="workspace">
        <aside class="controls">
          <section class="panel">
            <h2>1. 上传照片</h2>
            <PhotoDropzone :original-url="originalUrl" :busy="busy" @select="selectFile" @clear="reset" />
          </section>

          <section class="panel">
            <h2>2. 选择底色</h2>
            <BackgroundPicker :model-value="settings.background" @update:model-value="setBackground" />
          </section>

          <section class="panel">
            <h2>3. 边缘与尺寸</h2>
            <AdjustmentPanel
              :threshold="settings.threshold"
              :feather="settings.feather"
              :edge-shrink="settings.edgeShrink"
              :size-preset="settings.sizePreset"
              :format="settings.format"
              @update:threshold="setThreshold"
              @update:feather="setFeather"
              @update:edge-shrink="setEdgeShrink"
              @update:size-preset="setSizePreset"
              @update:format="setFormat"
            />
          </section>

          <section class="panel actions">
            <button type="button" class="primary-button" :disabled="!resultUrl" @click="download">
              下载{{ isTransparent ? '透明底 PNG' : '证件照' }}
            </button>
            <p>避免穿与底色相近的衣服；证件照请使用免冠、正面、光线均匀的照片。</p>
          </section>
        </aside>

        <section class="preview-column">
          <PreviewStage
            :original-url="originalUrl"
            :result-url="resultUrl"
            :busy="busy"
            :rendering="rendering"
            :transparent="isTransparent"
          />
          <StatusBar
            :status="status"
            :error="error"
            :model-status="modelStatus"
            :background-check="backgroundCheck"
            :result-width="resultSize?.width ?? null"
            :result-height="resultSize?.height ?? null"
          />
        </section>
      </div>
    </main>

    <footer class="site-footer">
      MediaPipe Selfie Segmenter · Vue 3 + Vite · 所有处理均在本地浏览器完成
    </footer>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.site-header {
  border-bottom: 1px solid rgba(227, 232, 242, 0.9);
  background: rgba(255, 255, 255, 0.86);
  backdrop-filter: blur(12px);
}

.header-inner,
.page,
.site-footer {
  width: min(1240px, calc(100% - 2.5rem));
  margin-inline: auto;
}

.header-inner {
  min-height: 72px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: linear-gradient(135deg, #e60012, #ff6b35);
  color: #fff;
  font-weight: 700;
}

.brand div {
  display: grid;
}

.brand strong {
  font-size: 1.02rem;
}

.brand small {
  font-size: 0.7rem;
  color: var(--muted);
  letter-spacing: 0.04em;
}

.privacy-badge {
  padding: 0.4rem 0.75rem;
  border-radius: 999px;
  background: #e8f7ee;
  color: #15803d;
  font-size: 0.75rem;
}

.page {
  flex: 1;
  padding: 3rem 0 4rem;
}

.intro {
  max-width: 760px;
  margin-bottom: 2rem;
}

.eyebrow {
  display: inline-block;
  margin-bottom: 0.75rem;
  color: var(--primary);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.intro h1 {
  margin: 0 0 0.75rem;
  font-size: clamp(1.8rem, 4vw, 2.6rem);
  line-height: 1.2;
  letter-spacing: -0.02em;
}

.intro p {
  margin: 0;
  color: var(--muted);
  line-height: 1.7;
}

.workspace {
  display: grid;
  grid-template-columns: 360px minmax(0, 1fr);
  gap: 1.25rem;
  align-items: start;
}

.controls {
  display: grid;
  gap: 1rem;
}

.panel {
  padding: 1.1rem;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: var(--panel);
  box-shadow: var(--shadow);
}

.panel h2 {
  margin: 0 0 0.9rem;
  font-size: 0.92rem;
  color: #26344b;
}

.actions {
  display: grid;
  gap: 0.65rem;
}

.actions p {
  margin: 0;
  color: var(--muted);
  font-size: 0.74rem;
  line-height: 1.6;
}

.primary-button {
  width: 100%;
  padding: 0.85rem 1rem;
  border: 0;
  border-radius: 12px;
  background: linear-gradient(100deg, #1d4ed8, #2563eb);
  color: #fff;
  font-weight: 600;
  box-shadow: 0 10px 24px rgba(29, 78, 216, 0.22);
}

.primary-button:hover:not(:disabled) {
  filter: brightness(1.05);
}

.preview-column {
  min-width: 0;
}

.site-footer {
  padding: 1.5rem 0 2rem;
  color: #96a1b3;
  font-size: 0.76rem;
  text-align: center;
}

@media (max-width: 980px) {
  .workspace {
    grid-template-columns: 1fr;
  }

  .controls {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .header-inner,
  .page,
  .site-footer {
    width: min(100% - 1.25rem, 1240px);
  }

  .privacy-badge {
    display: none;
  }

  .page {
    padding-top: 2rem;
  }

  .controls {
    grid-template-columns: 1fr;
  }
}
</style>

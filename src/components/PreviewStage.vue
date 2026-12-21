<script setup lang="ts">
defineProps<{
  originalUrl: string
  resultUrl: string
  busy: boolean
  rendering: boolean
  transparent: boolean
}>()
</script>

<template>
  <div class="preview-stage">
    <figure class="preview-card">
      <figcaption>原图</figcaption>
      <div class="canvas-area">
        <img v-if="originalUrl" :src="originalUrl" alt="原始照片" />
        <span v-else class="placeholder">等待上传</span>
      </div>
    </figure>

    <figure class="preview-card">
      <figcaption>
        <span>换底结果</span>
        <span v-if="rendering" class="rendering">更新中…</span>
      </figcaption>
      <div class="canvas-area" :class="{ 'is-transparent': transparent }">
        <img v-if="resultUrl" :src="resultUrl" alt="换底结果" />
        <span v-else class="placeholder">{{ busy ? '正在识别人像…' : '结果预览' }}</span>
      </div>
    </figure>
  </div>
</template>

<style scoped>
.preview-stage {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.preview-card {
  margin: 0;
  padding: 1rem;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: var(--panel);
  box-shadow: var(--shadow);
}

figcaption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.75rem;
  font-size: 0.86rem;
  font-weight: 600;
  color: #26344b;
}

.rendering {
  color: var(--primary);
  font-size: 0.72rem;
  font-weight: 500;
}

.canvas-area {
  min-height: 360px;
  display: grid;
  place-items: center;
  padding: 0.75rem;
  border-radius: 12px;
  background: #f2f5fa;
  overflow: hidden;
}

.canvas-area.is-transparent {
  background:
    linear-gradient(45deg, #dfe5ef 25%, transparent 25%, transparent 75%, #dfe5ef 75%),
    linear-gradient(45deg, #dfe5ef 25%, transparent 25%, transparent 75%, #dfe5ef 75%);
  background-position: 0 0, 10px 10px;
  background-size: 20px 20px;
}

.canvas-area img {
  max-width: 100%;
  max-height: 480px;
  object-fit: contain;
  border-radius: 6px;
  box-shadow: 0 8px 24px rgba(20, 32, 52, 0.12);
}

.placeholder {
  color: #9aa6b8;
  font-size: 0.86rem;
}

@media (max-width: 820px) {
  .preview-stage {
    grid-template-columns: 1fr;
  }

  .canvas-area {
    min-height: 260px;
  }
}
</style>

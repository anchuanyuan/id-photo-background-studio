<script setup lang="ts">
import { computed } from 'vue'
import type { BackgroundCheck, ModelStatus } from '../types'

const props = defineProps<{
  status: string
  error: string
  modelStatus: ModelStatus
  backgroundCheck: BackgroundCheck
  resultWidth: number | null
  resultHeight: number | null
}>()

const modelLabel = computed(() => {
  if (props.modelStatus === 'ready') return '模型已就绪'
  if (props.modelStatus === 'loading') return '模型加载中'
  if (props.modelStatus === 'error') return '模型加载失败'
  return '模型待加载'
})

const redLabel = computed(() => {
  const ratio = Math.round(props.backgroundCheck.ratio * 100)
  return props.backgroundCheck.isRed ? `原图红底 ${ratio}%` : `原图非红底 ${ratio}%`
})
</script>

<template>
  <div class="status-bar">
    <div class="status-main">
      <span class="status-dot" :class="error ? 'is-error' : 'is-ok'" />
      <span class="status-text">{{ error || status }}</span>
    </div>
    <div class="status-meta">
      <span class="chip" :class="`model-${modelStatus}`">{{ modelLabel }}</span>
      <span class="chip">{{ redLabel }}</span>
      <span v-if="resultWidth && resultHeight" class="chip">{{ resultWidth }}×{{ resultHeight }}</span>
    </div>
  </div>
</template>

<style scoped>
.status-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 1rem;
  padding: 0.85rem 1rem;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: #fff;
}

.status-main {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex: 0 0 auto;
}

.status-dot.is-ok {
  background: #16a34a;
}

.status-dot.is-error {
  background: #dc2626;
}

.status-text {
  font-size: 0.86rem;
  color: #26344b;
}

.status-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.chip {
  padding: 0.25rem 0.55rem;
  border-radius: 999px;
  background: #f1f4f9;
  color: var(--muted);
  font-size: 0.72rem;
}

.model-ready {
  background: #e8f7ee;
  color: #15803d;
}

.model-loading {
  background: #fff4e5;
  color: #b45309;
}

.model-error {
  background: #fee2e2;
  color: #b91c1c;
}
</style>

<script setup lang="ts">
import type { OutputFormat, SizePreset } from '../types'

const threshold = defineModel<number>('threshold', { default: 0.18 })
const feather = defineModel<number>('feather', { default: 0.52 })
const edgeShrink = defineModel<number>('edgeShrink', { default: 1 })
const sizePreset = defineModel<SizePreset>('sizePreset', { default: 'original' })
const format = defineModel<OutputFormat>('format', { default: 'jpeg' })

const sizeOptions: Array<{ value: SizePreset; label: string }> = [
  { value: 'original', label: '原图比例' },
  { value: 'one-inch', label: '一寸 295×413' },
  { value: 'two-inch', label: '二寸 413×579' },
]
</script>

<template>
  <div class="adjustments">
    <label class="range-field">
      <span class="range-head">
        <span>识别阈值</span>
        <b>{{ threshold.toFixed(2) }}</b>
      </span>
      <input v-model.number="threshold" type="range" min="0.05" max="0.5" step="0.01" />
      <small>调低保留更多发丝，调高减少背景残留</small>
    </label>

    <label class="range-field">
      <span class="range-head">
        <span>边缘羽化</span>
        <b>{{ feather.toFixed(2) }}</b>
      </span>
      <input v-model.number="feather" type="range" min="0.1" max="0.9" step="0.02" />
      <small>数值越大，人物与底色过渡越柔和</small>
    </label>

    <label class="range-field">
      <span class="range-head">
        <span>边缘收缩</span>
        <b>{{ edgeShrink }}</b>
      </span>
      <input v-model.number="edgeShrink" type="range" min="0" max="8" step="1" />
      <small>出现蓝边 / 白边时适当增加</small>
    </label>

    <label class="select-field">
      <span>输出尺寸</span>
      <select v-model="sizePreset">
        <option v-for="item in sizeOptions" :key="item.value" :value="item.value">{{ item.label }}</option>
      </select>
    </label>

    <div class="format-field">
      <span>导出格式</span>
      <div class="format-options">
        <label><input v-model="format" type="radio" value="jpeg" /> JPG</label>
        <label><input v-model="format" type="radio" value="png" /> PNG</label>
      </div>
      <small>透明底会自动使用 PNG 以保留 alpha 通道</small>
    </div>
  </div>
</template>

<style scoped>
.adjustments {
  display: grid;
  gap: 1.05rem;
}

.range-field,
.select-field,
.format-field {
  display: grid;
  gap: 0.35rem;
}

.range-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.86rem;
  color: #26344b;
}

.range-head b {
  color: var(--primary);
  font-variant-numeric: tabular-nums;
}

input[type='range'] {
  width: 100%;
  accent-color: var(--primary);
}

small {
  color: var(--muted);
  font-size: 0.72rem;
}

.select-field select {
  width: 100%;
  padding: 0.6rem 0.7rem;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: #fff;
  color: #26344b;
}

.format-options {
  display: flex;
  gap: 1.2rem;
}

.format-options label {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.86rem;
}
</style>

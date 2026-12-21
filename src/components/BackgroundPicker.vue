<script setup lang="ts">
import type { BackgroundId } from '../types'
import { BACKGROUNDS } from '../lib/background'

const model = defineModel<BackgroundId>({ required: true })
</script>

<template>
  <div class="background-grid" role="group" aria-label="选择证件照底色">
    <button
      v-for="item in BACKGROUNDS"
      :key="item.id"
      type="button"
      class="background-option"
      :class="{ 'is-active': model === item.id }"
      :aria-pressed="model === item.id"
      @click="model = item.id"
    >
      <span
        class="swatch"
        :class="{ 'is-transparent': item.id === 'transparent' }"
        :style="{ backgroundColor: item.color === 'transparent' ? undefined : item.color }"
      />
      <span class="option-copy">
        <strong>{{ item.label }}</strong>
        <small>{{ item.hint }}</small>
      </span>
    </button>
  </div>
</template>

<style scoped>
.background-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.65rem;
}

.background-option {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.7rem;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: #fff;
  text-align: left;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.background-option:hover {
  border-color: #a8b9d6;
}

.background-option.is-active {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(29, 78, 216, 0.1);
}

.swatch {
  flex: 0 0 auto;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  border: 1px solid rgba(20, 30, 50, 0.12);
}

.swatch.is-transparent {
  background:
    linear-gradient(45deg, #dfe5ef 25%, transparent 25%, transparent 75%, #dfe5ef 75%),
    linear-gradient(45deg, #dfe5ef 25%, transparent 25%, transparent 75%, #dfe5ef 75%);
  background-position: 0 0, 6px 6px;
  background-size: 12px 12px;
}

.option-copy {
  display: grid;
  gap: 0.1rem;
  min-width: 0;
}

.option-copy strong {
  font-size: 0.9rem;
  color: #1d293d;
}

.option-copy small {
  font-size: 0.72rem;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>

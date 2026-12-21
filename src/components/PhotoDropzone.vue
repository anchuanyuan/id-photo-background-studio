<script setup lang="ts">
import { shallowRef, useTemplateRef } from 'vue'

defineProps<{
  originalUrl: string
  busy: boolean
}>()

const emit = defineEmits<{
  select: [file: File]
  clear: []
}>()

const fileInput = useTemplateRef<HTMLInputElement>('fileInput')
const dragging = shallowRef(false)

function openPicker() {
  fileInput.value?.click()
}

function handleInput(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) emit('select', file)
  input.value = ''
}

function handleDrop(event: DragEvent) {
  dragging.value = false
  const file = event.dataTransfer?.files?.[0]
  if (file) emit('select', file)
}
</script>

<template>
  <div class="dropzone-wrap">
    <button
      type="button"
      class="dropzone"
      :class="{ 'is-dragging': dragging, 'has-image': Boolean(originalUrl) }"
      :disabled="busy"
      @click="openPicker"
      @dragover.prevent="dragging = true"
      @dragleave.prevent="dragging = false"
      @drop.prevent="handleDrop"
    >
      <img v-if="originalUrl" class="dropzone-image" :src="originalUrl" alt="原图预览" />
      <span v-else class="dropzone-empty">
        <span class="dropzone-icon">↑</span>
        <strong>{{ busy ? '正在处理…' : '点击或拖入照片' }}</strong>
        <small>支持 JPG / PNG / WebP，最大 15MB</small>
      </span>
    </button>

    <input ref="fileInput" class="visually-hidden" type="file" accept="image/*" @change="handleInput" />

    <div class="dropzone-actions">
      <button type="button" class="secondary-button" :disabled="busy" @click="openPicker">重新选择</button>
      <button type="button" class="text-button" :disabled="busy || !originalUrl" @click="emit('clear')">移除照片</button>
    </div>
  </div>
</template>

<style scoped>
.dropzone-wrap {
  display: grid;
  gap: 0.75rem;
}

.dropzone {
  width: 100%;
  min-height: 190px;
  display: grid;
  place-items: center;
  padding: 1rem;
  border: 1.5px dashed #b9c5d8;
  border-radius: 16px;
  background: #f8faff;
  color: var(--muted);
  transition: border-color 0.18s ease, background 0.18s ease, transform 0.18s ease;
  overflow: hidden;
}

.dropzone:hover,
.dropzone.is-dragging {
  border-color: var(--primary);
  background: var(--primary-soft);
  transform: translateY(-1px);
}

.dropzone.has-image {
  border-style: solid;
  background: #eef2f8;
}

.dropzone-image {
  width: 100%;
  height: 220px;
  object-fit: contain;
  border-radius: 12px;
}

.dropzone-empty {
  display: grid;
  justify-items: center;
  gap: 0.45rem;
  text-align: center;
}

.dropzone-icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: #fff;
  color: var(--primary);
  font-size: 1.5rem;
  box-shadow: 0 6px 18px rgba(29, 78, 216, 0.12);
}

.dropzone-empty strong {
  color: #26344b;
  font-size: 0.98rem;
}

.dropzone-empty small {
  font-size: 0.78rem;
}

.dropzone-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.secondary-button,
.text-button {
  border: 0;
  border-radius: 10px;
  padding: 0.55rem 0.9rem;
  font-size: 0.85rem;
}

.secondary-button {
  background: var(--primary-soft);
  color: var(--primary);
}

.text-button {
  background: transparent;
  color: var(--muted);
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>

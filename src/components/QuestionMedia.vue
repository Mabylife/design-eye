<script setup>
import { ref, watch, computed } from 'vue'
import { loadSpecimenFont } from '../lib/fonts'

const props = defineProps({
  question: { type: Object, required: true },
  picked: { type: Number, default: null },
  locked: Boolean,
})
const emit = defineEmits(['pick'])
const fontReady = ref(false)

// 依字數決定字級：全形字算 1、半形字算 0.6，讓樣張剛好撐滿寬度而不換行
const specimenSize = computed(() => {
  const t = props.question.media?.specimen || 'Hamburgefonstiv'
  const units = [...t].reduce((n, c) => n + (c.charCodeAt(0) > 0x2e80 ? 1 : 0.6), 0)
  return `min(7rem, ${(85 / Math.max(units, 1)).toFixed(1)}cqi)`
})

watch(() => props.question, async (q) => {
  if (q.type !== 'font') return
  fontReady.value = false
  await loadSpecimenFont(q.media?.font_family, q.media?.specimen || 'Hamburgefonstiv')
  fontReady.value = true
}, { immediate: true })

function state(i) {
  if (!props.locked) return null
  if (i === props.question.answer) return 'right'
  if (i === props.picked) return 'wrong'
  return null
}
</script>

<template>
  <div v-if="question.type === 'font'" class="specimen" :aria-busy="!fontReady">
    <p v-if="fontReady" class="specimen-text" :style="{ fontFamily: `'${question.media?.font_family}', serif`, fontSize: specimenSize }" lang="en">
      {{ question.media?.specimen || 'Hamburgefonstiv' }}
    </p>
    <p v-else class="specimen-loading muted">字樣載入中…</p>
  </div>

  <figure v-else-if="question.type === 'layout'" class="single">
    <img :src="question.media?.image" alt="要檢查的版面" width="800" height="600" />
  </figure>

  <div v-else-if="question.type === 'compare'" class="pair" role="group" aria-label="選出較好的設計">
    <button
      v-for="(src, i) in [question.media?.image_a, question.media?.image_b]"
      :key="i" type="button" class="pick"
      :class="[state(i), { chosen: picked === i }]"
      :disabled="locked" :aria-pressed="picked === i"
      @click="emit('pick', i)"
    >
      <img :src="src" :alt="`設計 ${'AB'[i]}`" width="800" height="600" />
      <span class="tag data">{{ 'AB'[i] }}</span>
    </button>
  </div>
</template>

<style scoped>
.specimen { min-height: 200px; display: grid; place-items: center; padding-block: var(--sp-6); border-block: 1px solid var(--rule); }
.specimen { container-type: inline-size; }
.specimen-text { line-height: 1.1; text-align: center; white-space: nowrap; animation: fade var(--dur-ui) var(--ease-out); }
.single img, .pick img { width: 100%; height: auto; background: var(--paper-sunk); outline: 1px solid var(--rule); }
.single { margin: 0; }
.pair { display: grid; gap: var(--sp-3); grid-template-columns: 1fr; justify-items: center; }
.pick img, .single img { aspect-ratio: 4 / 3; object-fit: contain; }
@media (min-width: 640px) { .pair { grid-template-columns: 1fr 1fr; } }
.pick { position: relative; display: block; width: 100%; padding: 0; border: 0; background: none; cursor: pointer; border-radius: var(--radius); transition: transform var(--dur-press) var(--ease-out); }
@media (hover: hover) { .pick:not(:disabled):hover img { outline: 2px solid var(--ink); } }
.pick:not(:disabled):active { transform: scale(0.985); }
.pick:disabled { cursor: default; }
.pick.right img { outline: 3px solid var(--ok); }
.pick.wrong img { outline: 3px solid var(--proof); }
.tag { position: absolute; top: var(--sp-3); left: var(--sp-3); min-width: 32px; height: 32px; display: grid; place-items: center; background: var(--ink); color: var(--paper); font-size: var(--fs-sm); }
.pick.right .tag { background: var(--ok); }
.pick.wrong .tag { background: var(--proof); }
/* 手機直式：兩張圖依螢幕高度縮小，A、B 與題目同時留在第一屏，不用捲動比較 */
@media (max-width: 639px) {
  .pick { width: min(100%, calc((100dvh - 250px) / 2 * 4 / 3)); }
  .single img { width: min(100%, max(200px, calc((100dvh - 440px) * 4 / 3))); margin-inline: auto; }
  .specimen { min-height: 132px; padding-block: var(--sp-4); }
}
@keyframes fade { from { opacity: 0; } }
</style>

<script setup>
import { onMounted, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { PhArrowRight, PhProjectorScreen } from '@phosphor-icons/vue'
import ProofSheet from '../components/ProofSheet.vue'
import { useQuestions } from '../stores/questions'
import { typeLabels } from '../data/seed-questions'

const qs = useQuestions()
onMounted(qs.load)
const counts = computed(() => qs.items.reduce((m, q) => ((m[q.type] = (m[q.type] || 0) + 1), m), {}))
const rows = [
  { type: 'font', text: '看一段字樣，選出它用的是哪一套字體。' },
  { type: 'layout', text: '對齊、間距、層級，指出版面哪裡出了問題。' },
  { type: 'compare', text: '兩張設計擺在一起，選出較好的那一張。' },
]
</script>

<template>
  <div class="wrap home">
    <section class="intro" aria-labelledby="h">
      <h1 id="h">設計眼力<br />比一比</h1>
      <p class="lead heti">每題 20 秒。認字體、抓版面錯誤、從兩張設計裡挑出好的那張。答完會看到每一題的解析，分數會上排行榜。</p>
      <div class="actions">
        <RouterLink to="/play" class="btn btn-primary btn-lg">開始作答 <PhArrowRight :size="20" aria-hidden="true" /></RouterLink>
        <RouterLink to="/stage" class="btn btn-lg btn-text"><PhProjectorScreen :size="20" aria-hidden="true" /> 投影排行榜</RouterLink>
      </div>
    </section>

    <ProofSheet class="specimen" as="figure" aria-label="校樣示意：一個被紅筆圈起來的「永」字">
      <svg viewBox="0 0 400 400" role="presentation">
        <text x="200" y="285" text-anchor="middle" class="glyph">永</text>
        <path class="mark" d="M118 112c40-44 150-52 196-6 44 44 34 150-14 188-50 40-150 34-188-12-36-44-32-122 6-170z" />
        <path class="mark" d="M314 106l46-48" />
        <text x="352" y="46" class="note">間距？</text>
      </svg>
      <figcaption class="data">PROOF 01 ・ 永字八法</figcaption>
    </ProofSheet>

    <section class="types" aria-labelledby="types-h">
      <h2 id="types-h">三種題型</h2>
      <dl>
        <div v-for="r in rows" :key="r.type" class="row">
          <dt>{{ typeLabels[r.type] }}</dt>
          <dd>{{ r.text }}</dd>
          <dd class="data count">{{ counts[r.type] || 0 }} 題</dd>
        </div>
      </dl>
    </section>
  </div>
</template>

<style scoped>
.home { display: grid; gap: var(--sp-8) var(--gutter); grid-template-columns: repeat(12, minmax(0, 1fr)); padding-block: var(--sp-8); }
.intro { grid-column: 1 / -1; display: grid; gap: var(--sp-5); align-content: center; }
.specimen { grid-column: 1 / -1; margin: 0; }
.types { grid-column: 1 / -1; }
@media (min-width: 900px) {
  .intro { grid-column: 1 / 7; }
  .specimen { grid-column: 8 / 13; }
}
h1 { font-size: clamp(3rem, 1.8rem + 6vw, 6rem); line-height: 1.05; letter-spacing: 0.02em; }
.lead { font-size: var(--fs-md); color: var(--ink-soft); max-width: 22em; }
.actions { display: flex; flex-wrap: wrap; gap: var(--sp-3); margin-top: var(--sp-3); }
.specimen svg { width: 100%; height: auto; display: block; }
.glyph { font-family: var(--font-display); font-weight: 900; font-size: 230px; fill: var(--ink); }
.mark { fill: none; stroke: var(--proof); stroke-width: 3; stroke-linecap: round; stroke-dasharray: 900; stroke-dashoffset: 900; animation: draw 900ms var(--ease-out) 300ms forwards; }
.note { font-family: var(--font-body); font-size: 22px; fill: var(--proof); text-anchor: end; font-weight: 700; }
figcaption { margin-top: var(--sp-4); font-size: var(--fs-xs); color: var(--ink-soft); letter-spacing: 0.08em; }
@keyframes draw { to { stroke-dashoffset: 0; } }
@media (prefers-reduced-motion: reduce) { .mark { animation: none; stroke-dashoffset: 0; } }

.types h2 { font-size: var(--fs-lg); margin-bottom: var(--sp-5); }
dl { margin: 0; border-top: 1px solid var(--ink); }
.row { display: grid; grid-template-columns: 1fr auto; gap: var(--sp-1) var(--sp-5); padding-block: var(--sp-5); border-bottom: 1px solid var(--rule); }
@media (min-width: 768px) { .row { grid-template-columns: 12rem 1fr auto; align-items: baseline; } }
dt { font-family: var(--font-display); font-weight: 700; font-size: var(--fs-md); }
dd { margin: 0; color: var(--ink-soft); }
.row dd:not(.count) { grid-column: 1 / -1; grid-row: 2; }
@media (min-width: 768px) { .row dd:not(.count) { grid-column: 2; grid-row: 1; } }
.count { font-size: var(--fs-sm); grid-column: 2; grid-row: 1; }
@media (min-width: 768px) { .count { grid-column: 3; } }
</style>

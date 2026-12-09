<script setup>
import { onMounted, computed } from 'vue'
import { RouterLink } from 'vue-router'
import QrcodeVue from 'qrcode.vue'
import { useScores } from '../stores/scores'
import { isConnected } from '../lib/supabase'

const props = defineProps({ stage: Boolean })
const scores = useScores()
onMounted(() => { scores.load(); scores.subscribe() })

const playUrl = computed(() => `${location.origin}/play`)
const displayUrl = computed(() => location.host + '/play')
const rows = computed(() => scores.top.slice(0, props.stage ? 10 : 20))
const timeFmt = new Intl.DateTimeFormat('zh-TW', { hour: '2-digit', minute: '2-digit' })
</script>

<template>
  <div class="wrap board" :class="{ stage }">
    <section v-if="stage" class="join" aria-labelledby="join-h">
      <h1 id="join-h">掃描加入<br />一起作答</h1>
      <div class="qr">
        <QrcodeVue :value="playUrl" :size="320" level="M" render-as="svg" foreground="#17150f" background="#fbfaf6" :margin="2" />
      </div>
      <p class="data url" translate="no">{{ displayUrl }}</p>
    </section>

    <section class="list" :aria-labelledby="'board-h'">
      <div class="list-head">
        <h1 v-if="!stage" id="board-h">排行榜</h1>
        <h2 v-else id="board-h">即時排行</h2>
        <p v-if="scores.live" class="live data"><span class="dot" aria-hidden="true" />即時更新中</p>
      </div>

      <ol v-if="rows.length" class="rows" role="list" aria-live="polite">
        <li v-for="(r, i) in rows" :key="r.id" class="row">
          <span class="rank data" :class="i < 3 ? `top r${i + 1}` : null">{{ i + 1 }}</span>
          <span class="name">{{ r.nickname }}</span>
          <span class="meta data muted">{{ r.correct }}/{{ r.total }}・{{ timeFmt.format(new Date(r.created_at)) }}</span>
          <span class="score num">{{ r.score }}</span>
        </li>
      </ol>
      <div v-else class="empty">
        <p>還沒有人作答。</p>
        <p class="muted">{{ isConnected ? '第一個完成的人會出現在這裡。' : '尚未連接資料庫，排行榜只會顯示這個分頁裡的成績。' }}</p>
        <RouterLink v-if="!stage" to="/play" class="btn btn-primary">開始作答</RouterLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.board { padding-block: var(--sp-7) var(--sp-8); max-width: 880px; }
.board.stage { max-width: none; min-height: 100dvh; display: grid; gap: var(--sp-8); align-items: center; padding-block: var(--sp-7); grid-template-columns: 1fr; }
@media (min-width: 1000px) { .board.stage { grid-template-columns: minmax(320px, 5fr) 7fr; padding-inline: var(--sp-8); } }

.join { display: grid; gap: var(--sp-5); justify-items: start; }
.join h1 { font-size: clamp(2.5rem, 1rem + 4vw, 4.5rem); line-height: 1.1; }
.qr { background: #fbfaf6; padding: var(--sp-4); box-shadow: var(--lift); width: min(100%, 360px); }
.qr :deep(svg) { width: 100%; height: auto; display: block; }
.url { font-size: var(--fs-md); }

.list-head { display: flex; align-items: baseline; justify-content: space-between; padding-bottom: var(--sp-4); border-bottom: 1px solid var(--ink); }
.list-head h1 { font-size: var(--fs-xl); }
.list-head h2 { font-size: var(--fs-lg); }
.live { display: inline-flex; align-items: center; gap: var(--sp-2); font-size: var(--fs-xs); color: var(--ink-soft); font-family: var(--font-body); }
.dot { width: 8px; height: 8px; border-radius: 50%; background: var(--proof); animation: pulse 1.6s ease-in-out infinite; }
@keyframes pulse { 50% { opacity: 0.3; } }

.rows { list-style: none; margin: 0; padding: 0; }
.row { display: grid; grid-template-columns: 2.5rem minmax(0, 1fr) auto; grid-template-areas: "rank name score" "rank meta score"; column-gap: var(--sp-4); align-items: center; padding-block: var(--sp-3); border-bottom: 1px solid var(--rule); animation: in var(--dur-ui) var(--ease-out); }
@media (min-width: 640px) { .row { grid-template-columns: 2.5rem minmax(0, 1fr) auto 6rem; grid-template-areas: "rank name meta score"; } }
@keyframes in { from { opacity: 0; } }
.rank { grid-area: rank; width: 32px; height: 32px; display: grid; place-items: center; font-size: var(--fs-sm); }
.rank.top { font-weight: 500; }
.rank.r1 { background: var(--c); color: var(--ink); }
.rank.r2 { background: var(--m); color: #fff; }
.rank.r3 { background: var(--y); color: var(--ink); }
.name { grid-area: name; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.meta { grid-area: meta; font-size: var(--fs-xs); }
.score { grid-area: score; font-family: var(--font-figure); font-size: var(--fs-lg); text-align: right; line-height: 1; }
.stage .row { padding-block: var(--sp-4); }
.stage .name { font-size: var(--fs-md); }
.stage .score { font-size: 2.5rem; }

.empty { display: grid; gap: var(--sp-2); justify-items: start; padding-block: var(--sp-7); }
.empty p:first-child { font-family: var(--font-display); font-weight: 700; font-size: var(--fs-md); }
.empty .btn { margin-top: var(--sp-3); }
</style>

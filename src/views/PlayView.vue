<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { useIntervalFn, useEventListener, useLocalStorage } from '@vueuse/core'
import { PhCheck, PhX, PhArrowCounterClockwise, PhClock } from '@phosphor-icons/vue'
import { focusMode } from '../lib/ui'
import ProofSheet from '../components/ProofSheet.vue'
import QuestionMedia from '../components/QuestionMedia.vue'
import { useQuestions } from '../stores/questions'
import { useScores } from '../stores/scores'
import { typeLabels } from '../data/seed-questions'

const SECONDS = 20
const MAX_QUESTIONS = 10

const qs = useQuestions()
const scores = useScores()
onMounted(() => { qs.load(); qs.subscribe() })

const phase = ref('name') // name | quiz | result
const nickname = useLocalStorage('de-nickname', '')
const nameError = ref('')
const nameInput = ref(null)

const deck = ref([])
const index = ref(0)
const answers = ref([]) // { picked, correct, timeLeft, points }
const picked = ref(null)
const locked = ref(false)
const timeLeft = ref(SECONDS)
const submitState = ref('idle') // idle | saving | saved | error
const sheetKey = ref(0)
const nextBtn = ref(null)
const feedbackEl = ref(null)

const current = computed(() => deck.value[index.value])
const total = computed(() => answers.value.reduce((s, a) => s + a.points, 0))
const correctCount = computed(() => answers.value.filter((a) => a.correct).length)
const isLast = computed(() => index.value === deck.value.length - 1)
const urgent = computed(() => !locked.value && timeLeft.value <= 5)

const timer = useIntervalFn(() => {
  timeLeft.value = Math.max(0, +(timeLeft.value - 0.1).toFixed(1))
  if (timeLeft.value === 0) choose(null)
}, 100, { immediate: false })

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

function start() {
  const name = nickname.value.trim()
  if (!name) { nameError.value = '請輸入暱稱，排行榜會顯示這個名字。'; nameInput.value?.focus(); return }
  if (name.length > 16) { nameError.value = `暱稱最多 16 個字，目前 ${name.length} 個。`; nameInput.value?.focus(); return }
  nameError.value = ''
  nickname.value = name
  // 三種題型輪流出，避免一輪剛好抽不到某一類
  const byType = ['font', 'layout', 'compare'].map((t) => shuffle(qs.items.filter((q) => q.type === t)))
  const mixed = []
  while (byType.some((g) => g.length)) for (const g of shuffle(byType)) if (g.length) mixed.push(g.pop())
  deck.value = mixed.slice(0, MAX_QUESTIONS)
  index.value = 0
  answers.value = []
  submitState.value = 'idle'
  phase.value = 'quiz'
  beginQuestion()
}

const quizTop = ref(null)

function beginQuestion() {
  // 換題時回到題目頂端（上一題作答後可能捲到解析）
  nextTick(() => {
    const top = quizTop.value?.getBoundingClientRect().top
    if (top !== undefined && top < 0) quizTop.value.scrollIntoView({ block: 'start' })
  })
  picked.value = null
  locked.value = false
  timeLeft.value = SECONDS
  sheetKey.value++
  timer.resume()
}

function choose(i) {
  if (locked.value) return
  timer.pause()
  locked.value = true
  picked.value = i
  const correct = i === current.value.answer
  const points = correct ? 100 + Math.round(timeLeft.value) * 5 : 0
  answers.value.push({ picked: i, correct, timeLeft: timeLeft.value, points })
  nextTick(() => {
    // 手機上解析在畫面下方，作答後捲到看得見；focus 不捲動，避免畫面跳兩次
    nextBtn.value?.focus({ preventScroll: true })
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    feedbackEl.value?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' })
  })
}

async function next() {
  if (!isLast.value) { index.value++; beginQuestion(); return }
  phase.value = 'result'
  await submit()
}

async function submit() {
  submitState.value = 'saving'
  try {
    await scores.submit({ nickname: nickname.value, score: total.value, correct: correctCount.value, total: deck.value.length })
    submitState.value = 'saved'
  } catch {
    submitState.value = 'error'
  }
}

// 鍵盤：1–4 選答案（比較題也可按 A、B），Enter 下一題
useEventListener('keydown', (e) => {
  if (phase.value !== 'quiz' || e.metaKey || e.ctrlKey || e.altKey) return
  if (!locked.value) {
    const n = current.value.type === 'compare' ? { a: 0, b: 1, 1: 0, 2: 1 }[e.key.toLowerCase()] : Number(e.key) - 1
    if (n >= 0 && n < current.value.options.length) { e.preventDefault(); choose(n) }
  }
})

watch(phase, (p) => {
  if (p !== 'quiz') timer.pause()
  focusMode.value = p === 'quiz'
})
onUnmounted(() => { timer.pause(); focusMode.value = false })

const verdict = computed(() => {
  const r = correctCount.value / Math.max(1, deck.value.length)
  if (r === 1) return '全部答對。'
  if (r >= 0.7) return '答對大部分，看一下答錯那幾題的解析。'
  if (r >= 0.4) return '答對一半左右，細節還會漏看。'
  return '先看完下面的解析，再玩一次。'
})
</script>

<template>
  <div class="wrap play">
    <!-- 1. 輸入暱稱 -->
    <section v-if="phase === 'name'" class="start" aria-labelledby="start-h">
      <h1 id="start-h">準備好了嗎？</h1>
      <p class="muted heti">共 {{ Math.min(MAX_QUESTIONS, qs.items.length) }} 題，每題 {{ SECONDS }} 秒。答對得 100 分，剩下的秒數每秒再加 5 分。</p>
      <form class="name-form" novalidate @submit.prevent="start">
        <div class="field">
          <label for="nick">暱稱</label>
          <input
            id="nick" ref="nameInput" v-model="nickname" class="input" name="nickname" autocomplete="nickname"
            spellcheck="false" placeholder="例如：校對員小王…" maxlength="24"
            :aria-invalid="Boolean(nameError)" aria-describedby="nick-msg"
          />
          <p id="nick-msg" :class="nameError ? 'field-error' : 'field-hint'" aria-live="polite">{{ nameError || '最多 16 個字，會顯示在排行榜上。' }}</p>
        </div>
        <button class="btn btn-primary btn-lg" type="submit" :disabled="qs.loading || !qs.items.length">
          {{ qs.loading ? '題目載入中…' : '開始作答' }}
        </button>
        <p v-if="!qs.loading && !qs.items.length" class="field-error">題庫目前是空的，請先到題庫管理新增題目。</p>
      </form>
    </section>

    <!-- 2. 作答 -->
    <section v-else-if="phase === 'quiz' && current" ref="quizTop" class="quiz" aria-labelledby="q-prompt">
      <div class="status">
        <p class="data progress"><span class="sr-only">第</span>{{ String(index + 1).padStart(2, '0') }}<span aria-hidden="true"> / </span><span class="sr-only">題，共</span>{{ String(deck.length).padStart(2, '0') }}<span class="sr-only">題</span></p>
        <p class="type">{{ typeLabels[current.type] }}</p>
        <p class="data clock" :class="{ urgent }" role="timer" :aria-label="`剩下 ${Math.ceil(timeLeft)} 秒`">
          <PhClock :size="18" aria-hidden="true" />{{ Math.ceil(timeLeft) }}s
        </p>
      </div>
      <div class="timebar" :class="{ urgent }" aria-hidden="true"><span :style="{ transform: `scaleX(${timeLeft / SECONDS})` }" /></div>

      <ProofSheet :key="sheetKey" class="sheet-in">
        <h1 id="q-prompt" class="prompt">{{ current.prompt }}</h1>
        <QuestionMedia :question="current" :picked="picked" :locked="locked" @pick="choose" />

        <ol v-if="current.type !== 'compare'" class="options" role="list">
          <li v-for="(opt, i) in current.options" :key="i">
            <button
              type="button" class="option"
              :class="{ right: locked && i === current.answer, wrong: locked && i === picked && i !== current.answer }"
              :disabled="locked" :aria-pressed="picked === i" @click="choose(i)"
            >
              <span class="key data" aria-hidden="true">{{ i + 1 }}</span>
              <span class="label">{{ opt }}</span>
              <PhCheck v-if="locked && i === current.answer" :size="20" weight="bold" aria-hidden="true" />
              <PhX v-else-if="locked && i === picked" :size="20" weight="bold" aria-hidden="true" />
            </button>
          </li>
        </ol>

        <div v-if="locked" ref="feedbackEl" class="feedback" role="status" aria-live="polite">
          <p class="stamp" :class="answers.at(-1).correct ? 'is-ok' : picked === null ? 'is-late' : 'is-no'">
            <template v-if="answers.at(-1).correct"><PhCheck :size="22" weight="bold" aria-hidden="true" />正確 +{{ answers.at(-1).points }}</template>
            <template v-else-if="picked === null"><PhClock :size="22" weight="bold" aria-hidden="true" />時間到</template>
            <template v-else><PhX :size="22" weight="bold" aria-hidden="true" />答錯</template>
          </p>
          <p class="explain heti">{{ current.explanation }}</p>
          <button ref="nextBtn" class="btn btn-primary" type="button" @click="next">
            {{ isLast ? '看結果' : '下一題' }}
          </button>
        </div>
      </ProofSheet>
    </section>

    <!-- 3. 結果 -->
    <section v-else-if="phase === 'result'" class="result" aria-labelledby="r-h">
      <div class="score-block">
        <h1 id="r-h" class="sr-only">作答結果</h1>
        <p class="score num" aria-label="總分">{{ total }}</p>
        <p class="score-meta"><span class="data">{{ correctCount }} / {{ deck.length }}</span> 題答對・{{ nickname }}</p>
        <p class="verdict">{{ verdict }}</p>
        <p class="save-state" role="status" aria-live="polite">
          <template v-if="submitState === 'saving'">分數送出中…</template>
          <template v-else-if="submitState === 'saved'">分數已記錄到排行榜。</template>
          <template v-else-if="submitState === 'error'">
            <span class="field-error">分數沒有送出成功。</span>
            <button class="btn btn-text" type="button" @click="submit">重新送出</button>
          </template>
        </p>
        <div class="actions">
          <button class="btn btn-primary" type="button" @click="start"><PhArrowCounterClockwise :size="18" aria-hidden="true" />再玩一次</button>
          <RouterLink to="/board" class="btn">看排行榜</RouterLink>
        </div>
      </div>

      <section class="review" aria-labelledby="rv-h">
        <h2 id="rv-h">逐題解析</h2>
        <ol role="list">
          <li v-for="(q, i) in deck" :key="q.id" class="review-item">
            <p class="ri-head">
              <span class="data">{{ String(i + 1).padStart(2, '0') }}</span>
              <span class="mark" :class="answers[i].correct ? 'is-ok' : 'is-no'">
                <PhCheck v-if="answers[i].correct" :size="16" weight="bold" aria-hidden="true" /><PhX v-else :size="16" weight="bold" aria-hidden="true" />
                {{ answers[i].correct ? '答對' : answers[i].picked === null ? '時間到' : '答錯' }}
              </span>
              <span class="muted">{{ typeLabels[q.type] }}</span>
            </p>
            <p class="ri-prompt">{{ q.prompt }}</p>
            <p class="ri-answer">
              正確答案：<strong>{{ q.options[q.answer] }}</strong>
              <template v-if="!answers[i].correct && answers[i].picked !== null">，你選了 <s>{{ q.options[answers[i].picked] }}</s></template>
            </p>
            <p class="heti muted">{{ q.explanation }}</p>
          </li>
        </ol>
      </section>
    </section>
  </div>
</template>

<style scoped>
.play { padding-block: var(--sp-7) var(--sp-8); }

.start { max-width: 34rem; display: grid; gap: var(--sp-5); padding-block: var(--sp-6); }
.start h1 { font-size: var(--fs-xl); }
.name-form { display: grid; gap: var(--sp-5); justify-items: start; }
.name-form .field { width: 100%; }

.quiz { max-width: 880px; margin-inline: auto; scroll-margin-top: var(--sp-3); }
.status { display: flex; align-items: baseline; gap: var(--sp-4); }
.progress { font-size: var(--fs-sm); }
.type { font-weight: 700; font-size: var(--fs-sm); }
.clock { margin-left: auto; display: inline-flex; align-items: center; gap: var(--sp-1); font-size: var(--fs-md); font-weight: 500; transition: color var(--dur-ui) ease; }
.clock.urgent { color: var(--proof); }
.timebar { height: 3px; background: var(--rule); margin-block: var(--sp-3) var(--sp-6); overflow: hidden; }
.timebar span { display: block; height: 100%; background: var(--ink); transform-origin: left; transition: transform 100ms linear; }
.timebar.urgent span { background: var(--proof); }

.sheet-in { animation: sheet var(--dur-ui) var(--ease-out); display: grid; gap: var(--sp-5); }
@keyframes sheet { from { opacity: 0; translate: 0 8px; } }
.prompt { font-size: var(--fs-md); font-weight: 700; text-wrap: pretty; }

.options { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--sp-2); grid-template-columns: 1fr; }
@media (min-width: 640px) { .options { grid-template-columns: 1fr 1fr; } }
.option {
  width: 100%; min-height: 56px; display: flex; align-items: center; gap: var(--sp-3);
  padding: var(--sp-2) var(--sp-4); text-align: left; cursor: pointer;
  background: var(--paper); border: 1px solid var(--rule-strong); border-radius: var(--radius);
  transition: border-color var(--dur-ui) ease, background-color var(--dur-ui) ease, transform var(--dur-press) var(--ease-out);
}
@media (hover: hover) { .option:not(:disabled):hover { border-color: var(--ink); background: var(--paper-sunk); } }
.option:not(:disabled):active { transform: scale(0.98); }
.option:disabled { cursor: default; color: var(--ink-soft); }
.option .key { width: 24px; height: 24px; display: grid; place-items: center; border: 1px solid currentColor; font-size: var(--fs-xs); flex-shrink: 0; }
.option .label { flex: 1; min-width: 0; position: relative; }
.option.right { border-color: var(--ok); background: var(--ok-tint); color: var(--ok); font-weight: 700; }
.option.wrong { border-color: var(--proof); background: var(--proof-tint); color: var(--proof); animation: shake 260ms var(--ease-out); }
.option.wrong .label::after { content: ""; position: absolute; left: 0; right: 0; top: 52%; height: 2px; background: var(--proof); transform-origin: left; animation: strike 260ms var(--ease-out) both; }
@keyframes shake { 25% { translate: -3px 0; } 50% { translate: 3px 0; } 75% { translate: -2px 0; } }
@keyframes strike { from { transform: scaleX(0); } }
.hint { font-size: var(--fs-sm); }

.feedback { scroll-margin-bottom: var(--sp-5); display: grid; gap: var(--sp-4); justify-items: start; padding-top: var(--sp-5); border-top: 1px solid var(--rule); }
.stamp { display: inline-flex; align-items: center; gap: var(--sp-2); padding: var(--sp-1) var(--sp-3); border: 2px solid currentColor; font-weight: 700; font-size: var(--fs-md); letter-spacing: 0.08em; transform-origin: center; animation: stamp var(--dur-feedback) var(--ease-out); }
.stamp.is-ok { color: var(--ok); rotate: -2deg; }
.stamp.is-no, .stamp.is-late { color: var(--proof); rotate: 1.5deg; }
@keyframes stamp { from { opacity: 0; scale: 1.12; } }

.result { display: grid; gap: var(--sp-8); }
@media (min-width: 900px) { .result { grid-template-columns: 5fr 7fr; gap: var(--gutter); align-items: start; } .score-block { position: sticky; top: var(--sp-6); } }
.score-block { display: grid; gap: var(--sp-3); justify-items: start; }
.score { font-family: var(--font-figure); font-size: clamp(6rem, 3rem + 12vw, 10rem); line-height: 0.9; letter-spacing: -0.02em; }
.score-meta { font-size: var(--fs-md); }
.verdict { font-family: var(--font-display); font-weight: 700; font-size: var(--fs-lg); text-wrap: balance; line-height: 1.4; }
.save-state { font-size: var(--fs-sm); color: var(--ink-soft); min-height: 1.75em; display: flex; align-items: center; gap: var(--sp-2); }
.actions { display: flex; flex-wrap: wrap; gap: var(--sp-3); margin-top: var(--sp-3); }

.review h2 { font-size: var(--fs-lg); padding-bottom: var(--sp-4); border-bottom: 1px solid var(--ink); }
.review ol { list-style: none; margin: 0; padding: 0; }
.review-item { display: grid; gap: var(--sp-2); padding-block: var(--sp-5); border-bottom: 1px solid var(--rule); }
.ri-head { display: flex; align-items: center; gap: var(--sp-3); font-size: var(--fs-sm); }
.mark { display: inline-flex; align-items: center; gap: var(--sp-1); font-weight: 700; }
.mark.is-ok { color: var(--ok); }
.mark.is-no { color: var(--proof); }
.ri-prompt { font-weight: 700; }
.ri-answer s { text-decoration-color: var(--proof); text-decoration-thickness: 2px; }
/* 手機：題目、圖與全部選項盡量留在第一屏 */
@media (max-width: 599px) {
  .play { padding-block: var(--sp-4) var(--sp-7); }
  .timebar { margin-block: var(--sp-2) var(--sp-4); }
  .sheet-in { gap: var(--sp-4); }
  .options { gap: 6px; }
  .option { min-height: 48px; padding-block: var(--sp-1); }
}
</style>

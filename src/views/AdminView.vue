<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  DialogRoot, DialogPortal, DialogOverlay, DialogContent, DialogTitle, DialogDescription,
  AlertDialogRoot, AlertDialogPortal, AlertDialogOverlay, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogCancel, AlertDialogAction,
  ToastRoot, ToastTitle,
} from 'reka-ui'
import { PhPlus, PhPencilSimple, PhTrash, PhCheckCircle, PhWarningCircle, PhEye, PhEyeSlash, PhLockSimple } from '@phosphor-icons/vue'
import AdminLogin from '../components/AdminLogin.vue'
import { useAdmin } from '../stores/admin'
import { useScores } from '../stores/scores'
import QuestionForm from '../components/QuestionForm.vue'
import { useQuestions } from '../stores/questions'
import { typeLabels } from '../data/seed-questions'
import { isConnected } from '../lib/supabase'

const qs = useQuestions()
const admin = useAdmin()
const scores = useScores()
// 展示後台時答案預設遮住，按「顯示答案」才看得到；每次進入頁面都重新遮住
const reveal = ref(false)
const clearOpen = ref(false)
const route = useRoute()
const router = useRouter()
onMounted(() => { qs.load(); qs.subscribe() })

// 篩選狀態放在網址上，可以直接分享連結
const filter = computed({
  get: () => (typeLabels[route.query.type] ? route.query.type : 'all'),
  set: (v) => router.replace({ query: v === 'all' ? {} : { type: v } }),
})
const list = computed(() => (filter.value === 'all' ? qs.items : qs.items.filter((q) => q.type === filter.value)))
const countOf = (t) => (t === 'all' ? qs.items.length : qs.items.filter((q) => q.type === t).length)

const editing = ref(null) // null 關閉；{} 新增；question 編輯
const formOpen = computed({ get: () => editing.value !== null, set: (v) => { if (!v) editing.value = null } })
const saving = ref(false)
const toDelete = ref(null) // 要刪的題目；對話框關閉時不清空，避免確認鍵讀到 null
const deleteOpen = ref(false)
const toast = ref({ open: false, text: '', error: false })

function notify(text, error = false) {
  toast.value = { open: false, text, error }
  requestAnimationFrame(() => { toast.value.open = true })
}

async function onSubmit(q) {
  saving.value = true
  try {
    await qs.save(q)
    notify(q.id ? '已儲存變更。' : '已新增題目。')
    editing.value = null
  } catch (e) {
    notify(`儲存失敗：${e.message}`, true)
  } finally {
    saving.value = false
  }
}

async function confirmClear() {
  clearOpen.value = false
  try {
    await scores.clear()
    notify('已清空排行榜。')
  } catch (e) {
    notify(`清空失敗：${e.message}`, true)
  }
}

async function confirmDelete() {
  const q = toDelete.value
  deleteOpen.value = false
  if (!q) return
  try {
    await qs.remove(q.id)
    notify('已刪除題目。')
  } catch (e) {
    notify(`刪除失敗：${e.message}`, true)
  }
}
</script>

<template>
  <div v-if="!admin.unlocked" class="wrap"><AdminLogin /></div>
  <div v-else class="wrap admin">
    <div class="head">
      <h1>題庫管理</h1>
      <div class="head-actions">
        <button class="btn btn-text" type="button" :aria-pressed="reveal" @click="reveal = !reveal">
          <PhEyeSlash v-if="reveal" :size="18" aria-hidden="true" /><PhEye v-else :size="18" aria-hidden="true" />{{ reveal ? '隱藏答案' : '顯示答案' }}
        </button>
        <button class="btn btn-text" type="button" @click="admin.lock()"><PhLockSimple :size="18" aria-hidden="true" />登出</button>
        <button class="btn btn-primary" type="button" @click="editing = {}"><PhPlus :size="18" aria-hidden="true" />新增題目</button>
      </div>
    </div>

    <p v-if="!isConnected" class="warn" role="note"><PhWarningCircle :size="18" aria-hidden="true" />尚未連接資料庫，這裡的變更重新整理後就會消失。</p>

    <nav class="tabs" aria-label="依題型篩選">
      <button
        v-for="t in ['all', 'font', 'layout', 'compare']" :key="t" type="button" class="tab"
        :aria-current="filter === t ? 'true' : undefined" @click="filter = t"
      >
        {{ t === 'all' ? '全部' : typeLabels[t] }} <span class="data">{{ countOf(t) }}</span>
      </button>
    </nav>

    <p v-if="qs.error" class="field-error" role="alert">讀取題庫失敗：{{ qs.error }}</p>
    <div v-else-if="qs.loading && !qs.items.length" class="skeleton" aria-busy="true"><span v-for="n in 4" :key="n" /></div>
    <div v-else-if="!list.length" class="empty">
      <p>這一類還沒有題目。</p>
      <button class="btn" type="button" @click="editing = {}">新增第一題</button>
    </div>
    <table v-else class="table">
      <thead>
        <tr><th scope="col">題目</th><th scope="col">題型</th><th scope="col">正確答案</th><th scope="col">出題人</th><th scope="col"><span class="sr-only">操作</span></th></tr>
      </thead>
      <tbody>
        <tr v-for="q in list" :key="q.id">
          <td class="t-prompt">{{ q.prompt }}</td>
          <td data-label="題型">{{ typeLabels[q.type] }}</td>
          <td data-label="答案"><span v-if="reveal">{{ q.options[q.answer] }}</span><span v-else class="masked" aria-label="答案已隱藏" role="img" /></td>
          <td data-label="出題">{{ q.author }}</td>
          <td class="t-actions">
            <button class="btn btn-icon btn-text" type="button" :aria-label="`編輯第 ${list.indexOf(q) + 1} 題：${q.prompt}`" @click="editing = q"><PhPencilSimple :size="18" /></button>
            <button class="btn btn-icon btn-text del" type="button" :aria-label="`刪除第 ${list.indexOf(q) + 1} 題：${q.prompt}`" @click="toDelete = q; deleteOpen = true"><PhTrash :size="18" /></button>
          </td>
        </tr>
      </tbody>
    </table>

    <DialogRoot v-model:open="formOpen">
      <DialogPortal>
        <DialogOverlay class="overlay" />
        <DialogContent class="dialog" @escape-key-down="(e) => saving && e.preventDefault()">
          <DialogTitle>{{ editing?.id ? '編輯題目' : '新增題目' }}</DialogTitle>
          <DialogDescription class="sr-only">所有欄位都要填。</DialogDescription>
          <QuestionForm v-if="editing" :key="editing.id || 'new'" v-model:reveal="reveal" :initial="editing.id ? editing : null" :saving="saving" @submit="onSubmit" @cancel="editing = null" />
        </DialogContent>
      </DialogPortal>
    </DialogRoot>

    <AlertDialogRoot v-model:open="deleteOpen">
      <AlertDialogPortal>
        <AlertDialogOverlay class="overlay" />
        <AlertDialogContent class="dialog dialog-sm">
          <AlertDialogTitle>刪除這一題？</AlertDialogTitle>
          <AlertDialogDescription class="muted">「{{ toDelete?.prompt }}」會從題庫移除，無法復原。</AlertDialogDescription>
          <div class="confirm">
            <AlertDialogCancel class="btn btn-text">取消</AlertDialogCancel>
            <AlertDialogAction class="btn btn-solid-danger" @click="confirmDelete"><PhTrash :size="18" aria-hidden="true" />刪除</AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialogPortal>
    </AlertDialogRoot>

    <section class="danger-zone" aria-labelledby="dz-h">
      <h2 id="dz-h">排行榜</h2>
      <p class="muted">報告前清掉測試成績。題庫不受影響。</p>
      <button class="btn btn-danger" type="button" @click="clearOpen = true"><PhTrash :size="18" aria-hidden="true" />清空排行榜</button>
    </section>

    <AlertDialogRoot v-model:open="clearOpen">
      <AlertDialogPortal>
        <AlertDialogOverlay class="overlay" />
        <AlertDialogContent class="dialog dialog-sm">
          <AlertDialogTitle>清空排行榜？</AlertDialogTitle>
          <AlertDialogDescription class="muted">所有成績都會刪除，無法復原。</AlertDialogDescription>
          <div class="confirm">
            <AlertDialogCancel class="btn btn-text">取消</AlertDialogCancel>
            <AlertDialogAction class="btn btn-solid-danger" @click="confirmClear">清空</AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialogPortal>
    </AlertDialogRoot>

    <ToastRoot v-model:open="toast.open" class="toast" :class="{ 'is-error': toast.error }">
      <PhWarningCircle v-if="toast.error" :size="18" aria-hidden="true" /><PhCheckCircle v-else :size="18" aria-hidden="true" />
      <ToastTitle>{{ toast.text }}</ToastTitle>
    </ToastRoot>
  </div>
</template>

<style scoped>
.admin { padding-block: var(--sp-7) var(--sp-8); }
.head { display: flex; justify-content: space-between; align-items: center; gap: var(--sp-4); flex-wrap: wrap; margin-bottom: var(--sp-6); }
.head h1 { font-size: var(--fs-xl); }
.head-actions { display: flex; flex-wrap: wrap; gap: var(--sp-2); margin-inline-end: 0; }
.masked { display: inline-block; width: 4.5em; height: 0.9em; vertical-align: middle; background: repeating-linear-gradient(-45deg, var(--rule-strong) 0 2px, transparent 2px 6px); }
.danger-zone { display: grid; gap: var(--sp-3); justify-items: start; margin-top: var(--sp-8); padding-top: var(--sp-5); border-top: 1px solid var(--ink); }
.danger-zone h2 { font-size: var(--fs-lg); }
.warn { display: flex; align-items: center; gap: var(--sp-2); padding: var(--sp-3) var(--sp-4); border: 1px solid var(--proof); color: var(--proof); background: var(--proof-tint); font-size: var(--fs-sm); margin-bottom: var(--sp-5); }

.tabs { display: flex; gap: var(--sp-1); border-bottom: 1px solid var(--ink); overflow-x: auto; }
.tab { min-height: 44px; padding: 0 var(--sp-4); border: 0; background: none; cursor: pointer; font-size: var(--fs-sm); display: inline-flex; align-items: center; gap: var(--sp-2); position: relative; white-space: nowrap; color: var(--ink-soft); }
.tab:hover { color: var(--ink); }
.tab[aria-current] { color: var(--ink); font-weight: 700; }
.tab[aria-current]::after { content: ""; position: absolute; left: 0; right: 0; bottom: -1px; height: 3px; background: var(--ink); }
.tab .data { font-size: var(--fs-xs); font-weight: 400; }

.table { width: 100%; border-collapse: collapse; font-size: var(--fs-sm); }
th { text-align: left; font-weight: 700; font-size: var(--fs-xs); color: var(--ink-soft); padding: var(--sp-3) var(--sp-3); border-bottom: 1px solid var(--rule-strong); }
td { padding: var(--sp-2) var(--sp-3); border-bottom: 1px solid var(--rule); vertical-align: middle; }
tbody tr:hover { background: var(--paper-sunk); }
.t-prompt { max-width: 28rem; }
.t-actions { text-align: right; white-space: nowrap; }
.del:hover { color: var(--proof); background: var(--proof-tint); }
@media (max-width: 720px) {
  thead { display: none; }
  tr { display: grid; grid-template-columns: 1fr auto; padding-block: var(--sp-3); border-bottom: 1px solid var(--rule); }
  td { border: 0; padding: 0 var(--sp-2); }
  .t-prompt { grid-column: 1; font-weight: 700; }
  .t-actions { grid-column: 2; grid-row: 1 / span 4; align-self: center; }
  td[data-label] { color: var(--ink-soft); font-size: var(--fs-xs); }
  td[data-label]::before { content: attr(data-label) "："; }
}

.skeleton { display: grid; gap: var(--sp-2); padding-top: var(--sp-4); }
.skeleton span { height: 44px; background: var(--paper-sunk); animation: pulse 1.4s ease-in-out infinite; }
@keyframes pulse { 50% { opacity: 0.5; } }
.empty { display: grid; gap: var(--sp-3); justify-items: start; padding-block: var(--sp-7); }
.desc { font-size: var(--fs-sm); margin-bottom: var(--sp-5); }
.confirm { display: flex; justify-content: flex-end; gap: var(--sp-3); margin-top: var(--sp-6); }
</style>

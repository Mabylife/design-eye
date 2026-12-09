import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase, isConnected } from '../lib/supabase'
import { seedQuestions } from '../data/seed-questions'
import { useAdmin } from './admin'

// 密碼錯誤時給看得懂的訊息
function friendly(e) {
  return e.code === '28P01' || /密碼錯誤/.test(e.message) ? '密碼錯誤或已變更，請重新輸入密碼。' : e.message
}

export const useQuestions = defineStore('questions', () => {
  const items = ref([])
  const loading = ref(false)
  const error = ref('')
  let channel = null

  async function load() {
    loading.value = true
    error.value = ''
    if (!isConnected) {
      if (!items.value.length) items.value = structuredClone(seedQuestions)
      loading.value = false
      return
    }
    const { data, error: e } = await supabase.from('questions').select('*').order('created_at')
    if (e) error.value = e.message
    else items.value = data
    loading.value = false
  }

  // 後台改題目時，前台透過 Realtime 跟著更新
  function subscribe() {
    if (!isConnected || channel) return
    channel = supabase
      .channel('questions')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'questions' }, load)
      .subscribe()
  }

  async function save(q) {
    const row = { type: q.type, prompt: q.prompt.trim(), options: q.options.map((o) => o.trim()), answer: q.answer, explanation: q.explanation.trim(), media: q.media, author: q.author.trim() }
    if (!isConnected) {
      if (q.id) items.value = items.value.map((x) => (x.id === q.id ? { ...x, ...row } : x))
      else items.value.push({ ...row, id: crypto.randomUUID() })
      return
    }
    const { error: e } = await supabase.rpc('admin_save_question', { pw: useAdmin().password, q: { ...row, id: q.id || null } })
    if (e) throw new Error(friendly(e))
    await load()
  }

  async function remove(id) {
    if (!isConnected) {
      items.value = items.value.filter((x) => x.id !== id)
      return
    }
    const { error: e } = await supabase.rpc('admin_delete_question', { pw: useAdmin().password, qid: id })
    if (e) throw new Error(friendly(e))
    await load()
  }

  return { items, loading, error, load, subscribe, save, remove }
})

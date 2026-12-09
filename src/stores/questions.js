import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase, isConnected } from '../lib/supabase'
import { seedQuestions } from '../data/seed-questions'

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
    const res = q.id
      ? await supabase.from('questions').update({ ...row, updated_at: new Date().toISOString() }).eq('id', q.id)
      : await supabase.from('questions').insert(row)
    if (res.error) throw new Error(res.error.message)
    await load()
  }

  async function remove(id) {
    if (!isConnected) {
      items.value = items.value.filter((x) => x.id !== id)
      return
    }
    const { error: e } = await supabase.from('questions').delete().eq('id', id)
    if (e) throw new Error(e.message)
    await load()
  }

  return { items, loading, error, load, subscribe, save, remove }
})

import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase, isConnected } from '../lib/supabase'
import { useAdmin } from './admin'

export const useScores = defineStore('scores', () => {
  const top = ref([])
  const live = ref(false) // Realtime 真的連上才是 true
  let channel = null

  async function load() {
    if (!isConnected) return
    const { data } = await supabase.from('scores').select('*').order('score', { ascending: false }).order('created_at').limit(20)
    if (data) top.value = data
  }

  function subscribe() {
    if (!isConnected || channel) return
    channel = supabase
      .channel('scores')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'scores' }, load)
      .subscribe((status) => { live.value = status === 'SUBSCRIBED' })
  }

  async function submit(entry) {
    if (!isConnected) {
      top.value = [...top.value, { ...entry, id: crypto.randomUUID(), created_at: new Date().toISOString() }]
        .sort((a, b) => b.score - a.score).slice(0, 20)
      return
    }
    const { error } = await supabase.from('scores').insert(entry)
    if (error) throw new Error(error.message)
  }

  async function clear() {
    if (!isConnected) { top.value = []; return }
    const { error } = await supabase.rpc('admin_clear_scores', { pw: useAdmin().password })
    if (error) throw new Error(/密碼錯誤/.test(error.message) ? '密碼錯誤或已變更，請重新輸入密碼。' : error.message)
    top.value = []
  }

  return { top, live, load, subscribe, submit, clear }
})

import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase, isConnected } from '../lib/supabase'

export const useScores = defineStore('scores', () => {
  const top = ref([])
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
      .subscribe()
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

  return { top, load, subscribe, submit }
})

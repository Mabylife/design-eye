import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase, isConnected } from '../lib/supabase'

const KEY = 'de-admin'
const read = () => { try { return sessionStorage.getItem(KEY) || '' } catch { return '' } }

// 密碼只存在這個分頁的 sessionStorage，關掉分頁就要重新輸入；真正的檢查在資料庫端
export const useAdmin = defineStore('admin', () => {
  const password = ref(read())
  const unlocked = computed(() => Boolean(password.value))

  async function unlock(pw) {
    if (isConnected) {
      const { data, error } = await supabase.rpc('admin_check', { pw })
      if (error) throw new Error(error.message)
      if (!data) return false
    }
    password.value = pw
    try { sessionStorage.setItem(KEY, pw) } catch {}
    return true
  }

  function lock() {
    password.value = ''
    try { sessionStorage.removeItem(KEY) } catch {}
  }

  return { password, unlocked, unlock, lock }
})

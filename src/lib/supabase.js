import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

// 沒有設定環境變數時走範例資料模式，畫面可預覽但變更不會保存
export const supabase = url && key ? createClient(url, key) : null
export const isConnected = Boolean(supabase)

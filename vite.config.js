import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'

// Vercel 的 Supabase 整合會寫入 NEXT_PUBLIC_SUPABASE_URL 等名稱，Vite 預設只讀 VITE_ 開頭。
// 這裡只挑「網址」和「anon key」兩個公開值帶進前端，service_role 等密鑰永遠不會進打包檔。
export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env }
  const pick = (...keys) => keys.map((k) => env[k]).find(Boolean) || ''
  const url = pick('VITE_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_URL', 'SUPABASE_URL')
  const anon = pick('VITE_SUPABASE_ANON_KEY', 'NEXT_PUBLIC_SUPABASE_ANON_KEY', 'SUPABASE_ANON_KEY', 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'SUPABASE_PUBLISHABLE_KEY')
  return {
    plugins: [vue()],
    define: {
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(url),
      'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(anon),
    },
  }
})

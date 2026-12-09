<script setup>
import { computed } from 'vue'
import { useRoute, RouterLink, RouterView } from 'vue-router'
import { ToastProvider, ToastViewport } from 'reka-ui'
import ColorBar from './components/ColorBar.vue'
import { isConnected } from './lib/supabase'
import { focusMode } from './lib/ui'

const route = useRoute()
const bare = computed(() => route.meta.bare)
</script>

<template>
  <ToastProvider :duration="3200" swipe-direction="right">
    <a class="skip-link" href="#main">跳到主要內容</a>
    <header v-if="!bare" class="masthead wrap" :class="{ compact: focusMode }">
      <RouterLink to="/" class="wordmark">設計眼力<span>比一比</span></RouterLink>
      <nav v-if="!focusMode" aria-label="主選單">
        <RouterLink to="/play">開始作答</RouterLink>
        <RouterLink to="/board">排行榜</RouterLink>
      </nav>
    </header>
    <p v-if="!isConnected && !bare && !focusMode" class="offline wrap" role="status">
      尚未連接資料庫。分數與題庫變更只存在這個分頁。
    </p>
    <main id="main" tabindex="-1">
      <RouterView />
    </main>
    <footer v-if="!bare && !focusMode" class="colophon wrap">
      <ColorBar />
      <p class="muted">自然與人工智慧導論 期末專題・A 班第 14 組</p>
      <RouterLink to="/admin" class="admin-link">管理</RouterLink>
    </footer>
    <ToastViewport class="toast-viewport" />
  </ToastProvider>
</template>

<style scoped>
.masthead.compact { padding-block: var(--sp-3); }
.masthead { display: flex; align-items: center; justify-content: space-between; gap: var(--sp-4); padding-block: var(--sp-4); border-bottom: 1px solid var(--ink); flex-wrap: wrap; }
.wordmark { font-family: var(--font-display); font-weight: 900; font-size: var(--fs-md); text-decoration: none; letter-spacing: 0.04em; }
.wordmark span { color: var(--proof); }
nav { display: flex; gap: var(--sp-1); margin-inline: calc(var(--sp-3) * -1); }
nav a { display: inline-flex; align-items: center; min-height: 44px; padding: 0 var(--sp-3); font-size: var(--fs-sm); text-decoration: none; position: relative; }
nav a::after { content: ""; position: absolute; left: var(--sp-3); right: var(--sp-3); bottom: 8px; height: 2px; background: var(--proof); transform: scaleX(0); transform-origin: left; transition: transform var(--dur-ui) var(--ease-out); }
nav a:hover::after, nav a.router-link-active::after { transform: scaleX(1); }
.offline { font-size: var(--fs-xs); color: var(--ink-soft); padding-block: var(--sp-2); border-bottom: 1px dashed var(--rule-strong); }
main { outline: none; min-height: 60dvh; overflow-x: clip; }
.colophon { display: flex; align-items: center; gap: var(--sp-4) var(--sp-5); flex-wrap: wrap; padding-block: var(--sp-7) calc(var(--sp-6) + env(safe-area-inset-bottom)); font-size: var(--fs-xs); }
.colophon p { flex: 1; min-width: 12rem; }
.admin-link { display: inline-flex; align-items: center; min-height: 44px; color: var(--ink-soft); }
</style>

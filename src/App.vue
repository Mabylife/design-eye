<script setup>
import { computed } from 'vue'
import { useRoute, RouterLink, RouterView } from 'vue-router'
import { ToastProvider, ToastViewport } from 'reka-ui'
import ColorBar from './components/ColorBar.vue'
import { isConnected } from './lib/supabase'

const route = useRoute()
const bare = computed(() => route.meta.bare)
</script>

<template>
  <ToastProvider :duration="3200" swipe-direction="right">
    <a class="skip-link" href="#main">跳到主要內容</a>
    <header v-if="!bare" class="masthead wrap">
      <RouterLink to="/" class="wordmark">設計眼力<span>比一比</span></RouterLink>
      <nav aria-label="主選單">
        <RouterLink to="/play">開始作答</RouterLink>
        <RouterLink to="/board">排行榜</RouterLink>
        <RouterLink to="/admin">題庫管理</RouterLink>
      </nav>
    </header>
    <p v-if="!isConnected && !bare" class="offline wrap" role="status">
      尚未連接資料庫：目前顯示範例題，分數與題庫變更只存在這個分頁。
    </p>
    <main id="main" tabindex="-1">
      <RouterView />
    </main>
    <footer v-if="!bare" class="colophon wrap">
      <ColorBar />
      <p class="muted">自然與人工智慧導論 期末專題・A 班第 14 組</p>
    </footer>
    <ToastViewport class="toast-viewport" />
  </ToastProvider>
</template>

<style scoped>
.masthead { display: flex; align-items: center; justify-content: space-between; gap: var(--sp-4); padding-block: var(--sp-4); border-bottom: 1px solid var(--ink); flex-wrap: wrap; }
.wordmark { font-family: var(--font-display); font-weight: 900; font-size: var(--fs-md); text-decoration: none; letter-spacing: 0.04em; }
.wordmark span { color: var(--proof); }
nav { display: flex; gap: var(--sp-1); margin-inline: calc(var(--sp-3) * -1); }
nav a { display: inline-flex; align-items: center; min-height: 44px; padding: 0 var(--sp-3); font-size: var(--fs-sm); text-decoration: none; position: relative; }
nav a::after { content: ""; position: absolute; left: var(--sp-3); right: var(--sp-3); bottom: 8px; height: 2px; background: var(--proof); transform: scaleX(0); transform-origin: left; transition: transform var(--dur-ui) var(--ease-out); }
nav a:hover::after, nav a.router-link-active::after { transform: scaleX(1); }
.offline { font-size: var(--fs-xs); color: var(--ink-soft); padding-block: var(--sp-2); border-bottom: 1px dashed var(--rule-strong); }
main { outline: none; min-height: 60dvh; overflow-x: clip; }
.colophon { display: flex; align-items: center; justify-content: space-between; gap: var(--sp-4); flex-wrap: wrap; padding-block: var(--sp-7) var(--sp-6); font-size: var(--fs-xs); }
</style>

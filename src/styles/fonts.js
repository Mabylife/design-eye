// 預覽版（claude.ai artifact）只能從 Google Fonts 載字體；正式版自架 Fontsource
if (import.meta.env.VITE_ARTIFACT) {
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@700;900&family=Noto+Sans+TC:wght@400;700&family=Instrument+Serif&family=IBM+Plex+Mono:wght@400;500&display=swap'
  document.head.appendChild(link)
} else {
  import('./fonts-local.js')
}

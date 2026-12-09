<template>
  <div class="wrap nf">
    <h1>這一頁不在校樣裡</h1>
    <p class="muted">網址可能打錯了，或這一頁已經被拿掉。</p>
    <RouterLink to="/" class="btn btn-primary">回到首頁</RouterLink>
  </div>
</template>
<style scoped>
.nf { display: grid; gap: var(--sp-4); justify-items: start; padding-block: var(--sp-9); }
h1 { font-size: var(--fs-xl); }
</style>

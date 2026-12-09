<script setup>
// 題目校樣：四角裁切標記，讓每一題像一張印前校樣
defineProps({ as: { type: String, default: 'section' } })
</script>

<template>
  <component :is="as" class="sheet">
    <span class="crop tl" aria-hidden="true" />
    <span class="crop tr" aria-hidden="true" />
    <span class="crop bl" aria-hidden="true" />
    <span class="crop br" aria-hidden="true" />
    <slot />
  </component>
</template>

<style scoped>
.sheet { position: relative; background: #fbfaf6; box-shadow: var(--lift); padding: var(--sp-5) var(--sp-4); }
@media (min-width: 480px) { .sheet { padding: var(--sp-5); } }
@media (min-width: 768px) { .sheet { padding: var(--sp-7); } }
.crop { position: absolute; width: 18px; height: 18px; pointer-events: none; }
.crop::before, .crop::after { content: ""; position: absolute; background: var(--ink); }
.crop::before { width: 18px; height: 1px; }
.crop::after { width: 1px; height: 18px; }
.tl { top: -10px; left: -10px; } .tl::before { top: 9px; left: -12px; } .tl::after { left: 9px; top: -12px; }
.tr { top: -10px; right: -10px; } .tr::before { top: 9px; right: -12px; } .tr::after { right: 9px; top: -12px; }
.bl { bottom: -10px; left: -10px; } .bl::before { bottom: 9px; left: -12px; } .bl::after { left: 9px; bottom: -12px; }
.br { bottom: -10px; right: -10px; } .br::before { bottom: 9px; right: -12px; } .br::after { right: 9px; bottom: -12px; }
</style>

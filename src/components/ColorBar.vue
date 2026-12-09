<template>
  <!-- 印刷色彩導表：裝飾用 -->
  <div class="bar" aria-hidden="true">
    <span v-for="c in swatches" :key="c" :style="{ background: c }" />
  </div>
</template>

<script setup>
const swatches = ['var(--c)', 'var(--m)', 'var(--y)', 'var(--k)', 'rgb(0 160 224 / .5)', 'rgb(228 0 127 / .5)', 'rgb(255 225 0 / .5)', 'rgb(23 21 15 / .5)', 'rgb(23 21 15 / .25)', 'rgb(23 21 15 / .1)']
</script>

<style scoped>
.bar { display: flex; height: 10px; }
.bar span { width: 18px; }
</style>

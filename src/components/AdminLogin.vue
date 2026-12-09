<script setup>
import { ref, onMounted } from 'vue'
import { useAdmin } from '../stores/admin'
import { isConnected } from '../lib/supabase'

const admin = useAdmin()
const pw = ref('')
const error = ref('')
const busy = ref(false)
const input = ref(null)
onMounted(() => { if (matchMedia('(pointer: fine)').matches) input.value?.focus() })

async function submit() {
  if (!pw.value) { error.value = '請輸入密碼。'; input.value?.focus(); return }
  busy.value = true
  error.value = ''
  try {
    if (!(await admin.unlock(pw.value))) { error.value = '密碼不對，再試一次。'; pw.value = ''; input.value?.focus() }
  } catch (e) {
    error.value = `無法驗證密碼：${e.message}`
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <form class="login" novalidate @submit.prevent="submit">
    <h1>題庫管理</h1>
    <div class="field">
      <label for="admin-pw">管理密碼</label>
      <input
        id="admin-pw" ref="input" v-model="pw" class="input" type="password" name="password" autocomplete="current-password"
        :aria-invalid="Boolean(error)" aria-describedby="admin-pw-msg"
      />
      <p id="admin-pw-msg" :class="error ? 'field-error' : 'field-hint'" aria-live="polite">
        {{ error || (isConnected ? '' : '尚未連接資料庫，輸入任何密碼即可預覽。') }}
      </p>
    </div>
    <button class="btn btn-primary" type="submit" :disabled="busy">
      <span v-if="busy" class="spinner" aria-hidden="true" />進入後台
    </button>
  </form>
</template>

<style scoped>
.login { max-width: 22rem; display: grid; gap: var(--sp-5); justify-items: start; padding-block: var(--sp-8); }
.login h1 { font-size: var(--fs-xl); }
.login .field { width: 100%; }
.spinner { width: 14px; height: 14px; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: spin 700ms linear infinite; }
@keyframes spin { to { rotate: 360deg; } }
</style>

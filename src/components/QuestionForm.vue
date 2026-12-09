<script setup>
import { reactive, ref, watch, nextTick } from 'vue'
import {
  SelectRoot, SelectTrigger, SelectValue, SelectIcon, SelectPortal, SelectContent, SelectViewport, SelectItem, SelectItemText, SelectItemIndicator,
  RadioGroupRoot, RadioGroupItem, RadioGroupIndicator,
} from 'reka-ui'
import { PhCaretDown, PhCheck, PhEye, PhEyeSlash } from '@phosphor-icons/vue'
import { typeLabels } from '../data/seed-questions'

const props = defineProps({ initial: { type: Object, default: null }, saving: Boolean })
const emit = defineEmits(['submit', 'cancel'])
// 投影展示時答案預設遮住：正解的圓點、字體名稱、解析都要按「顯示答案」或點進欄位才看得到
const reveal = defineModel('reveal', { type: Boolean, default: false })

const presets = {
  font: { options: ['', '', '', ''], prompt: '這段字樣用的是哪一套字體？' },
  layout: { options: ['對齊', '間距', '層級', '沒有錯誤'], prompt: '這個版面最主要的問題是？' },
  compare: { options: ['A', 'B'], prompt: '哪一個設計比較好？' },
}

function blank(type = 'font') {
  return { id: null, type, author: '', prompt: presets[type].prompt, options: [...presets[type].options], answer: 0, explanation: '', media: {} }
}

const form = reactive(props.initial ? JSON.parse(JSON.stringify(props.initial)) : blank())
form.media ||= {}
const errors = ref({})
const formEl = ref(null)

watch(() => form.type, (t, old) => {
  if (!old || props.initial?.type === t) return
  Object.assign(form, { ...blank(t), author: form.author, explanation: form.explanation, id: form.id })
})

function validate() {
  const e = {}
  if (!form.author.trim()) e.author = '請填出題人，報告時要講得出是誰出的題。'
  if (!form.prompt.trim()) e.prompt = '請填題目敘述。'
  form.options.forEach((o, i) => { if (!o.trim()) e[`opt${i}`] = '選項不能空白。' })
  if (!form.explanation.trim()) e.explanation = '請寫解析，答完要給玩家看。'
  if (form.type === 'font' && !form.media.font_family?.trim()) e.font_family = '請填 Google Fonts 上的字體名稱。'
  if (form.type === 'layout' && !form.media.image?.trim()) e.image = '請填圖片網址。'
  if (form.type === 'compare') {
    if (!form.media.image_a?.trim()) e.image_a = '請填 A 圖網址。'
    if (!form.media.image_b?.trim()) e.image_b = '請填 B 圖網址。'
  }
  errors.value = e
  return Object.keys(e).length === 0
}

async function onSubmit() {
  if (!validate()) {
    await nextTick()
    formEl.value?.querySelector('[aria-invalid="true"]')?.focus()
    return
  }
  const media = {}
  if (form.type === 'font') Object.assign(media, { font_family: form.media.font_family.trim(), specimen: (form.media.specimen || '').trim() || 'Hamburgefonstiv 1234' })
  if (form.type === 'layout') media.image = form.media.image.trim()
  if (form.type === 'compare') Object.assign(media, { image_a: form.media.image_a.trim(), image_b: form.media.image_b.trim() })
  emit('submit', { ...form, media })
}

function onKey(e) {
  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) onSubmit()
}
</script>

<template>
  <form ref="formEl" class="qform" :class="{ 'hide-answer': !reveal && initial }" novalidate @submit.prevent="onSubmit" @keydown="onKey">
    <div class="two">
      <div class="field">
        <span id="type-label" class="field-label">題型</span>
        <SelectRoot v-model="form.type">
          <SelectTrigger class="select-trigger" aria-labelledby="type-label">
            <SelectValue />
            <SelectIcon><PhCaretDown :size="16" aria-hidden="true" /></SelectIcon>
          </SelectTrigger>
          <SelectPortal>
            <SelectContent class="select-content" position="popper" :side-offset="4">
              <SelectViewport>
                <SelectItem v-for="(label, key) in typeLabels" :key="key" :value="key" class="select-item">
                  <SelectItemText>{{ label }}</SelectItemText>
                  <SelectItemIndicator><PhCheck :size="16" aria-hidden="true" /></SelectItemIndicator>
                </SelectItem>
              </SelectViewport>
            </SelectContent>
          </SelectPortal>
        </SelectRoot>
      </div>
      <div class="field">
        <label for="f-author">出題人</label>
        <input id="f-author" v-model="form.author" class="input" name="author" autocomplete="name" placeholder="例如：王子云…" :aria-invalid="Boolean(errors.author)" />
        <p v-if="errors.author" class="field-error">{{ errors.author }}</p>
      </div>
    </div>

    <div class="field">
      <label for="f-prompt">題目敘述</label>
      <input id="f-prompt" v-model="form.prompt" class="input" name="prompt" :aria-invalid="Boolean(errors.prompt)" />
      <p v-if="errors.prompt" class="field-error">{{ errors.prompt }}</p>
    </div>

    <!-- 題型專屬欄位 -->
    <template v-if="form.type === 'font'">
      <div class="two">
        <div class="field">
          <label for="f-family">題目字體（Google Fonts 名稱）</label>
          <input id="f-family" v-model="form.media.font_family" class="input secret" name="font_family" spellcheck="false" placeholder="例如：EB Garamond…" :aria-invalid="Boolean(errors.font_family)" />
          <p v-if="errors.font_family" class="field-error">{{ errors.font_family }}</p>
        </div>
        <div class="field">
          <label for="f-specimen">樣張文字</label>
          <input id="f-specimen" v-model="form.media.specimen" class="input" name="specimen" placeholder="Hamburgefonstiv 1234" />
          <p class="field-hint">留空會用 Hamburgefonstiv 1234。</p>
        </div>
      </div>
    </template>
    <div v-else-if="form.type === 'layout'" class="field">
      <label for="f-image">版面圖片網址</label>
      <input id="f-image" v-model="form.media.image" class="input" name="image" type="url" inputmode="url" spellcheck="false" placeholder="/questions/xxx.png 或 https://…" :aria-invalid="Boolean(errors.image)" />
      <p v-if="errors.image" class="field-error">{{ errors.image }}</p>
      <img v-if="form.media.image" :src="form.media.image" alt="圖片預覽" class="preview" width="800" height="600" />
    </div>
    <div v-else class="two">
      <div v-for="k in ['image_a', 'image_b']" :key="k" class="field">
        <label :for="`f-${k}`">{{ k === 'image_a' ? 'A' : 'B' }} 圖網址</label>
        <input :id="`f-${k}`" v-model="form.media[k]" class="input" :name="k" type="url" inputmode="url" spellcheck="false" placeholder="https://…" :aria-invalid="Boolean(errors[k])" />
        <p v-if="errors[k]" class="field-error">{{ errors[k] }}</p>
        <img v-if="form.media[k]" :src="form.media[k]" alt="圖片預覽" class="preview" width="800" height="600" />
      </div>
    </div>

    <fieldset class="field">
      <div class="legend-row">
        <legend class="field-label">選項與正確答案</legend>
        <button v-if="initial" type="button" class="btn btn-text btn-sm" :aria-pressed="reveal" @click="reveal = !reveal">
          <PhEyeSlash v-if="reveal" :size="16" aria-hidden="true" /><PhEye v-else :size="16" aria-hidden="true" />{{ reveal ? '隱藏答案' : '顯示答案' }}
        </button>
      </div>
      <p class="field-hint">點左邊的圓圈標記正確答案。</p>
      <RadioGroupRoot v-model="form.answer" class="opts" aria-label="正確答案">
        <div v-for="(o, i) in form.options" :key="i" class="opt">
          <RadioGroupItem :id="`ans-${i}`" :value="i" class="radio" :aria-label="`選項 ${i + 1} 是正確答案`">
            <RadioGroupIndicator class="radio-dot" />
          </RadioGroupItem>
          <input v-model="form.options[i]" class="input" :name="`option-${i}`" :aria-label="`選項 ${i + 1}`" :readonly="form.type === 'compare'" :aria-invalid="Boolean(errors[`opt${i}`])" />
        </div>
      </RadioGroupRoot>
    </fieldset>

    <div class="field">
      <label for="f-explain">解析</label>
      <textarea id="f-explain" v-model="form.explanation" class="textarea secret" name="explanation" placeholder="說明為什麼這是正確答案…" :aria-invalid="Boolean(errors.explanation)" />
      <p v-if="errors.explanation" class="field-error">{{ errors.explanation }}</p>
    </div>

    <div class="buttons">
      <button type="button" class="btn btn-text" @click="emit('cancel')">取消</button>
      <button type="submit" class="btn btn-primary" :disabled="saving">
        <span v-if="saving" class="spinner" aria-hidden="true" />{{ form.id ? '儲存變更' : '新增題目' }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.qform { display: grid; gap: var(--sp-5); }
.two { display: grid; gap: var(--sp-5); }
@media (min-width: 600px) { .two { grid-template-columns: 1fr 1fr; } }
fieldset { border: 0; padding: 0; margin: 0; }
.opts { display: grid; gap: var(--sp-2); margin-top: var(--sp-2); }
.opt { display: flex; align-items: center; gap: var(--sp-3); }
.radio { flex-shrink: 0; width: 24px; height: 24px; border-radius: 50%; border: 1.5px solid var(--ink); background: var(--paper); display: grid; place-items: center; cursor: pointer; position: relative; }
.radio::before { content: ""; position: absolute; inset: -10px; }
.radio[data-state="checked"] { border-color: var(--ok); }
.radio-dot { width: 12px; height: 12px; border-radius: 50%; background: var(--ok); }
.preview { width: 160px; height: auto; outline: 1px solid var(--rule); background: var(--paper-sunk); }
.legend-row { display: flex; align-items: center; justify-content: space-between; gap: var(--sp-3); }
.btn-sm { min-height: 36px; font-size: var(--fs-xs); }
.hide-answer .radio-dot { visibility: hidden; }
.hide-answer .radio[data-state="checked"] { border-color: var(--ink); }
.hide-answer .secret:not(:focus) { color: transparent; text-shadow: 0 0 10px rgb(23 21 15 / 0.55); }
.buttons { display: flex; justify-content: flex-end; gap: var(--sp-3); padding-top: var(--sp-3); border-top: 1px solid var(--rule); }
.spinner { width: 14px; height: 14px; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: spin 700ms linear infinite; }
@keyframes spin { to { rotate: 360deg; } }
</style>

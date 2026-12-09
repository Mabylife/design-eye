import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './styles/fonts.js'
import 'heti/umd/heti.min.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/components.css'
import App from './App.vue'
import { router } from './router'

createApp(App).use(createPinia()).use(router).mount('#app')

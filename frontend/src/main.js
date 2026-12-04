import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import '@fontsource-variable/manrope'
import '@fontsource/cormorant-garamond/500.css'
import '@fontsource/cormorant-garamond/600.css'
import '@fontsource/cormorant-garamond/500-italic.css'
import './assets/styles/main.css'
createApp(App).use(router).mount('#app')

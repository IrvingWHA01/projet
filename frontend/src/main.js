
import { createApp } from 'vue'
import * as Sentry from '@sentry/vue'

import App from './App.vue'
import router from './router'
import '@fontsource-variable/inter/opsz.css'
import './assets/styles/main.css'

// Création de l'application Vue
const app = createApp(App)

// Configuration de Sentry
if (import.meta.env.VITE_SENTRY_DSN) {
  Sentry.init({
    app,
    dsn: import.meta.env.VITE_SENTRY_DSN,
    environment: import.meta.env.MODE,
    sendDefaultPii: false,
  })
}

// Navigation du musée
app.use(router)

// Démarrage de CHRONOS
app.mount('#app')

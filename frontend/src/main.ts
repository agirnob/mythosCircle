import './styles/tokens.css'
import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import { setUnauthorizedHandler } from './api/client'
import { useAuthStore } from './stores/auth'
import router from './router'

const app = createApp(App)
app.use(createPinia())
// Single generic 401 (AR29): clear the session and send the user to login.
setUnauthorizedHandler(() => {
  const auth = useAuthStore()
  const wasDemo = auth.isDemo
  auth.clearSession()
  if (router.currentRoute.value.meta.requiresAuth) {
    void router.push({ name: wasDemo ? 'landing' : 'login' })
  }
})
app.use(router)
// Keep prerendered public content visible while the initial route chunk loads.
void router.isReady().then(() => app.mount('#app'))

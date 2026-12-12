import { createSSRApp, h } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { createMemoryHistory, createRouter, RouterView } from 'vue-router'
import LandingView from './views/LandingView.vue'
import DemoView from './views/DemoView.vue'
import DataPracticesView from './views/DataPracticesView.vue'

export async function render(path: string) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'landing', component: LandingView },
      { path: '/demo', name: 'demo', component: DemoView },
      { path: '/login', component: { render: () => null } },
      { path: '/register', component: { render: () => null } },
      { path: '/data-practices', name: 'data-practices', component: DataPracticesView },
    ],
  })
  const app = createSSRApp({ render: () => h(RouterView) })
  app.use(router)
  await router.push(path)
  await router.isReady()
  return renderToString(app)
}

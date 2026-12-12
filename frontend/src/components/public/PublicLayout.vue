<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { analyticsConsent, setAnalyticsConsent, track } from '../../lib/acquisition'
import '../../styles/public.css'
const menu = ref(false)
const consent = ref(analyticsConsent())
const route = useRoute()
function choose(value: boolean) {
  setAnalyticsConsent(value)
  consent.value = value ? 'yes' : 'no'
  if (value) track(route.name === 'landing' ? 'landing_page_view' : 'demo_opened')
}
</script>
<template>
  <div class="public-site">
    <a class="mc-skip-link" href="#public-main">Skip to content</a>
    <header class="public-nav">
      <RouterLink to="/" class="public-brand" aria-label="Mythos Circle home"
        ><span aria-hidden="true">✧</span> Mythos <i>Circle</i></RouterLink
      ><button
        class="public-menu-toggle"
        :aria-expanded="menu"
        aria-controls="public-navigation"
        @click="menu = !menu"
      >
        {{ menu ? 'Close menu' : 'Menu' }}
      </button>
      <nav
        id="public-navigation"
        :class="{ open: menu }"
        aria-label="Main navigation"
        @click="menu = false"
      >
        <RouterLink to="/#features">Features</RouterLink><RouterLink to="/demo">Demo</RouterLink
        ><RouterLink to="/#how-it-works">How it works</RouterLink
        ><RouterLink to="/#feedback">Feedback</RouterLink><RouterLink to="/#faq">FAQ</RouterLink
        ><RouterLink to="/login">Sign in</RouterLink
        ><RouterLink class="public-button small" to="/register">Get started ↗</RouterLink>
      </nav>
    </header>
    <main id="public-main"><slot /></main>
    <footer class="public-footer">
      <div>
        <RouterLink class="public-brand" to="/">✧ Mythos <i>Circle</i></RouterLink>
        <p>A home for the world behind your story.</p>
      </div>
      <div>
        <RouterLink to="/data-practices">Privacy &amp; data practices</RouterLink
        ><a href="https://github.com/agirnob/mythosCircle">Repository &amp; feedback ↗</a
        ><RouterLink to="/#bring-your-world">Campaign setup</RouterLink
        ><button @click="consent = null">Analytics preferences</button>
      </div>
      <p class="public-small">
        An evolving, independent campaign tool. Your feedback shapes what comes next.
      </p>
    </footer>
    <aside v-if="consent === null" class="consent-choice" aria-label="Optional analytics">
      <p>
        <strong>Help us make the first session better?</strong> Optional analytics measures visits
        and feature use. No campaign text or AI prompts.
        <RouterLink to="/data-practices">Details</RouterLink>
      </p>
      <div>
        <button class="public-button small" @click="choose(true)">Allow analytics</button
        ><button class="public-outline small" @click="choose(false)">No thanks</button>
      </div>
    </aside>
  </div>
</template>

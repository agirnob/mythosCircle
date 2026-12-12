<script setup lang="ts">
import { onMounted, ref } from 'vue'
import PublicLayout from '../components/public/PublicLayout.vue'
import ContactForm from '../components/public/ContactForm.vue'
import { faqs } from '../data/marketing'
import { track, trackVisit } from '../lib/acquisition'

const setupAvailable = ref(false)
onMounted(() => {
  track('landing_page_view')
  trackVisit(false)
  void globalThis
    .fetch('/api/public/config')
    .then((response) => (response.ok ? response.json() : null))
    .then((config) => {
      setupAvailable.value = config?.setup_available === true
    })
    .catch(() => {})
})
</script>

<template>
  <PublicLayout>
    <section class="public-wrap launch-hero">
      <div class="launch-intro">
        <p class="public-kicker">Campaign management for tabletop GMs</p>
        <h1>Keep your campaign <em>connected.</em></h1>
        <p class="section-intro">
          Find the NPC you need, see who they answer to, and pick up where your last session left
          off.
        </p>
        <div class="hero-actions">
          <RouterLink class="public-button" to="/demo" @click="track('hero_cta_clicked')"
            >Explore the demo ↗</RouterLink
          >
          <RouterLink class="public-text-link" to="/register">Create your world →</RouterLink>
        </div>
        <p class="public-small">Open a sample campaign in the real workspace. No signup needed.</p>
      </div>
      <figure class="launch-preview">
        <img
          src="/demo-overview.webp"
          alt="Mythos Circle campaign overview with navigation to the session journal, world directory, and graph"
          width="1264"
          height="884"
        />
        <figcaption>The Ember Vale in the Mythos Circle workspace</figcaption>
      </figure>
    </section>

    <section id="features" class="public-wrap launch-workflows" aria-label="Campaign workflows">
      <article>
        <h2>Prepare your next session</h2>
        <p>
          Find characters, factions, and places in one directory. Follow their relationships to see
          who’s involved.
        </p>
      </article>
      <article>
        <h2>Pick up the story</h2>
        <p>
          Keep a session journal with links to the people and places that mattered at the table.
        </p>
      </article>
      <article>
        <h2>Build at your own pace</h2>
        <p>
          Add your own characters and relationships, or use Ask the World to draft proposals for
          your review.
        </p>
      </article>
    </section>

    <section id="faq" class="public-wrap launch-faq">
      <h2>Before you start</h2>
      <details v-for="[question, answer] in faqs" :key="question">
        <summary>{{ question }}</summary>
        <p>{{ answer }}</p>
      </details>
    </section>

    <section class="public-wrap launch-contact" aria-label="Contact">
      <details v-if="setupAvailable" id="bring-your-world">
        <summary>Apply for free campaign setup</summary>
        <p>Get help organizing your existing notes and connecting the records you need first.</p>
        <ContactForm kind="setup" />
      </details>
      <details id="feedback">
        <summary>Share feedback</summary>
        <ContactForm kind="feedback" />
      </details>
    </section>
  </PublicLayout>
</template>

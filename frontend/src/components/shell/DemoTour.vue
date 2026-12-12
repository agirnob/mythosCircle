<script setup lang="ts">
/* global HTMLElement, HTMLButtonElement */
import { nextTick, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { track } from '../../lib/acquisition'

const props = defineProps<{ campaignId: string }>()
const router = useRouter()
const step = ref(-1)
const stepHeading = ref<HTMLElement | null>(null)
const launchButton = ref<HTMLButtonElement | null>(null)
const steps = [
  {
    route: 'overview',
    label: 'Campaign overview',
    text: 'Start with the people, factions, and places in The Ember Vale. Open a record to read what the GM knows about it.',
  },
  {
    route: 'world',
    label: 'World directory',
    text: 'Browse or search the campaign’s records. Try finding the Royal Guard or Crownwatch Keep.',
  },
  {
    route: 'graph',
    label: 'Relationship graph',
    text: 'Open the graph and select a record to see its connections. Follow the Guard to the people and places it touches.',
  },
  {
    route: 'tonight',
    label: 'Tonight',
    text: 'Read the session journal and jump from the story to the records involved.',
  },
  {
    route: 'add-character',
    label: 'Add character',
    text: 'Use the character editor to add a character of your own to this temporary world.',
  },
  {
    route: 'ask',
    label: 'Ask the World',
    text: 'Submit a request to see a prewritten proposal. Review it, then accept or reject it as you would in your own campaign.',
  },
] as const

async function go(index: number) {
  if (index === 0 && step.value < 0) track('demo_tour_started')
  if (index === steps.length) track('demo_tour_completed')
  step.value = index >= steps.length ? -1 : index
  if (step.value >= 0) {
    await router.push({ name: steps[step.value]!.route, params: { id: props.campaignId } })
  }
  await nextTick()
  if (step.value < 0) launchButton.value?.focus()
  else stepHeading.value?.focus()
}
</script>

<template>
  <aside class="demo-tour-panel" aria-label="Demo workspace">
    <div class="demo-toolbar">
      <span>Demo workspace · Your changes expire after two hours</span>
      <button v-if="step < 0" ref="launchButton" class="mc-btn mc-btn-secondary" @click="go(0)">
        Start tour
      </button>
      <RouterLink class="mc-link" :to="{ name: 'register' }">Create your own world →</RouterLink>
    </div>
    <div v-if="step >= 0" class="demo-step">
      <h2 ref="stepHeading" tabindex="-1">
        {{ steps[step]!.label }} · {{ step + 1 }} of {{ steps.length }}
      </h2>
      <p>{{ steps[step]!.text }}</p>
      <div class="demo-toolbar">
        <button v-if="step > 0" class="mc-btn mc-btn-secondary" @click="go(step - 1)">Back</button>
        <button class="mc-btn mc-btn-secondary" @click="go(step + 1)">
          {{ step === steps.length - 1 ? 'Finish tour' : 'Next step' }}
        </button>
        <button class="mc-btn mc-btn-secondary" @click="go(-1)">Skip tour</button>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.demo-tour-panel {
  padding: 0.85rem 1rem;
  margin-bottom: 1.5rem;
  border: 1px solid var(--mc-border-bright);
  border-radius: 8px;
  background: var(--mc-surface);
}
.demo-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.6rem 1rem;
}
.demo-toolbar span {
  color: var(--mc-text-secondary);
  font-size: 0.8rem;
  flex: 1 1 240px;
}
.demo-step {
  border-top: 1px solid var(--mc-border);
  margin-top: 0.8rem;
  padding-top: 0.7rem;
}
.demo-step h2 {
  font-size: 1.05rem;
  margin: 0;
}
.demo-step p {
  color: var(--mc-text-secondary);
  margin: 0.3rem 0 0.8rem;
}
</style>

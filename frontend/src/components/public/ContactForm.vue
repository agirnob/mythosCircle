<script setup lang="ts">
import { reactive, ref } from 'vue'
import { track } from '../../lib/acquisition'
const props = defineProps<{ kind: 'setup' | 'feedback' }>()
const form = reactive({
  name: '',
  contact: '',
  system: '',
  duration: '',
  tools: '',
  size: '',
  message: '',
  consent: false,
  website: '',
})
const busy = ref(false)
const done = ref(false)
const error = ref('')
async function submit() {
  if (busy.value) return
  busy.value = true
  error.value = ''
  try {
    const response = await globalThis.fetch('/api/public/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, kind: props.kind }),
    })
    if (!response.ok)
      throw new Error(
        response.status === 429
          ? 'Too many requests. Please try again in an hour.'
          : response.status === 409
            ? 'Setup sessions are currently unavailable. Please try again later.'
            : 'Your message could not be saved. Please try again.',
      )
    done.value = true
    track(props.kind === 'setup' ? 'campaign_setup_requested' : 'feedback_submitted')
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Could not send your message.'
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <p v-if="done" role="status" class="form-success">
    Thank you. Your {{ kind === 'setup' ? 'application' : 'feedback' }} has been saved.
    {{ form.contact ? 'We can follow up using the contact you provided.' : '' }}
  </p>
  <form v-else class="public-form" @submit.prevent="submit">
    <template v-if="kind === 'setup'"
      ><label
        >Name or username<input
          v-model="form.name"
          autocomplete="nickname"
          maxlength="80"
          required /></label
      ><label
        >Email or preferred contact method<input
          v-model="form.contact"
          autocomplete="email"
          maxlength="160"
          required /></label
      ><label
        >RPG system<input v-model="form.system" maxlength="80" placeholder="Any system" /></label
      ><label
        >How long has your campaign been running?<input
          v-model="form.duration"
          maxlength="80" /></label
      ><label
        >Current tools<input
          v-model="form.tools"
          maxlength="160"
          placeholder="Notebooks, Obsidian, a VTT…" /></label
      ><label
        >Approximate world size<input
          v-model="form.size"
          maxlength="80"
          placeholder="A handful of NPCs, or hundreds?" /></label
    ></template>
    <template v-else
      ><label
        >Name or username (optional)<input
          v-model="form.name"
          autocomplete="nickname"
          maxlength="80" /></label
      ><label>Contact for a reply (optional)<input v-model="form.contact" maxlength="160" /></label
    ></template>
    <label class="full"
      >{{
        kind === 'setup'
          ? 'Biggest campaign management problem (optional)'
          : 'What would make Mythos Circle useful enough to return to?'
      }}<textarea
        v-model="form.message"
        maxlength="1200"
        rows="3"
        :required="kind === 'feedback'"
      />
    </label>
    <label class="form-trap" aria-hidden="true"
      >Website<input v-model="form.website" tabindex="-1" autocomplete="off"
    /></label>
    <label class="full check"
      ><input v-model="form.consent" type="checkbox" required />
      <span
        >I agree to this message being stored for up to 30 days{{
          kind === 'setup'
            ? ' and to being contacted about campaign setup'
            : ', and to a reply if I provided contact details'
        }}. <RouterLink to="/data-practices">Data practices</RouterLink></span
      ></label
    >
    <p class="full public-small">
      Please don’t send private campaign notes, passwords, or sensitive information.
    </p>
    <p v-if="error" class="full" role="alert">{{ error }}</p>
    <button class="public-button" :disabled="busy">
      {{
        busy ? 'Sending…' : kind === 'setup' ? 'Apply for free campaign setup →' : 'Send feedback →'
      }}
    </button>
  </form>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { track } from '../lib/acquisition'
import { RouterLink, useRouter } from 'vue-router'

import { ApiError } from '../api/client'
import { useAuthStore } from '../stores/auth'

onMounted(() => track('signup_started'))
const auth = useAuthStore()
const router = useRouter()

const email = ref('')
const password = ref('')
const error = ref<string | null>(null)
const submitting = ref(false)

async function submit() {
  error.value = null
  submitting.value = true
  try {
    await auth.register(email.value, password.value)
    track('signup_completed', true)
    await router.push('/worlds')
  } catch (err) {
    error.value = err instanceof ApiError ? err.message : 'Registration failed.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="card auth-card">
    <RouterLink to="/">← Mythos Circle</RouterLink>
    <h1>Create your account</h1>
    <p>Start with one useful character, or explore the example first.</p>
    <p><RouterLink to="/demo">Explore the demo without an account →</RouterLink></p>
    <form @submit.prevent="submit">
      <label>
        Email
        <input v-model="email" type="email" autocomplete="email" required />
      </label>
      <label>
        Password
        <input
          v-model="password"
          type="password"
          autocomplete="new-password"
          minlength="8"
          required
        />
      </label>
      <p v-if="error" class="error">{{ error }}</p>
      <button class="mc-btn" type="submit" :disabled="submitting">Create account</button>
    </form>
    <p class="muted">Have an account? <RouterLink :to="{ name: 'login' }">Log in</RouterLink></p>
  </div>
</template>

<style scoped>
.auth-card {
  max-width: 400px;
  margin: 2rem auto;
}
form {
  display: grid;
  gap: 0.75rem;
}
label {
  display: grid;
  gap: 0.25rem;
}
input {
  padding: 0.5rem;
  border-radius: 6px;
  border: 1px solid var(--mc-border);
  background: var(--mc-input);
  color: inherit;
}
</style>

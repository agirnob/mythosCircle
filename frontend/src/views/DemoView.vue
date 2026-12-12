<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import PublicLayout from '../components/public/PublicLayout.vue'
import { ApiError } from '../api/client'
import { track } from '../lib/acquisition'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const loading = ref(false)
const error = ref('')

async function openDemo() {
  if (loading.value) return
  loading.value = true
  error.value = ''
  try {
    const id = await useAuthStore().openDemo()
    track('demo_opened')
    await router.replace({ name: 'overview', params: { id } })
  } catch (err) {
    error.value =
      err instanceof ApiError ? err.message : 'Could not open the demo. Please try again.'
  } finally {
    loading.value = false
  }
}

onMounted(openDemo)
</script>

<template>
  <PublicLayout>
    <section class="public-wrap demo-page">
      <h1>Open the demo workspace</h1>
      <p>Explore The Ember Vale in Mythos Circle. Your demo changes expire after two hours.</p>
      <p v-if="error" role="alert">{{ error }}</p>
      <p v-if="loading" role="status">Opening your demo campaign…</p>
      <button v-else class="public-button" type="button" @click="openDemo">Open demo</button>
    </section>
  </PublicLayout>
</template>

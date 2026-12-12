<script setup lang="ts">
import { ref } from 'vue'
import { ApiError, apiFetch } from '../api/client'
const emit = defineEmits<{ 'access-lost': [] }>()
type Report = {
  observed_visitors: number
  meaningful_visitors: number
  events: { name: string; total: number; visitors: number }[]
  retention_days: Record<string, { eligible: number; returned: number }>
  weekly_active_registered_visitors: number
  median_seconds_to_first_result: number | null
}
type Intake = {
  id: string
  kind: string
  created_at: string
  payload: Record<string, string | boolean>
}
const report = ref<Report | null>(null)
const requests = ref<Intake[]>([])
const busy = ref(false)
const error = ref('')
async function load() {
  busy.value = true
  error.value = ''
  try {
    const results = await Promise.all([
      apiFetch<Report>('/api/admin/acquisition'),
      apiFetch<Intake[]>('/api/admin/acquisition/requests'),
    ])
    report.value = results[0]
    requests.value = results[1]
  } catch (err) {
    report.value = null
    requests.value = []
    if (err instanceof ApiError && (err.status === 401 || err.status === 403)) emit('access-lost')
    error.value = 'Could not load acquisition data. Please retry.'
  } finally {
    busy.value = false
  }
}
</script>
<template>
  <section class="acquisition-admin">
    <h2>Acquisition &amp; feedback</h2>
    <p>
      Consenting browsers only. Counts are directional, not total traffic or verified unique people.
      Retention is measured from the first observed authenticated day.
    </p>
    <button class="mc-btn mc-btn-secondary" :disabled="busy" @click="load">
      {{ busy ? 'Loading…' : 'Load / refresh report' }}
    </button>
    <p v-if="error" role="alert">{{ error }}</p>
    <div v-if="report">
      <h3>Conversion events</h3>
      <p>
        Browsers with a meaningful interaction: {{ report.meaningful_visitors }} /
        {{ report.observed_visitors }} observed.
      </p>
      <div class="acquisition-table">
        <table>
          <thead>
            <tr>
              <th scope="col">Event</th>
              <th scope="col">Events</th>
              <th scope="col">Browsers</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="event in report.events" :key="event.name">
              <th scope="row">{{ event.name }}</th>
              <td>{{ event.total }}</td>
              <td>{{ event.visitors }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="!report.events.length">No consented events recorded yet.</p>
      <p>
        Weekly active authenticated browsers: {{ report.weekly_active_registered_visitors }} ·
        Median seconds to first result: {{ report.median_seconds_to_first_result ?? 'No data' }}
      </p>
      <p v-for="(cohort, day) in report.retention_days" :key="day">
        Day {{ day }} return: {{ cohort.returned }} / {{ cohort.eligible }} eligible browsers
      </p>
      <h3>Setup applications &amp; feedback · latest 100</h3>
      <p v-if="!requests.length">No requests.</p>
      <details v-for="request in requests" :key="request.id">
        <summary>{{ request.kind }} · {{ request.created_at }}</summary>
        <dl>
          <template v-for="(value, key) in request.payload" :key="key"
            ><dt>{{ key }}</dt>
            <dd>{{ value }}</dd></template
          >
        </dl>
      </details>
    </div>
  </section>
</template>
<style scoped>
.acquisition-admin {
  margin-top: 2rem;
  border-top: 1px solid var(--mc-border);
  padding-top: 1.5rem;
}
.acquisition-admin > p {
  color: var(--mc-text-secondary);
  font-size: 0.85rem;
}
.acquisition-table {
  overflow-x: auto;
}
table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}
th,
td {
  padding: 0.6rem;
  border-bottom: 1px solid var(--mc-border);
}
details {
  margin: 0.7rem 0;
  border: 1px solid var(--mc-border);
  padding: 0.8rem;
}
dt {
  color: var(--mc-canonical);
}
dd {
  margin: 0 0 0.8rem;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>

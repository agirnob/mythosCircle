<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import StatusBadge from '../ui/StatusBadge.vue'
import EntityCard from '../ui/EntityCard.vue'
import { demoEntities, demoEdges, demoHistory, demoQuestions, findDemo } from '../../data/demo'
import { track } from '../../lib/acquisition'

const props = defineProps<{ compact?: boolean; initialFocus?: string; initialView?: string }>()
const tab = ref(
  ['connections', 'directory', 'timeline', 'lore examples'].includes(props.initialView ?? '')
    ? props.initialView!
    : 'connections',
)
const search = ref('')
const kind = ref('all')
const selected = ref(
  demoEntities.find((e) => e.name === props.initialFocus) ?? findDemo('Captain Mara Vey'),
)
const question = ref<number | null>(null)
const tour = ref(-1)
const viewed = ref(false)
const tabs = ['connections', 'directory', 'timeline', 'lore examples']
const filtered = computed(() =>
  demoEntities.filter(
    (e) =>
      (kind.value === 'all' || e.kind === kind.value) &&
      `${e.name} ${e.description} ${e.detail}`.toLowerCase().includes(search.value.toLowerCase()),
  ),
)
const relations = computed(() =>
  demoEdges.filter((e) => e.source === selected.value.id || e.target === selected.value.id),
)
const neighbors = computed(() =>
  relations.value
    .slice(0, 6)
    .map((edge) => ({
      edge,
      entity: demoEntities.find(
        (e) => e.id === (edge.source === selected.value.id ? edge.target : edge.source),
      )!,
    })),
)
const positions = [
  { x: 24, y: 15 },
  { x: 76, y: 15 },
  { x: 14, y: 50 },
  { x: 86, y: 50 },
  { x: 26, y: 85 },
  { x: 74, y: 85 },
]
const steps = [
  'Meet Mara Vey. Her goal is to protect the city without becoming an instrument of repression. Read her GM-only secret below.',
  'Follow the Royal Guard. A faction connects people and places; its conflict with the merchant guild has a concrete cause.',
  'Follow the money. The Silver Compact funds a movement that could replace the crown’s trade monopoly.',
  'Visit the Iron Gate. Its hidden ledger links a place to a character and to your first session.',
  'Remember the last session. The journal keeps the party’s discoveries and promises connected to the people involved.',
  'Try a prewritten lore example. Notice what is known, what is uncertain, and which fixture records support the explanation.',
  'Ready to connect your own world? Start with one important character and build from there.',
]
function startEmbedded() {
  if (props.compact && !viewed.value) {
    track('demo_opened')
    viewed.value = true
  }
}
function openEntity(id: string) {
  startEmbedded()
  selected.value = demoEntities.find((e) => e.id === id)!
  viewed.value = true
  track('demo_entity_viewed')
}
function exploreEntity(id: string) {
  openEntity(id)
  switchTab('connections')
}
function switchTab(value: string) {
  startEmbedded()
  tab.value = value
  if (value === 'connections') track('demo_graph_opened')
}
function answer(index: number) {
  startEmbedded()
  track('demo_question_submitted')
  question.value = index
  viewed.value = true
  track('demo_question_completed')
}
async function advance() {
  if (tour.value < 0) track('demo_tour_started')
  tour.value++
  if (tour.value >= steps.length) {
    tour.value = -1
    track('demo_tour_completed')
    return
  }
  const entities = ['Captain Mara Vey', 'The Royal Guard', 'The Silver Compact', 'The Iron Gate']
  if (tour.value < 4) {
    tab.value = 'connections'
    openEntity(findDemo(entities[tour.value]!).id)
  }
  if (tour.value === 4) switchTab('timeline')
  if (tour.value === 5) {
    switchTab('lore examples')
    answer(1)
  }
  await nextTick()
  globalThis.document.getElementById('demo-tour-next')?.focus({ preventScroll: true })
}
onMounted(() => {
  if (!props.compact) {
    track('demo_opened')
    track('demo_graph_opened')
  }
})
</script>

<template>
  <section class="world-demo" aria-label="Read-only demonstration world">
    <header class="demo-top">
      <div>
        <span class="demo-mark" aria-hidden="true">✧</span> <strong>The Ember Vale</strong
        ><span class="demo-edition">A world on the brink</span>
      </div>
      <StatusBadge variant="canon">Read-only demo</StatusBadge>
    </header>
    <div v-if="!compact" class="demo-intro">
      <p>24 characters · 6 factions · 12 places · One contested crown.</p>
      <button v-if="tour < 0" class="demo-link" @click="advance">Take the 90-second tour →</button>
    </div>
    <aside v-if="tour >= 0" class="demo-tour" aria-label="Guided tour">
      <div aria-live="polite">
        <strong>{{ tour + 1 }} / {{ steps.length }}</strong>
        <p>{{ steps[tour] }}</p>
      </div>
      <div>
        <button id="demo-tour-next" class="public-button" @click="advance">
          {{ tour === steps.length - 1 ? 'Finish tour' : 'Next step →' }}</button
        ><button class="demo-link" @click="tour = -1">Skip tour</button>
      </div>
    </aside>
    <nav class="demo-tabs" aria-label="Demo views">
      <button
        v-for="value in tabs"
        :key="value"
        :aria-current="tab === value ? 'page' : undefined"
        @click="switchTab(value)"
      >
        {{ value === 'connections' ? 'Relationship web' : value }}
      </button>
    </nav>
    <div v-if="tab === 'connections'" class="demo-workspace">
      <div class="demo-graph" aria-label="Relationships. Select a connected record to explore.">
        <div class="graph-caption">EVERY THREAD LEADS SOMEWHERE</div>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <line
            v-for="(_, i) in neighbors"
            :key="i"
            x1="50"
            y1="50"
            :x2="positions[i]!.x"
            :y2="positions[i]!.y"
          />
        </svg>
        <div class="graph-center">
          <span class="graph-seal">{{
            selected.name
              .split(' ')
              .map((s) => s[0])
              .slice(0, 2)
              .join('')
          }}</span
          ><strong>{{ selected.name }}</strong
          ><small>{{ selected.kind }}</small>
        </div>
        <button
          v-for="(node, i) in neighbors"
          :key="node.entity.id"
          class="graph-node"
          :style="{ left: positions[i]!.x + '%', top: positions[i]!.y + '%' }"
          @click="openEntity(node.entity.id)"
        >
          <span aria-hidden="true">{{
            node.entity.kind === 'faction' ? '◇' : node.entity.kind === 'place' ? '⌂' : '○'
          }}</span
          ><strong>{{ node.entity.name }}</strong
          ><small>{{ node.edge.label }}</small>
        </button>
      </div>
      <article class="demo-profile" aria-live="polite">
        <div class="demo-eyebrow">
          {{ selected.kind }} dossier <span>• Established fixture</span>
        </div>
        <h3>{{ selected.name }}</h3>
        <p class="demo-role">{{ selected.description }}</p>
        <h4>{{ selected.kind === 'character' ? 'Motivation' : 'Established information' }}</h4>
        <p>{{ selected.detail }}</p>
        <h4>Behind the screen</h4>
        <p>{{ selected.secret }}</p>
        <h4>Connected records</h4>
        <ul>
          <li v-for="relation in relations" :key="relation.source + relation.target">
            <button
              class="demo-link"
              @click="
                openEntity(relation.source === selected.id ? relation.target : relation.source)
              "
            >
              {{
                demoEntities.find(
                  (e) =>
                    e.id === (relation.source === selected.id ? relation.target : relation.source),
                )?.name
              }}
              →</button
            ><small>{{ relation.label }}</small>
          </li>
        </ul>
      </article>
    </div>
    <div v-else-if="tab === 'directory'" class="demo-directory">
      <div class="directory-tools">
        <label
          >Find a person, place, or motive<input
            v-model="search"
            type="search"
            placeholder="Try “ledger” or “river”…" /></label
        ><label
          >Record type<select v-model="kind">
            <option value="all">All records</option>
            <option value="character">Characters</option>
            <option value="faction">Factions</option>
            <option value="place">Places</option>
          </select></label
        >
      </div>
      <p>{{ filtered.length }} records</p>
      <div class="demo-cards">
        <EntityCard
          v-for="entity in filtered"
          :key="entity.id"
          :name="entity.name"
          :meta="entity.kind"
          :description="entity.description"
          ><template #primary
            ><button
              class="demo-link"
              @click="exploreEntity(entity.id)"
            >
              Open profile →
            </button></template
          ></EntityCard
        >
      </div>
      <p v-if="!filtered.length">No matching records. Try a name or a shorter search.</p>
    </div>
    <div v-else-if="tab === 'timeline'" class="demo-timeline">
      <h3>The story so far</h3>
      <article v-for="event in demoHistory" :key="event.title">
        <small>{{ event.date }}</small>
        <h4>{{ event.title }}</h4>
        <p>{{ event.text }}</p>
        <button
          v-for="name in event.refs"
          :key="name"
          class="reference"
          @click="exploreEntity(findDemo(name).id)"
        >
          {{ name }} ↗
        </button>
      </article>
    </div>
    <div v-else class="demo-questions">
      <div>
        <p class="demo-eyebrow">Explore the established story</p>
        <h3>A question worth following.</h3>
        <p>
          These are prewritten examples, with links to this demo’s records. No AI is called. The
          current app’s “Ask the World” drafts new content for your review; live lore Q&amp;A is not
          available.
        </p>
        <button
          v-for="(q, i) in demoQuestions"
          :key="q.question"
          :aria-pressed="question === i"
          @click="answer(i)"
        >
          {{ q.question }} <span>↗</span>
        </button>
      </div>
      <article class="demo-answer" aria-live="polite">
        <template v-if="question !== null"
          ><StatusBadge variant="canon">Prewritten explanation</StatusBadge>
          <h3>{{ demoQuestions[question]!.question }}</h3>
          <p>{{ demoQuestions[question]!.answer }}</p>
          <h4>Supporting demo records</h4>
          <button
            v-for="name in demoQuestions[question]!.refs"
            :key="name"
            class="reference"
            @click="exploreEntity(findDemo(name).id)"
          >
            {{ name }} ↗
          </button></template
        ><template v-else
          ><span aria-hidden="true">✧</span>
          <p>Choose an example to trace the answer back to the world.</p></template
        >
      </article>
    </div>
    <footer class="demo-bottom">
      <span>Curated product preview · Nothing you do here changes canon.</span
      ><RouterLink v-if="compact" class="demo-link" to="/demo">Explore the full demo ↗</RouterLink
      ><RouterLink v-else-if="viewed" class="public-button" to="/register"
        >Ready to connect your own world? →</RouterLink
      >
    </footer>
  </section>
</template>

<style scoped>
.world-demo {
  background: var(--mc-surface);
  color: var(--mc-text-primary);
  border: 1px solid var(--mc-border-bright);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 26px 75px #0003;
  text-align: left;
}
.demo-top,
.demo-intro,
.demo-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 1.5rem;
}
.demo-top {
  background: var(--mc-app-bg-raised);
  border-bottom: 1px solid var(--mc-border);
}
.demo-mark {
  font-size: 1.6rem;
  color: var(--public-gold);
  margin-right: 0.6rem;
}
.demo-edition {
  font-size: 0.75rem;
  color: var(--mc-text-secondary);
  margin-left: 1rem;
}
.demo-intro {
  font-size: 0.85rem;
}
.demo-intro p {
  margin: 0;
}
.demo-tabs {
  display: flex;
  gap: 0.25rem;
  border-bottom: 1px solid var(--mc-border);
  padding: 0 1rem;
  overflow-x: auto;
}
.demo-tabs button {
  border: 0;
  border-bottom: 2px solid transparent;
  background: none;
  color: var(--mc-text-secondary);
  padding: 1rem;
  white-space: nowrap;
  text-transform: capitalize;
  cursor: pointer;
}
.demo-tabs button[aria-current] {
  color: var(--mc-canonical);
  border-color: var(--mc-canonical);
}
.demo-workspace {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  min-height: 480px;
}
.demo-graph {
  position: relative;
  min-height: 430px;
  background: radial-gradient(circle, #35425544 1px, transparent 1px);
  background-size: 22px 22px;
  isolation: isolate;
}
.demo-graph svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -1;
}
.demo-graph line {
  stroke: #53647a;
  stroke-width: 0.25;
  stroke-dasharray: 1 1;
}
.graph-caption {
  position: absolute;
  top: 1rem;
  left: 1rem;
  font-size: 0.6rem;
  letter-spacing: 0.15em;
  color: var(--mc-text-secondary);
}
.graph-center,
.graph-node {
  position: absolute;
  width: 26%;
  text-align: center;
  transform: translate(-50%, -50%);
  display: grid;
  justify-items: center;
  gap: 0.25rem;
}
.graph-center {
  left: 50%;
  top: 50%;
  width: 29%;
  font-size: 0.85rem;
}
.graph-center small,
.graph-node small {
  font-size: 0.65rem;
  color: var(--mc-text-secondary);
}
.graph-seal {
  display: grid;
  place-items: center;
  width: 60px;
  height: 60px;
  border: 1px solid var(--mc-canonical);
  border-radius: 50%;
  background: var(--mc-surface);
  font-family: var(--mc-display-font);
  font-size: 1.5rem;
  color: var(--mc-canonical);
}
.graph-node {
  border: 1px solid var(--mc-border-bright);
  border-radius: 6px;
  background: var(--mc-surface-raised);
  color: var(--mc-text-primary);
  padding: 0.6rem 0.35rem;
  cursor: pointer;
  font-size: 0.7rem;
}
.graph-node:hover {
  border-color: var(--mc-canonical);
}
.graph-node > span {
  color: var(--public-gold);
  font-size: 1.2rem;
}
.demo-profile {
  padding: 1.75rem;
  border-left: 1px solid var(--mc-border);
  background: var(--mc-app-bg-raised);
}
.demo-eyebrow {
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--mc-canonical);
}
.demo-eyebrow span {
  color: var(--mc-text-secondary);
  margin-left: 0.5rem;
}
.demo-profile h3,
.demo-questions h3,
.demo-timeline h3 {
  font: 1.8rem/1.2 var(--mc-display-font);
  margin: 0.6rem 0;
}
.demo-profile h4,
.demo-answer h4 {
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--public-gold);
  margin: 1.2rem 0 0.3rem;
}
.demo-profile p,
.demo-profile li,
.demo-answer p {
  font-size: 0.85rem;
  line-height: 1.65;
  color: var(--mc-text-secondary);
  margin: 0.4rem 0;
}
.demo-profile ul {
  padding: 0;
  list-style: none;
}
.demo-profile li small {
  display: block;
  font-size: 0.7rem;
}
.demo-link {
  border: 0;
  background: none;
  padding: 0;
  color: var(--mc-canonical);
  font-size: inherit;
  cursor: pointer;
  text-decoration: none;
}
.demo-role {
  font-style: italic;
}
.demo-bottom {
  border-top: 1px solid var(--mc-border);
  font-size: 0.7rem;
  color: var(--mc-text-secondary);
  flex-wrap: wrap;
}
.demo-tour {
  display: flex;
  justify-content: space-between;
  gap: 2rem;
  padding: 1rem 1.5rem;
  background: #24333c;
  border-bottom: 1px solid var(--mc-canonical);
  font-size: 0.9rem;
}
.demo-tour p {
  margin: 0.3rem 0;
}
.demo-tour > div:last-child {
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-shrink: 0;
}
.demo-directory,
.demo-timeline,
.demo-questions {
  padding: 1.5rem;
}
.directory-tools {
  display: flex;
  gap: 1rem;
}
.directory-tools label {
  display: grid;
  gap: 0.4rem;
  flex: 1;
  font-size: 0.8rem;
}
.directory-tools input,
.directory-tools select {
  min-width: 0;
  width: 100%;
  padding: 0.7rem;
  background: var(--mc-input);
  color: var(--mc-text-primary);
  border: 1px solid var(--mc-border-bright);
  border-radius: 4px;
}
.demo-cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}
.demo-cards :deep(.mc-entity-portrait) {
  display: none;
}
.demo-timeline {
  max-width: 850px;
  margin: auto;
}
.demo-timeline article {
  border-left: 1px solid var(--mc-canonical);
  padding: 1rem 1.5rem;
}
.demo-timeline small {
  color: var(--mc-canonical);
}
.demo-timeline h4 {
  margin: 0.4rem 0;
}
.demo-timeline p {
  color: var(--mc-text-secondary);
}
.reference {
  display: inline-block;
  margin: 0.3rem 0.5rem 0.3rem 0;
  padding: 0.35rem 0.6rem;
  border: 1px solid var(--mc-border-bright);
  border-radius: 4px;
  background: var(--mc-surface-raised);
  color: var(--mc-canonical);
  cursor: pointer;
  font-size: 0.75rem;
}
.demo-questions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
}
.demo-questions > div > p {
  font-size: 0.85rem;
  color: var(--mc-text-secondary);
}
.demo-questions > div > button {
  display: flex;
  width: 100%;
  text-align: left;
  justify-content: space-between;
  padding: 0.85rem 0;
  border: 0;
  border-bottom: 1px solid var(--mc-border);
  background: none;
  color: var(--mc-text-primary);
  cursor: pointer;
  font-size: 0.8rem;
}
.demo-questions > div > button[aria-pressed='true'] {
  color: var(--mc-canonical);
}
.demo-answer {
  background: var(--mc-app-bg-raised);
  border: 1px solid var(--mc-border);
  padding: 1.5rem;
  border-radius: 6px;
  align-self: start;
  min-height: 230px;
}
.demo-answer > span {
  font-size: 2rem;
  color: var(--mc-canonical);
}
@media (max-width: 700px) {
  .demo-workspace,
  .demo-questions {
    grid-template-columns: 1fr;
  }
  .demo-profile {
    border-left: 0;
    border-top: 1px solid var(--mc-border);
  }
  .demo-edition {
    display: none;
  }
  .demo-top,
  .demo-intro,
  .demo-bottom {
    padding: 1rem;
  }
  .demo-intro,
  .demo-tour {
    flex-direction: column;
    align-items: start;
  }
  .demo-tabs {
    padding: 0 0.4rem;
  }
  .demo-tabs button {
    padding: 0.8rem;
    font-size: 0.8rem;
  }
  .demo-cards {
    grid-template-columns: 1fr;
  }
  .directory-tools {
    flex-direction: column;
  }
  .demo-graph {
    min-height: 390px;
  }
  .demo-profile {
    padding: 1.25rem;
  }
  .demo-top strong {
    font-size: 0.9rem;
  }
}
</style>

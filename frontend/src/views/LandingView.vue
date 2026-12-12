<script setup lang="ts">
import { defineAsyncComponent, onMounted, ref } from 'vue'
import PublicLayout from '../components/public/PublicLayout.vue'
import ContactForm from '../components/public/ContactForm.vue'
import EntityCard from '../components/ui/EntityCard.vue'
import StatusBadge from '../components/ui/StatusBadge.vue'
import { findDemo } from '../data/demo'
import ProductVideo from '../components/public/ProductVideo.vue'
import { faqs, marketing } from '../data/marketing'
import { track, trackVisit } from '../lib/acquisition'
const WorldDemo = defineAsyncComponent(() => import('../components/public/WorldDemo.vue'))
const setupAvailable = ref(false)
const setupOpen = ref(false)
const feedbackOpen = ref(false)
onMounted(() => {
  track('landing_page_view')
  trackVisit(false)
  void globalThis
    .fetch('/api/public/config')
    .then((r) => (r.ok ? r.json() : null))
    .then((c) => {
      setupAvailable.value = c?.setup_available === true
    })
    .catch(() => {})
})
</script>
<template>
  <PublicLayout>
    <section class="public-hero public-wrap">
      <div class="hero-copy">
        <p class="public-kicker"><span></span> Campaign management for connected worlds</p>
        <h1>Your world<br /><em>remembers</em><br />everything.</h1>
        <p class="hero-description">{{ marketing.subhead }}</p>
        <div class="hero-actions">
          <RouterLink class="public-button" to="/demo" @click="track('hero_cta_clicked')"
            >{{ marketing.demoCta }} <span>↗</span></RouterLink
          ><RouterLink class="public-text-link" to="/register">Create your world →</RouterLink>
        </div>
        <p class="hero-reassurance">No account for the demo. No setup. Just follow a thread.</p>
      </div>
      <aside class="hero-story hero-product" aria-label="Live product preview of Captain Mara Vey">
        <div class="story-top">
          <span>THE EMBER VALE / CHARACTERS</span
          ><StatusBadge variant="canon">Established</StatusBadge>
        </div>
        <EntityCard
          :name="findDemo('Captain Mara Vey').name"
          meta="Royal Guard · Crownwatch Keep"
          :description="findDemo('Captain Mara Vey').description"
          relation-info="3 connected records"
          ><p class="dossier-label">MOTIVATION</p>
          <p class="dossier-copy">{{ findDemo('Captain Mara Vey').detail }}</p>
          <p class="dossier-label">BEHIND THE SCREEN</p>
          <p class="dossier-copy">{{ findDemo('Captain Mara Vey').secret }}</p>
          <template #primary
            ><RouterLink to="/demo" class="public-text-link"
              >Open this character ↗</RouterLink
            ></template
          ></EntityCard
        >
        <div class="dossier-connections">
          <span>FOLLOW A CONNECTION</span
          ><RouterLink to="/demo?focus=The%20Royal%20Guard"
            >◇ The Royal Guard <small>member of ↗</small></RouterLink
          ><RouterLink to="/demo?focus=Nera%20Flint"
            >○ Nera Flint <small>receives evidence from ↗</small></RouterLink
          >
        </div>
        <p class="story-caption">
          A captain, a hidden ledger, and a thread worth following.
        </p>
      </aside>
    </section>
    <div class="public-wrap preview-wrap">
      <div class="section-label">
        <span>THE WORLD BEHIND THE NOTES</span><span>LIVE, READ-ONLY PRODUCT PREVIEW ↓</span>
      </div>
      <WorldDemo compact /><ProductVideo v-bind="marketing.video" />
    </div>
    <section id="features" class="public-wrap public-section problems">
      <div>
        <p class="public-kicker">Less searching. More story.</p>
        <h2>Running a world shouldn’t feel like managing a database.</h2>
        <p class="section-intro">
          The third time an NPC returns, you need more than their name. You need the promise they
          made, the faction they serve, and what the party did about it.
        </p>
      </div>
      <div class="problem-list">
        <article>
          <span>01 / SCATTERED NOTES</span>
          <h3>Give every detail a place.</h3>
          <p>
            Keep people, factions and locations in structured profiles. Filter your world directory
            instead of hunting across documents.
          </p>
        </article>
        <article>
          <span>02 / FORGOTTEN CONNECTIONS</span>
          <h3>Remember who matters to whom.</h3>
          <p>
            Follow directed relationships from a character to their faction or home. The
            relationship web makes those connections visible.
          </p>
        </article>
        <article>
          <span>03 / A LONG CAMPAIGN</span>
          <h3>Keep the promises, too.</h3>
          <p>
            Record named sessions and linked story events. Return to a session journal or trace the
            story across the world timeline.
          </p>
        </article>
      </div>
    </section>
    <section id="how-it-works" class="workflow-section">
      <div class="public-wrap public-section">
        <p class="public-kicker">Built around your next session</p>
        <h2>Follow a thread.<br />Find your next scene.</h2>
        <div class="workflow-grid">
          <article>
            <span class="workflow-number">I</span>
            <h3>Start with someone.</h3>
            <p>
              Open Mara’s profile. Read what she wants, what she knows and what she’s keeping from
              the party.
            </p>
            <RouterLink to="/demo">Meet the captain ↗</RouterLink>
          </article>
          <article>
            <span class="workflow-number">II</span>
            <h3>See what connects.</h3>
            <p>
              Follow her guard ties to the merchant conflict. Find the places and people that belong
              in your next encounter.
            </p>
            <RouterLink to="/demo">Follow the relationships ↗</RouterLink>
          </article>
          <article>
            <span class="workflow-number">III</span>
            <h3>Keep the story moving.</h3>
            <p>
              Check the last session’s promise before deciding what comes next. Record new events
              yourself as your campaign changes.
            </p>
            <RouterLink to="/demo?view=timeline">Read the session history ↗</RouterLink>
          </article>
        </div>
      </div>
    </section>
    <section class="public-wrap public-section canon-section">
      <div>
        <p class="public-kicker">The GM remains the author</p>
        <h2>Your canon.<br /><em>Not the AI’s imagination.</em></h2>
        <p class="section-intro">
          A suggestion should earn its place in your world. Ask the World drafts new people,
          factions and places using available context. Review, edit, accept or reject those
          proposals.
        </p>
        <p class="public-small">
          AI can make mistakes. Guided world generation commits its results directly; the review
          queue applies to Ask the World proposals.
        </p>
      </div>
      <div class="canon-example">
        <div>
          <span class="canon-status">ESTABLISHED RECORD</span>
          <h3>The Silver Compact funds the Assembly.</h3>
          <p>A connection you can inspect in the demo.</p>
        </div>
        <div>
          <span class="proposal-status">GENERATED PROPOSAL · APP WORKFLOW</span>
          <h3>A guild envoy with divided loyalties.</h3>
          <p>Read the draft. Change what doesn’t fit. Accept it when you’re ready.</p>
        </div>
        <div>
          <span class="unknown-status">NOT ESTABLISHED</span>
          <h3>Who sabotaged the weir?</h3>
          <p>
            The story has clues, not a confirmed culprit. Don’t mistake a possibility for a fact.
          </p>
        </div>
      </div>
    </section>
    <section id="bring-your-world" class="public-wrap public-section migration-section">
      <p class="public-kicker">You don’t have to start over</p>
      <h2>Bring your world with you.<br /><em>One useful piece at a time.</em></h2>
      <p class="section-intro">
        Try the people and places your next session needs. Add characters manually, edit your
        profiles and connect their relationships. Keep the rest of your notes where they are while
        you decide if this fits.
      </p>
      <p class="public-small">
        General campaign import from Markdown, CSV, Obsidian and Notion is not available yet. Export
        your Mythos Circle world as JSON, Markdown or HTML.
      </p>
      <div class="setup-panel">
        <div>
          <h3>Already running a large campaign?</h3>
          <p v-if="setupAvailable">
            Apply for free personal setup assistance: organize existing notes, create key records
            and build their connections. Share your needs first; campaign materials are only
            requested with your permission.
          </p>
          <p v-else>
            Tell us where moving your campaign gets difficult. Personal setup sessions are not
            currently open; you can still send your setup needs as feedback.
          </p>
        </div>
        <button
          v-if="setupAvailable"
          class="public-button"
          :aria-expanded="setupOpen"
          @click="setupOpen = !setupOpen"
        >
          Apply for free campaign setup ↗</button
        ><a v-else class="public-text-link" href="#feedback" @click="feedbackOpen = true"
          >Share your setup needs →</a
        ><ContactForm v-if="setupOpen && setupAvailable" class="full" kind="setup" />
      </div>
    </section>
    <section class="trust-section">
      <div class="public-wrap public-section">
        <p class="public-kicker">A world worth keeping</p>
        <h2>Understand the tool<br />before you trust it with your lore.</h2>
        <div class="trust-grid">
          <article>
            <h3>Private by account.</h3>
            <p>
              Campaign access is restricted to its owner’s authenticated account. This demo is a
              separate, public fixture.
            </p>
          </article>
          <article>
            <h3>Take a copy with you.</h3>
            <p>
              Export your world in readable formats. Delete a campaign with explicit confirmation.
              Keep your own backups of irreplaceable notes.
            </p>
          </article>
          <article>
            <h3>Choose when to generate.</h3>
            <p>
              Browse, journal and edit without AI. Generation sends relevant content to the
              operator’s configured model provider.
            </p>
          </article>
        </div>
        <RouterLink class="public-text-link" to="/data-practices"
          >Read data practices, export and deletion details →</RouterLink
        >
        <p class="public-small">
          Formal Privacy Policy and Terms of Service are not yet published. Provider training and
          retention policies depend on the configured service.
        </p>
      </div>
    </section>
    <section v-if="marketing.testimonials.length" class="public-wrap public-section">
      <h2>At real tables.</h2>
      <blockquote v-for="quote in marketing.testimonials" :key="quote.name">
        <p>{{ quote.quote }}</p>
        <cite>{{ quote.name }} · {{ quote.context }}</cite>
      </blockquote>
    </section>
    <section id="faq" class="public-wrap public-section faq-section">
      <div>
        <p class="public-kicker">Before your first session</p>
        <h2>A few good questions.</h2>
        <p class="section-intro">
          An evolving tool, with clear limits. Here’s what you can use today.
        </p>
      </div>
      <div>
        <details v-for="[q, a] in faqs" :key="q">
          <summary>{{ q }}</summary>
          <p>{{ a }}</p>
        </details>
      </div>
    </section>
    <section id="feedback" class="public-wrap feedback-section">
      <div>
        <p class="public-kicker">Make the next session better</p>
        <h3>What would bring you back?</h3>
        <p>
          No survey on arrival. If you’ve explored the world, tell us what helped and what got in
          your way.
        </p>
      </div>
      <button
        class="public-outline"
        :aria-expanded="feedbackOpen"
        @click="feedbackOpen = !feedbackOpen"
      >
        {{ feedbackOpen ? 'Close feedback' : 'Share feedback ↗' }}</button
      ><ContactForm v-if="feedbackOpen" kind="feedback" class="full" />
    </section>
    <section class="public-wrap final-cta">
      <span aria-hidden="true">✧</span>
      <p class="public-kicker">Your next session starts with a connection</p>
      <h2>Less lost lore.<br /><em>More living world.</em></h2>
      <RouterLink class="public-button" to="/demo">{{ marketing.demoCta }} ↗</RouterLink
      ><RouterLink class="public-text-link" to="/register">Create your world →</RouterLink>
      <p class="public-small">No account needed to explore. No payment details in signup.</p>
    </section>
  </PublicLayout>
</template>

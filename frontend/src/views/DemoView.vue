<script setup lang="ts">
import { useRoute } from 'vue-router'
import PublicLayout from '../components/public/PublicLayout.vue'
import WorldDemo from '../components/public/WorldDemo.vue'
const route = useRoute()
</script>
<template>
  <PublicLayout
    ><div class="public-wrap demo-page">
      <p class="public-kicker">An interconnected world. Ready to explore.</p>
      <h1>The Ember Vale</h1>
      <p class="section-intro">
        A crown in debt, a guild with divided loyalties, and a rebellion at the river’s edge. Follow
        a connection. See where your next session might begin.
      </p>
      <WorldDemo
        :initial-focus="typeof route.query.focus === 'string' ? route.query.focus : undefined"
        :initial-view="typeof route.query.view === 'string' ? route.query.view : undefined"
      />
      <p class="public-small">
        This read-only preview contains a curated world. It contains no
        private campaign data and has no editing or live generation. Lore examples are prewritten;
        Ask the World in the app generates reviewable proposals.
      </p>
    </div></PublicLayout
  >
</template>

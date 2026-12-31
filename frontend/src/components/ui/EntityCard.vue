<script setup lang="ts">
/**
 * Entity card (§14) — portrait, name, type meta, short description,
 * relationship info, one primary action. Secondary actions belong in the
 * `menu` slot (contextual), never as a row of export links on the card.
 */
defineProps<{
  name: string
  meta?: string
  description?: string
  relationInfo?: string
  portraitUrl?: string | null
}>()
</script>

<template>
  <article class="mc-entity-card">
    <img
      v-if="portraitUrl"
      :src="portraitUrl"
      :alt="name"
      class="mc-entity-portrait"
      loading="lazy"
      decoding="async"
    />
    <div v-else class="mc-entity-portrait mc-entity-portrait-fallback" aria-hidden="true">
      {{ name.charAt(0).toUpperCase() }}
    </div>
    <div class="mc-entity-body">
      <h3 class="mc-entity-name">{{ name }}</h3>
      <p v-if="meta" class="mc-entity-meta">{{ meta }}</p>
      <p v-if="description" class="mc-entity-description">{{ description }}</p>
      <p v-if="relationInfo" class="mc-entity-relations">{{ relationInfo }}</p>
      <slot />
      <div class="mc-entity-footer">
        <span class="mc-entity-primary">
          <slot name="primary" />
        </span>
        <span v-if="$slots.menu" class="mc-entity-menu">
          <slot name="menu" />
        </span>
      </div>
    </div>
  </article>
</template>

<style scoped>
.mc-entity-card {
  position: relative;
  background: linear-gradient(160deg, var(--mc-surface-raised), var(--mc-app-bg-raised));
  border: 1px solid var(--mc-border);
  border-radius: var(--mc-radius);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 16px 30px rgba(0, 0, 0, 0.14);
  transition:
    border-color 160ms ease,
    transform 160ms ease,
    box-shadow 160ms ease;
}
.mc-entity-card:hover {
  border-color: var(--mc-border-bright);
  transform: translateY(-2px);
  box-shadow:
    0 18px 36px rgba(0, 0, 0, 0.25),
    0 0 28px rgb(var(--mc-accent-rgb) / 0.08);
}
.mc-entity-portrait {
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  background: var(--mc-surface-raised);
}
.mc-entity-portrait-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.5rem;
  color: var(--mc-interactive-bright);
  background:
    radial-gradient(circle at 50% 50%, rgb(var(--mc-accent-rgb) / 0.25), transparent 32%),
    linear-gradient(145deg, var(--mc-surface-raised), var(--mc-app-bg-raised));
  font-family: var(--mc-display-font);
  font-size: 3rem;
}
.mc-entity-body {
  padding: 0.9rem 1rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.mc-entity-name {
  margin: 0;
  font-size: var(--mc-entity-name-size);
  font-weight: 650;
}
.mc-entity-meta {
  margin: 0;
  font-size: var(--mc-meta-size);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--mc-text-muted);
}
.mc-entity-description {
  margin: 0.25rem 0 0;
  font-size: var(--mc-body-size);
  color: var(--mc-text-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.mc-entity-relations {
  margin: 0.25rem 0 0;
  font-size: 0.85rem;
  color: var(--mc-text-muted);
}
.mc-entity-footer {
  margin-top: 0.6rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--mc-gap-sm);
}
</style>

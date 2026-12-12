<script setup lang="ts">
// Hide the component until a real same-origin recording, poster and captions exist.
const props = defineProps<{ src?: string; poster?: string; captions?: string }>()
const safe = (value?: string) => Boolean(value?.startsWith('/') && !value.startsWith('//'))
</script>
<template>
  <figure
    v-if="safe(props.src) && safe(props.poster) && safe(props.captions)"
    class="product-video"
  >
    <video controls preload="none" :poster="poster" aria-label="Mythos Circle product walkthrough">
      <source :src="src" type="video/mp4" />
      <track kind="captions" :src="captions" srclang="en" label="English" default />
    </video>
    <figcaption>A short look at a connected campaign.</figcaption>
  </figure>
</template>
<style scoped>
.product-video video {
  width: 100%;
  border-radius: 12px;
}
.product-video {
  margin: 2rem 0;
}
</style>

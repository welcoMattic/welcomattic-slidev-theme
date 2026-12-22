<script setup lang="ts">
// `cols` comes from the slide frontmatter (layout props are the frontmatter fields).
withDefaults(defineProps<{
  cols?: number
}>(), { cols: 3 })
</script>

<template>
  <div class="slidev-layout agenda h-full">
    <div class="agenda-grid" :style="{ '--agenda-cols': cols }">
      <slot />
    </div>
  </div>
</template>

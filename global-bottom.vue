<script setup>
  import ProgressBar from "./components/ProgressBar.vue";
  import { resolveAssetUrl } from "./utils/layoutHelper";

  // Branding is per deck: these keys are read from `themeConfig` in the headmatter.
  // Vite only rewrites static src attributes, a bound one needs the base URL by hand.
</script>
<template>
  <footer
      class="absolute flex bottom-0 left-0 right-0 py-2 px-4 z-2 items-center"
      :class="($slidev.nav.currentPage !== 1 && $slidev.nav.currentLayout !== 'about-me') ? 'justify-between' : 'justify-end'"
  >
    <div
        class="font-size-4 font-semibold"
        v-if="$slidev.nav.currentPage !== 1 && $slidev.nav.currentLayout !== 'about-me'"
    >
      {{ $slidev.nav.currentPage }}
    </div>
    <div class="flex items-center" v-if="$slidev.themeConfigs['footer-logo'] && $slidev.nav.currentPage !== 1">
      <img :src="resolveAssetUrl($slidev.themeConfigs['footer-logo'])" :alt="$slidev.themeConfigs['footer-logo-alt'] ?? ''" class="h-7 opacity-80" />
    </div>
  </footer>
  <ProgressBar
      level="0"
      position="bottom"
      height="1"
      thickness="6px"
      :walker="$slidev.themeConfigs['progress-walker']"
      walker-height="24px"
      class="z-1"
      v-if="$slidev.nav.currentPage !== 1 && $slidev.nav.currentLayout !== 'about-me'"
  />
</template>

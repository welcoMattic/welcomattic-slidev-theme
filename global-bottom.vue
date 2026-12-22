<script setup>
  import { computed, onMounted } from "vue";
  import { useSlideContext } from "@slidev/client";
  import ProgressBar from "./components/ProgressBar.vue";
  import { resolveAssetUrl } from "./utils/layoutHelper";
  import { buildAccentCss } from "./utils/accents";

  // Branding is per deck: these keys are read from `themeConfig` in the headmatter.
  // Vite only rewrites static src attributes, a bound one needs the base URL by hand.
  const { $slidev } = useSlideContext();

  // Custom accents declared under `themeConfig.accents` become :root vars
  // (--a-<name> / --a-<name>-rgb), so <Card accent="brand-blue"> works with
  // no per-deck CSS. Injected once into <head>, updated if the deck re-renders.
  const accentCss = computed(() => buildAccentCss($slidev.themeConfigs?.accents ?? {}));

  onMounted(() => {
    if (!accentCss.value) return;
    let el = document.head.querySelector("style[data-welcomattic-accents]");
    if (!el) {
      el = document.createElement("style");
      el.setAttribute("data-welcomattic-accents", "");
      document.head.appendChild(el);
    }
    el.textContent = accentCss.value;
  });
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

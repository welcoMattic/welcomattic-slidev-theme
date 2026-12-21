<script setup lang="ts">
import { computed } from 'vue'
import { handleBackground, resolveAssetUrl } from '../utils/layoutHelper'
const props = defineProps({
  background: {
    default: '',
  },
  // Every text and the logo come from the slide frontmatter, never from the theme.
  eyebrow: String,
  logo: String,
  logoAlt: String,
  chips: Array,
  speaker: String,
})

const slideBg = handleBackground(props.background, true);
const style = computed(() => slideBg)

// Chips follow the accent ramp, teal to magenta: [background rgb, text color].
const CHIP_COLORS = [
  ['68,255,210', '#8bf3e2'],
  ['64,220,235', '#85e9f2'],
  ['94,173,242', '#aad3f7'],
  ['107,140,240', '#b3c1fa'],
  ['140,120,238', '#c8bcf8'],
  ['178,110,232', '#ddb6f4'],
  ['195,33,134', '#f2b0d8'],
]

function chipStyle(index: number) {
  const [rgb, color] = CHIP_COLORS[index % CHIP_COLORS.length]
  const alpha = index % CHIP_COLORS.length === CHIP_COLORS.length - 1 ? 0.14 : 0.13
  return `background:rgba(${rgb},${alpha});border-color:rgba(${rgb},0.55);color:${color}`
}
</script>

<template>
  <div class="slidev-layout cover" :style="style" v-bind:class="(slideBg.background || slideBg.backgroundImage) ? '' : 'no-background'">
    <div class="my-auto w-full">
      <div class="absolute inset-0" style="background:#0E131F"></div>
      <div class="absolute -top-28 -right-28 w-[30rem] h-[30rem] rounded-full" style="background:radial-gradient(circle,#c3218640,transparent 68%)"></div>
      <div class="absolute -bottom-28 -left-28 w-[28rem] h-[28rem] rounded-full" style="background:radial-gradient(circle,#44FFD22e,transparent 68%)"></div>

      <div class="absolute inset-0 flex flex-col justify-between px-20 pt-16 pb-14" style="color:#F9F9F9">
        <img v-if="logo" :src="resolveAssetUrl(logo)" :alt="logoAlt ?? ''" class="h-14 self-start" />

        <div>
          <p v-if="eyebrow" class="!m-0 !text-sm !font-semibold" style="color:#8b93a7;letter-spacing:0.28em">{{ eyebrow }}</p>
          <slot />
          <div v-if="chips?.length" class="flex flex-wrap gap-3 text-sm font-semibold">
            <span v-for="(chip, i) in chips" :key="i" class="px-4 py-1.5 rounded-full border" :style="chipStyle(i)">{{ chip }}</span>
          </div>
        </div>

        <div v-if="speaker" class="text-2xl font-bold">{{ speaker }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * Tweens between prices. The visible number is what screen readers read in place;
 * the sr-only live region stays empty until the price actually changes, so the
 * total appears once in the DOM/SSR output and only the final value is announced.
 */
const props = defineProps<{ value: number }>()
const reduced = useReducedMotion()
const shown = ref(props.value)
const announcement = ref('')
let raf = 0

watch(
  () => props.value,
  (to) => {
    cancelAnimationFrame(raf)
    announcement.value = `Total ${formatPrice(to)}`
    if (reduced.value || !import.meta.client) {
      shown.value = to
      return
    }
    const from = shown.value
    const start = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 350)
      shown.value = Math.round(from + (to - from) * (1 - Math.pow(1 - t, 3)))
      if (t < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
  },
)
onBeforeUnmount(() => cancelAnimationFrame(raf))
</script>

<template>
  <span>
    <span class="tabular-nums">{{ formatPrice(shown) }}</span>
    <span class="sr-only" aria-live="polite" aria-atomic="true">{{ announcement }}</span>
  </span>
</template>

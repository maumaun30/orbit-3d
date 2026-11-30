<script setup lang="ts">
/** Tweens between prices; announces only the final value to screen readers. */
const props = defineProps<{ value: number }>()
const reduced = useReducedMotion()
const shown = ref(props.value)
let raf = 0

watch(
  () => props.value,
  (to) => {
    cancelAnimationFrame(raf)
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
    <span aria-hidden="true" class="tabular-nums">{{ formatPrice(shown) }}</span>
    <span class="sr-only" aria-live="polite">{{ formatPrice(value) }}</span>
  </span>
</template>

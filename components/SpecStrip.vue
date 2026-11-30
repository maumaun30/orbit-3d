<script setup lang="ts">
import type { SizeId } from '~/utils/options'

const props = defineProps<{ size: SizeId }>()
const { data, status, error, refresh } = useSpecs()
const specs = computed(() => data.value?.sizes[props.size])
const items = computed(() =>
  specs.value
    ? [
        { label: 'Battery', value: specs.value.battery },
        { label: 'Weight', value: specs.value.weight },
        { label: 'Waterproof', value: specs.value.waterproof },
      ]
    : [],
)
</script>

<template>
  <section aria-label="Key specs" class="rounded-btn bg-surface-2 p-4" :aria-busy="status === 'pending'">
    <div v-if="error" class="flex items-center justify-between gap-3 text-body-sm">
      <span class="text-ink-muted">Couldn’t load specs.</span>
      <button type="button" class="btn-secondary h-9" @click="() => refresh()">Retry</button>
    </div>
    <dl v-else class="grid grid-cols-3 gap-2">
      <template v-if="specs">
        <div v-for="i in items" :key="i.label">
          <dt class="text-caption font-semibold uppercase tracking-[.08em] text-ink-muted">{{ i.label }}</dt>
          <dd class="mt-1 text-body font-semibold">{{ i.value }}</dd>
        </div>
      </template>
      <template v-else>
        <div v-for="n in 3" :key="n" aria-hidden="true">
          <div class="h-4 w-16 animate-pulse rounded bg-line" />
          <div class="mt-2 h-5 w-12 animate-pulse rounded bg-line" />
        </div>
      </template>
    </dl>
  </section>
</template>

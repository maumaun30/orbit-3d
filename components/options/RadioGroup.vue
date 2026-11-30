<script setup lang="ts" generic="T extends string">
/**
 * Accessible radio group: native <input type="radio"> inside <fieldset>/<legend>,
 * so arrow keys, Tab, and screen readers work for free. Inputs are visually
 * hidden; the styled `.radio-face` gets the focus ring via `:focus-visible + .radio-face`.
 */
export interface RadioOption<V extends string = string> {
  id: V
  name: string
  hint?: string
  hex?: string
}

const props = defineProps<{
  name: string
  legend: string
  options: readonly RadioOption<T>[]
  variant: 'swatch' | 'chip' | 'segmented'
  /** Shown to the right of the legend (e.g. selected colour name). */
  current?: string
}>()

const model = defineModel<T>({ required: true })
</script>

<template>
  <fieldset class="flex min-w-0 flex-col gap-3">
    <legend class="mb-3 flex w-full justify-between text-label uppercase">
      <span class="text-ink-muted">{{ legend }}</span>
      <span v-if="current" aria-hidden="true">{{ current }}</span>
    </legend>

    <!-- Swatches -->
    <div v-if="variant === 'swatch'" class="flex justify-between gap-3 sm:justify-start">
      <label v-for="o in options" :key="o.id" class="cursor-pointer">
        <input v-model="model" class="radio-input" type="radio" :name="name" :value="o.id" />
        <span
          class="radio-face block h-12 w-12 rounded-full transition-transform duration-150 hover:scale-[1.08] active:scale-[.94] sm:h-11 sm:w-11"
          :class="model === o.id ? 'ring-selected' : 'ring-idle'"
          :style="{ backgroundColor: o.hex }"
        />
        <span class="sr-only">{{ o.name }}</span>
      </label>
    </div>

    <!-- Segmented control -->
    <div
      v-else-if="variant === 'segmented'"
      class="grid gap-1 rounded-[14px] bg-surface-2 p-1"
      :style="{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }"
    >
      <label v-for="o in options" :key="o.id" class="cursor-pointer">
        <input v-model="model" class="radio-input" type="radio" :name="name" :value="o.id" />
        <span
          class="radio-face flex h-11 items-center justify-center gap-1 rounded-[10px] border text-body-sm font-semibold transition-colors"
          :class="model === o.id ? 'border-line bg-surface text-ink shadow-sm' : 'border-transparent text-ink-muted hover:text-ink'"
        >
          <span>{{ o.name }}</span><template v-if="o.hint"><span class="sr-only">, </span>
          <span class="font-medium opacity-70">{{ o.hint }}</span></template>
        </span>
      </label>
    </div>

    <!-- Chips -->
    <div
      v-else
      class="grid gap-2"
      :style="{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }"
    >
      <label v-for="o in options" :key="o.id" class="cursor-pointer">
        <input v-model="model" class="radio-input" type="radio" :name="name" :value="o.id" />
        <span
          class="radio-face flex min-h-14 flex-col items-center justify-center gap-1 rounded-chip border px-1 py-2.5 text-center text-ink transition-colors duration-150 hover:border-accent"
          :class="model === o.id ? 'border-accent bg-accent-tint shadow-[inset_0_0_0_1px_#FF5A1F]' : 'border-line bg-surface'"
        >
          <!-- The text separator keeps name + hint as distinct words ("None, Included") for SR / text extraction. -->
          <span class="text-body-sm font-semibold">{{ o.name }}</span><template v-if="o.hint"><span class="sr-only">, </span>
          <span class="text-caption font-medium text-ink-muted">{{ o.hint }}</span></template>
        </span>
      </label>
    </div>
  </fieldset>
</template>

<style scoped>
.ring-idle { box-shadow: inset 0 0 0 1px rgb(0 0 0 / .12); }
.ring-selected { box-shadow: 0 0 0 3px var(--surface), 0 0 0 5px #FF5A1F; }
</style>

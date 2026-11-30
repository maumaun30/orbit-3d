<script setup lang="ts">
const { message, tone } = useToast()
</script>

<template>
  <!-- Live region is always mounted so screen readers pick up changes. -->
  <div role="status" aria-live="polite" class="pointer-events-none fixed inset-x-0 bottom-28 z-50 flex justify-center px-4 lg:bottom-8">
    <Transition name="toast">
      <div
        v-if="message"
        class="flex items-center gap-2.5 rounded-full bg-[#141416] py-3 pl-3.5 pr-5 text-body-sm font-semibold text-[#F4F4F2] shadow-toast ring-1 ring-white/10"
      >
        <span class="flex h-6 w-6 items-center justify-center rounded-full" :class="tone === 'error' ? 'bg-[#F4F4F2]' : 'bg-accent'">
          <svg v-if="tone === 'success'" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#141416" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#141416" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M12 7v6M12 17v.5" /></svg>
        </span>
        {{ message }}
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.toast-enter-active { transition: opacity .25s ease, transform .25s ease; }
.toast-leave-active { transition: opacity .2s ease; }
.toast-enter-from { opacity: 0; transform: translateY(12px); }
.toast-leave-to { opacity: 0; }
</style>

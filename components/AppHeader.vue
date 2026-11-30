<script setup lang="ts">
const route = useRoute()
const { theme, toggle } = useTheme()
const { builds } = useSavedBuilds()

const links = [
  { to: '/', label: 'Configure', icon: 'configure' },
  { to: '/builds', label: 'Saved builds', icon: 'builds' },
  { to: '/compare', label: 'Compare', icon: 'compare' },
] as const

const isActive = (to: string) => (to === '/' ? route.path === '/' : route.path.startsWith(to))
</script>

<template>
  <header class="relative z-20 flex h-14 items-center justify-between pl-5 pr-3 sm:h-[72px] sm:px-10">
    <NuxtLink to="/" class="flex items-center gap-2.5 rounded-full" aria-label="Orbit home">
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="6" fill="#FF5A1F" /><ellipse cx="14" cy="14" rx="13" ry="5.5" fill="none" stroke="currentColor" stroke-width="1.8" transform="rotate(-24 14 14)" /></svg>
      <span class="text-[20px] font-bold tracking-[-.02em]">orbit</span>
    </NuxtLink>

    <nav aria-label="Primary" class="flex items-center gap-1 sm:gap-2">
      <NuxtLink
        v-for="l in links"
        :key="l.to"
        :to="l.to"
        :aria-current="isActive(l.to) ? 'page' : undefined"
        class="relative flex h-11 min-w-11 items-center justify-center rounded-full text-[15px] font-medium transition-opacity sm:px-4"
        :class="isActive(l.to) ? 'bg-surface shadow-sm' : 'opacity-70 hover:opacity-100'"
      >
        <span class="sr-only sm:not-sr-only">{{ l.label }}</span>
        <svg v-if="l.icon === 'configure'" class="sm:hidden" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></svg>
        <svg v-else-if="l.icon === 'builds'" class="sm:hidden" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z" /></svg>
        <svg v-else class="sm:hidden" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3" y="4" width="7" height="16" rx="2" /><rect x="14" y="4" width="7" height="16" rx="2" /></svg>
        <span
          v-if="l.icon === 'builds' && builds.length"
          class="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-accent-on sm:static sm:ml-2"
        >{{ builds.length }}<span class="sr-only"> saved</span></span>
      </NuxtLink>
    </nav>

    <button
      type="button"
      class="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface transition-colors hover:border-accent"
      :aria-label="theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
      @click="toggle"
    >
      <svg v-if="theme === 'dark'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
      <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></svg>
    </button>
  </header>
</template>

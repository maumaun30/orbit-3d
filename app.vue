<script setup lang="ts">
const siteUrl = useRuntimeConfig().public.siteUrl
const route = useRoute()
useHead({
  titleTemplate: (t) => (t ? `${t} · Orbit` : 'Orbit — Speaker configurator'),
  // Path only: every ?color=… share link canonicalizes to the clean URL.
  link: [{ key: 'canonical', rel: 'canonical', href: computed(() => `${siteUrl}${route.path}`) }],
})
useSeoMeta({
  ogSiteName: 'Orbit',
  ogType: 'website',
  ogImage: `${siteUrl}/og-image.png`,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: 'Orbit One wireless speaker in the 3D configurator',
  twitterCard: 'summary_large_image',
  twitterImage: `${siteUrl}/og-image.png`,
})
</script>

<template>
  <a href="#main" class="sr-only z-50 rounded-btn bg-surface px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <ToastHost />
</template>

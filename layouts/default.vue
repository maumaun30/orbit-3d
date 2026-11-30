<template>
  <div class="flex min-h-[100dvh] flex-col">
    <AppHeader />
    <main id="main" class="flex flex-1 flex-col">
      <slot />
    </main>
  </div>
</template>

/** Reactive JSON-LD <script>. `<` is escaped so data can never close the script tag. */
export function useJsonLd(data: () => Record<string, unknown>) {
  useHead({
    script: [
      {
        key: 'json-ld',
        type: 'application/ld+json',
        innerHTML: computed(() => JSON.stringify(data()).replace(/</g, '\\u003c')),
      },
    ],
  })
}

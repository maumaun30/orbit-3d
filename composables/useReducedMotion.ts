/** Reactive `prefers-reduced-motion: reduce`. Always false during SSR. */
export function useReducedMotion() {
  const reduced = useState('reduced-motion', () => false)
  if (import.meta.client) {
    onMounted(() => {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
      reduced.value = mq.matches
      const onChange = (e: MediaQueryListEvent) => (reduced.value = e.matches)
      mq.addEventListener('change', onChange)
      onBeforeUnmount(() => mq.removeEventListener('change', onChange))
    })
  }
  return readonly(reduced)
}

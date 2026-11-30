let timer: ReturnType<typeof setTimeout> | undefined

/** Single global toast (role="status"), auto-dismisses after 2.2s per the design spec. */
export function useToast() {
  const message = useState<string>('toast-message', () => '')
  const tone = useState<'success' | 'error'>('toast-tone', () => 'success')

  function show(text: string, kind: 'success' | 'error' = 'success') {
    message.value = ''
    tone.value = kind
    // next tick so repeated identical messages re-announce + re-animate
    nextTick(() => (message.value = text))
    clearTimeout(timer)
    timer = setTimeout(() => (message.value = ''), 2200)
  }
  return { message: readonly(message), tone: readonly(tone), show }
}

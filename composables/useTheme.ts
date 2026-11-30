type Theme = 'light' | 'dark'
const KEY = 'orbit-theme'

/** Class-based dark mode; the inline head script applies it before paint. */
export function useTheme() {
  const theme = useState<Theme>('theme', () => 'light')
  onMounted(() => {
    theme.value = document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  })
  function toggle() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
    document.documentElement.classList.toggle('dark', theme.value === 'dark')
    try {
      localStorage.setItem(KEY, theme.value)
    } catch {
      /* storage unavailable (private mode) – theme still applies for this visit */
    }
  }
  return { theme: readonly(theme), toggle }
}

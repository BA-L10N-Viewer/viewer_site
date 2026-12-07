import { computed, watchEffect } from 'vue'
import { usePreferredDark } from '@vueuse/core'
import { useSetting } from '@/stores/setting'

export type UiTheme = 'system' | 'light' | 'dark'

/** Keeps the `p-dark` class on <html> in sync with the user's theme setting. */
export function useTheme() {
  const setting = useSetting()
  const prefersDark = usePreferredDark()

  const isDark = computed(
    () => setting.ui_theme === 'dark' || (setting.ui_theme === 'system' && prefersDark.value)
  )

  function apply() {
    watchEffect(() => {
      document.documentElement.classList.toggle('p-dark', isDark.value)
    })
  }

  /** Cycles light -> dark -> system. */
  function cycle() {
    const order: UiTheme[] = ['light', 'dark', 'system']
    setting.ui_theme = order[(order.indexOf(setting.ui_theme) + 1) % order.length]
  }

  const icon = computed(() =>
    setting.ui_theme === 'system' ? 'pi-desktop' : setting.ui_theme === 'dark' ? 'pi-moon' : 'pi-sun'
  )

  return { isDark, apply, cycle, icon }
}

const DIALOGUE_COLOR_MAP: Record<string, string> = {
  black: 'var(--dialogue-text-default)',
  '#4ea24e': 'var(--dialogue-text-green)',
  '#59adf8': 'var(--dialogue-text-blue)',
  '#ff3333': 'var(--dialogue-text-red)',
  '#ff7800': 'var(--dialogue-text-orange)',
  '#800000': 'var(--dialogue-text-maroon)'
}

/**
 * Maps Nexon scenario `ShowTextColor` values (which include literal `'black'`
 * and dark `'#800000'`) to theme-aware CSS variables readable in both light and dark modes.
 */
export function mapDialogueTextColor(color?: string): string {
  if (!color) return 'var(--dialogue-text-default)'
  return DIALOGUE_COLOR_MAP[color.trim().toLowerCase()] ?? color
}

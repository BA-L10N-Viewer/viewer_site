import { useSetting, type StoryDisplayLayout } from '@/stores/setting'
import { computed } from 'vue'
import { MOBILE_WIDTH, NexonLangMap } from '@/tool/Constant'
import type { NexonL10nDataLang } from '@/types/OutsourcedData'
import { useWindowSize } from '@vueuse/core'

const windowWidth = useWindowSize().width

/** Ordered active languages selected by the user. Index 0 is the primary language. */
export const activeLangs = computed<NexonL10nDataLang[]>(() => {
  const setting = useSetting()
  return setting.i18n_langs
})

export const primaryLang = computed<NexonL10nDataLang>(() => {
  const setting = useSetting()
  return setting.i18n_langs[0] ?? 'j_ja'
})

export const referenceLangs = computed<NexonL10nDataLang[]>(() => {
  const setting = useSetting()
  return setting.i18n_langs.slice(1)
})

export const activeUiLangs = computed<string[]>(() =>
  activeLangs.value.map((lang) => NexonLangMap[lang] ?? '')
)

/** Whether the viewport is wide enough to offer side-by-side parallel columns. */
export const canUseParallelLayout = computed<boolean>(() => windowWidth.value >= MOBILE_WIDTH)

/** Effective layout for the Scenario viewer (auto-falls back to stacked on narrow mobile). */
export const effectiveScenarioLayout = computed<StoryDisplayLayout>(() => {
  const setting = useSetting()
  if (!canUseParallelLayout.value || activeLangs.value.length <= 1) return 'stacked'
  return setting.story_layout
})

// Compatibility aliases for non-story pages (voice, search, profile, datasheets)
export const i18nLangAll = activeLangs
export const i18nToUiLangAll = activeUiLangs
export const langsOfSelectedLangForMobile = activeLangs

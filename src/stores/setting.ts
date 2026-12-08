import { defineStore } from 'pinia'
import { convertLangToNormal, getUserLang } from '@/tool/BrowserTool'
import {
  defaultLangForNexonL10nLang,
  paginationScenarioControl,
  type SiteUiLang
} from '@/tool/Constant'
import type { CharVoiceUiDataSource } from '@/types/CharVoiceComp'
import { NexonL10nDataLang } from '@/types/OutsourcedData'
import type { MtServiceName } from '@/tool/translate/MtDispatcher'
import type { LlmApiType, LlmReasoningEffort } from '@/tool/translate/OpenAiTranslate'

export type StoryDisplayLayout = 'stacked' | 'parallel'

const VALID_NEXON_LANGS = new Set<string>(NexonL10nDataLang)

function isValidNexonLang(value: unknown): value is NexonL10nDataLang {
  return typeof value === 'string' && VALID_NEXON_LANGS.has(value)
}

function sanitizeLangList(list: unknown, fallback: NexonL10nDataLang[]): NexonL10nDataLang[] {
  if (!Array.isArray(list)) return [...fallback]
  const seen = new Set<NexonL10nDataLang>()
  const result: NexonL10nDataLang[] = []
  for (const item of list) {
    if (isValidNexonLang(item) && !seen.has(item)) {
      seen.add(item)
      result.push(item)
    }
  }
  return result.length > 0 ? result : [...fallback]
}

export const useSetting = defineStore('setting', {
  state: () => {
    const uiLang = convertLangToNormal(getUserLang())
    const defaultLangs = defaultLangForNexonL10nLang[uiLang]

    return {
      username: 'Sensei',

      ui_lang: uiLang as SiteUiLang,
      ui_theme: 'system' as 'system' | 'light' | 'dark',
      ui_show_char_icon: true,

      char_voice_data_source: 'nexon' as CharVoiceUiDataSource,
      show_lang_zh: false,
      show_story_desc: true,

      /** Ordered list of active story/UI content languages. Index 0 is the primary language. */
      i18n_langs: [...defaultLangs] as NexonL10nDataLang[],
      story_layout: 'stacked' as StoryDisplayLayout,
      story_show_lang_chip: false,

      auto_i18n_service: 'google' as MtServiceName,
      auto_i18n_lang: 'en',
      auto_i18n_showauto: false,
      auto_i18n_openai_endpoint: '',
      auto_i18n_openai_api_key: '',
      auto_i18n_openai_model: '',
      auto_i18n_openai_api_type: 'openai' as LlmApiType,
      auto_i18n_openai_reasoning_effort: 'low' as LlmReasoningEffort,

      scenario_pagination_perPage: paginationScenarioControl.perPageDefault,
      scenario_display_mode: 1,

      temp: 'get_this_done'
    }
  },
  actions: {
    addLang(lang: NexonL10nDataLang) {
      if (!isValidNexonLang(lang) || this.i18n_langs.includes(lang)) return
      this.i18n_langs = [...this.i18n_langs, lang]
    },
    removeLang(lang: NexonL10nDataLang) {
      if (this.i18n_langs.length <= 1) return
      const next = this.i18n_langs.filter((l) => l !== lang)
      if (next.length > 0) this.i18n_langs = next
    },
    toggleLang(lang: NexonL10nDataLang) {
      if (this.i18n_langs.includes(lang)) {
        this.removeLang(lang)
      } else {
        this.addLang(lang)
      }
    },
    setPrimaryLang(lang: NexonL10nDataLang) {
      if (!isValidNexonLang(lang)) return
      const rest = this.i18n_langs.filter((l) => l !== lang)
      this.i18n_langs = [lang, ...rest]
    },
    setStoryLayout(layout: StoryDisplayLayout) {
      if (layout === 'stacked' || layout === 'parallel') {
        this.story_layout = layout
      }
    },
    moveLang(fromIdx: number, toIdx: number) {
      if (
        fromIdx === toIdx ||
        fromIdx < 0 ||
        toIdx < 0 ||
        fromIdx >= this.i18n_langs.length ||
        toIdx >= this.i18n_langs.length
      ) {
        return
      }
      const next = [...this.i18n_langs]
      const [item] = next.splice(fromIdx, 1)
      next.splice(toIdx, 0, item)
      this.i18n_langs = next
    },
    migrateLegacySettings() {
      const fallback = defaultLangForNexonL10nLang[this.ui_lang] ?? defaultLangForNexonL10nLang.en
      let migratedFromLegacy = false

      try {
        const rawStr = localStorage.getItem('setting')
        if (rawStr) {
          const raw = JSON.parse(rawStr) as Record<string, unknown>
          if (!Array.isArray(raw.i18n_langs)) {
            const legacySlots = [
              raw.i18n_lang1,
              raw.i18n_lang2,
              raw.i18n_lang3,
              raw.i18n_lang4,
              raw.i18n_lang5
            ]
            if (legacySlots.some((v) => v !== undefined)) {
              this.i18n_langs = sanitizeLangList(legacySlots, fallback)
              migratedFromLegacy = true
            }
          }
          if (raw.story_layout !== 'stacked' && raw.story_layout !== 'parallel') {
            this.story_layout = 'stacked'
          }
        }
      } catch {
        // Ignore storage read errors (e.g. private browsing / malformed JSON)
      }

      if (!migratedFromLegacy) {
        this.i18n_langs = sanitizeLangList(this.i18n_langs, fallback)
      }
      if (this.story_layout !== 'stacked' && this.story_layout !== 'parallel') {
        this.story_layout = 'stacked'
      }
      if (typeof this.story_show_lang_chip !== 'boolean') {
        this.story_show_lang_chip = false
      }
      if (this.auto_i18n_lang === 'zh_CN') {
        this.auto_i18n_lang = 'zh-CN'
      } else if (this.auto_i18n_lang === 'zh_TW') {
        this.auto_i18n_lang = 'zh-TW'
      }
      if (this.auto_i18n_service !== 'google' && this.auto_i18n_service !== 'openai') {
        this.auto_i18n_service = 'google'
      }
      if (typeof this.auto_i18n_openai_endpoint !== 'string') {
        this.auto_i18n_openai_endpoint = ''
      }
      if (typeof this.auto_i18n_openai_api_key !== 'string') {
        this.auto_i18n_openai_api_key = ''
      }
      if (typeof this.auto_i18n_openai_model !== 'string') {
        this.auto_i18n_openai_model = ''
      }
      if (
        this.auto_i18n_openai_api_type !== 'openai' &&
        this.auto_i18n_openai_api_type !== 'anthropic'
      ) {
        this.auto_i18n_openai_api_type = 'openai'
      }
      if (
        this.auto_i18n_openai_reasoning_effort !== 'omit' &&
        this.auto_i18n_openai_reasoning_effort !== 'low' &&
        this.auto_i18n_openai_reasoning_effort !== 'high'
      ) {
        this.auto_i18n_openai_reasoning_effort = 'low'
      }

      // Clean up legacy properties that Pinia $patch may have attached from persisted JSON
      const stateRecord = this.$state as unknown as Record<string, unknown>
      for (const legacyKey of [
        'i18n_lang1',
        'i18n_lang2',
        'i18n_lang3',
        'i18n_lang4',
        'i18n_lang5',
        'ui_force_mobile'
      ]) {
        if (legacyKey in stateRecord) {
          delete stateRecord[legacyKey]
        }
      }
    },
    forcePersist() {
      this.temp = 'force_persist_update'
    },
    init_watcher() {}
  },

  persist: {
    afterRestore: (ctx) => {
      ctx.store.migrateLegacySettings()
    }
  }
})

import { defineStore } from 'pinia'
import type { MlProgressInfo } from '@/types/MachineTranslation'
import { NexonL10nDataLang } from '@/types/OutsourcedData'

export type MtTaskAction = 'translate' | 'clear'
export type MtLangStatus = 'idle' | 'translating' | 'clearing' | 'done'

export interface MtCommand {
  seq: number
  action: MtTaskAction
  lang: NexonL10nDataLang
}

function createInitialLangStatus(): Record<NexonL10nDataLang, MtLangStatus> {
  return Object.fromEntries(
    NexonL10nDataLang.map((lang) => [lang, 'idle'])
  ) as Record<NexonL10nDataLang, MtLangStatus>
}

export const useI18nTlControl = defineStore('I18nTlControl', {
  state: () => ({
    command: null as MtCommand | null,
    commandSeq: 0,
    activeAction: null as MtTaskAction | null,
    activeLang: null as NexonL10nDataLang | null,
    langStatus: createInitialLangStatus(),
    progress: { completed: -1, total: -1 } as MlProgressInfo
  }),
  getters: {
    isBusy: (state) => state.activeAction !== null
  },
  actions: {
    requestTranslate(lang: NexonL10nDataLang) {
      if (this.activeAction !== null) return
      this.commandSeq += 1
      this.activeAction = 'translate'
      this.activeLang = lang
      this.langStatus[lang] = 'translating'
      this.progress = { completed: 0, total: 0 }
      this.command = { seq: this.commandSeq, action: 'translate', lang }
    },
    requestClear(lang: NexonL10nDataLang) {
      if (this.activeAction !== null) return
      this.commandSeq += 1
      this.activeAction = 'clear'
      this.activeLang = lang
      this.langStatus[lang] = 'clearing'
      this.command = { seq: this.commandSeq, action: 'clear', lang }
    },
    markComplete(lang: NexonL10nDataLang, action?: MtTaskAction) {
      this.langStatus[lang] = action === 'translate' ? 'done' : 'idle'
      if (this.activeLang === lang) {
        this.activeAction = null
        this.activeLang = null
      }
      this.command = null
    },
    initAll() {
      this.command = null
      this.activeAction = null
      this.activeLang = null
      this.langStatus = createInitialLangStatus()
      this.progress = { completed: -1, total: -1 }
    },
    updateProgress(completed: number, total: number) {
      this.progress = { completed, total }
    }
  }
})

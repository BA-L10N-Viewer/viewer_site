import { defineStore } from 'pinia'

/* Selections of the Advanced Search page. Kept in memory for the whole
   visit (cleared on app start), so every story type's filter survives
   type switches and page navigation within the session. */
export interface NormalSearchVars {
  selectType: string
  selectEventName: string
  selectBondChar: string
  selectMainVolume: string
  selectMainChapter: string
  selectSideChapter: string
  selectShortChapter: string
}

export const useSearchVars = defineStore('search', {
  state: () => {
    return {
      s_cascaderMode: [],
      n_selectType: '',
      n_selectEventName: '',
      n_selectBondChar: '',
      n_selectMainVolume: '',
      n_selectMainChapter: '',
      n_selectSideChapter: '',
      n_selectShortChapter: '',
      m_inputQuery: ''
    }
  },
  actions: {
    setSearchModeVars(cascaderMode: []): void {
      this.s_cascaderMode = cascaderMode
    },
    setNormalSearchVars(vars: NormalSearchVars): void {
      this.n_selectType = vars.selectType
      this.n_selectEventName = vars.selectEventName
      this.n_selectBondChar = vars.selectBondChar
      this.n_selectMainVolume = vars.selectMainVolume
      this.n_selectMainChapter = vars.selectMainChapter
      this.n_selectSideChapter = vars.selectSideChapter
      this.n_selectShortChapter = vars.selectShortChapter
    },
    setMomotalkSearchVars(inputQuery: string): void {
      this.m_inputQuery = inputQuery
    },
    clear(): void {
      this.s_cascaderMode = []
      this.n_selectType = ''
      this.n_selectEventName = ''
      this.n_selectBondChar = ''
      this.n_selectMainVolume = ''
      this.n_selectMainChapter = ''
      this.n_selectSideChapter = ''
      this.n_selectShortChapter = ''
      this.m_inputQuery = ''
    }
  }
})

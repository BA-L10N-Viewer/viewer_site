<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useSetting } from '@/stores/setting'
import ScenarioSearchEntryBond from '@/components/search/ScenarioSearchEntryBond.vue'
import ScenarioSearchEntryEvent from '@/components/search/ScenarioSearchEntryEvent.vue'
import ScenarioSearchChapterMetadata from '@/components/search/ScenarioSearchChapterMetadata.vue'
import LangToolbar from '@/components/setting/LangToolbar.vue'
import CharHeaderCard from '@/components/common/CharHeaderCard.vue'
import { getNexonL10nDataFlattened, isMissingL10nText } from '@/tool/StoryTool'
import { activeLangs } from '@/tool/ConstantComputed'
import { useI18n } from 'vue-i18n'
import type {
  I18nBondInfoData,
  I18nBondInfoDataEntry,
  I18nStoryInfoIdToXxhash,
  I18nStoryXxhashToL10nData,
  IndexManifestScenarioChildEntry,
  IndexManifestScenarioData,
  IndexManifestScenarioEntry,
  IndexMomotalkData,
  IndexScenarioInfoToI18nId,
  NexonL10nData,
  NexonL10nDataOfUi,
  StudentInfoDataSimple
} from '@/types/OutsourcedData'
import { NexonL10nDataLangOfUi } from '@/types/OutsourcedData'
import type { HTMLOptionData } from '@/types/CommonType'
import { useSearchVars } from '@/stores/search'
import { preProcessStringForSearch } from '@/tool/SearchTool'

import PvSelect from 'primevue/select'
import PvInputText from 'primevue/inputtext'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import PvMessage from 'primevue/message'
import {
  DirectoryDataCommonFileIndexMomo,
  DirectoryDataCommonFileIndexMomoL2d,
  DirectoryDataCommonFileIndexScenarioI18nEvent,
  DirectoryDataCommonFileIndexScenarioI18nMain,
  DirectoryDataCommonFileIndexScenarioManifestEvent,
  DirectoryDataCommonFileIndexScenarioManifestMain,
  DirectoryDataCommonFileIndexStu,
  DirectoryDataStoryI18nFileI18nBond,
  DirectoryDataStoryI18nFileI18nEventIndex,
  DirectoryDataStoryI18nFileI18nMainIndex,
  DirectoryDataStoryI18nFileI18nStory
} from '@/tool/PreFetchedData'
import { useI18nTlControl } from '@/stores/i18nTlControl'
import { mtCommandWatchCallback } from '@/tool/translate/MtUtils'
import { AsyncTaskPool } from '@/tool/AsyncTaskPool'
import { createDictionaryWithDefault } from '@/tool/Utils'
import { getTranslation } from '@/tool/translate/MtDispatcher'

const selectType = ref('')
const episodeFilter = ref('')
const i18n = useI18n()

/* DATA */
type ChapterMetadata = Record<'name' | 'desc', NexonL10nData>
type ChapterMetadataMt = Record<'name' | 'desc', NexonL10nDataOfUi>
type StoryListItem = { id: string; name: NexonL10nData; desc: NexonL10nData }

const cacheRecoveryMultiStage = ref<boolean>(false)
// for event
const dataSelectEventIndex = ref<HTMLOptionData[]>([])
let dataSelectEventStory = new Map<string, StoryListItem[]>()
let dataSelectEventMetadata = new Map<string, ChapterMetadata>()
const dataSelectEventLoaded = ref(false)
// for bond
const dataSelectCharIndex = ref<HTMLOptionData[]>([])
let dataSelectMmt = new Map<string, { id: number; data: I18nBondInfoDataEntry }[]>()
const dataSelectBondLoaded = ref(false)
// for main / side / short
const dataSelectMainCurrIndex1 = ref<HTMLOptionData[]>([])
const dataSelectMainCurrIndex2 = ref<HTMLOptionData[]>([])
const dataSelectMainCurrStory = ref<StoryListItem[]>([])
const dataSelectMainCurrLoaded = ref(false)

/* SELECTION — one per story type, so switching types keeps every type's filter */
const selectEventName = ref('')
const selectBondChar = ref('')
const selectMainVolume = ref('')
const selectMainChapter = ref('')
const selectSideChapter = ref('')
const selectShortChapter = ref('')

/* volume/chapter metadata */
const selectMainVolumeMetadata = computed<ChapterMetadata | null>(() => {
  if (selectMainVolume.value === '') return null
  const data = dataMainIndexManifest['main'][Number(selectMainVolume.value)]
  if (!data) return null
  return {
    name: dataI18nStoryXxhashToL10n[dataMainI18nKeyToXxhash[data.name]],
    desc: dataI18nStoryXxhashToL10n[dataMainI18nKeyToXxhash[data.desc]]
  }
})

/* side/short share one dropdown; each type keeps its own chapter selection */
const selectOtherChapter = computed<string>({
  get: () => {
    if (selectType.value === 'side') return selectSideChapter.value
    if (selectType.value === 'short') return selectShortChapter.value
    return ''
  },
  set: (newValue) => {
    if (selectType.value === 'side') selectSideChapter.value = newValue
    else if (selectType.value === 'short') selectShortChapter.value = newValue
  }
})

const selectMainChapterMetadata = computed<ChapterMetadata | null>(() => {
  const currType = selectType.value
  if (currType === 'side' || currType === 'short' || currType === 'other') {
    if (selectOtherChapter.value === '') return null
    const data = dataMainIndexManifest[currType][Number(selectOtherChapter.value)]
    if (!data) return null
    return {
      name: dataI18nStoryXxhashToL10n[dataMainI18nKeyToXxhash[data.name]],
      desc: dataI18nStoryXxhashToL10n[dataMainI18nKeyToXxhash[data.desc]]
    }
  } else if (currType === 'main') {
    if (selectMainChapter.value === '') return null
    const vol = dataMainIndexManifest['main'][Number(selectMainVolume.value)]
    const data = vol?.data?.[Number(selectMainChapter.value)]
    if (!data) return null
    return {
      name: dataI18nStoryXxhashToL10n[dataMainI18nKeyToXxhash[data.name]],
      desc: dataI18nStoryXxhashToL10n[dataMainI18nKeyToXxhash[data.desc]]
    }
  }
  return null
})

/* REMOTE DATA */
let dataI18nStoryXxhashToL10n: I18nStoryXxhashToL10nData = {} as I18nStoryXxhashToL10nData
let dataEventI18nKeyToXxhash: I18nStoryInfoIdToXxhash = {} as I18nStoryInfoIdToXxhash
let dataEventIndexManifest: IndexManifestScenarioEntry[] = [] as IndexManifestScenarioEntry[]
let dataEventScenarioIdToI18nKey: IndexScenarioInfoToI18nId = {} as IndexScenarioInfoToI18nId
let dataBondStudentName: StudentInfoDataSimple = {} as StudentInfoDataSimple
let dataBondIndexMomotalkScenario: IndexMomotalkData = {} as IndexMomotalkData
let dataBondScenarioI18n: I18nBondInfoData = {} as I18nBondInfoData
let dataBondL2dData: Record<string, number> = {} as Record<string, number>
let dataMainIndexManifest: IndexManifestScenarioData = {} as IndexManifestScenarioData
let dataMainScenarioIdToI18nKey: IndexScenarioInfoToI18nId = {} as IndexScenarioInfoToI18nId
let dataMainI18nKeyToXxhash: I18nStoryInfoIdToXxhash = {} as I18nStoryInfoIdToXxhash
const dataAllLoaded = ref(false)

async function loadAllData() {
  dataI18nStoryXxhashToL10n = DirectoryDataStoryI18nFileI18nStory.value

  dataEventI18nKeyToXxhash = DirectoryDataStoryI18nFileI18nEventIndex.value
  dataEventIndexManifest = DirectoryDataCommonFileIndexScenarioManifestEvent.value
  dataEventScenarioIdToI18nKey = DirectoryDataCommonFileIndexScenarioI18nEvent.value

  dataBondStudentName = DirectoryDataCommonFileIndexStu.value
  dataBondIndexMomotalkScenario = DirectoryDataCommonFileIndexMomo.value
  dataBondScenarioI18n = DirectoryDataStoryI18nFileI18nBond.value
  dataBondL2dData = DirectoryDataCommonFileIndexMomoL2d.value

  dataMainIndexManifest = DirectoryDataCommonFileIndexScenarioManifestMain.value
  dataMainScenarioIdToI18nKey = DirectoryDataCommonFileIndexScenarioI18nMain.value
  dataMainI18nKeyToXxhash = DirectoryDataStoryI18nFileI18nMainIndex.value

  dataAllLoaded.value = true
}

const setting = useSetting()
const searchCache = useSearchVars()

const categoryOptions = [
  { value: 'main', icon: 'pi-book', labelKey: 'comp-search-scenario-option-main' },
  { value: 'event', icon: 'pi-calendar', labelKey: 'comp-search-scenario-option-event' },
  { value: 'bond', icon: 'pi-heart', labelKey: 'comp-search-scenario-option-bond' },
  { value: 'side', icon: 'pi-users', labelKey: 'comp-search-scenario-option-side' },
  { value: 'short', icon: 'pi-bolt', labelKey: 'comp-search-scenario-option-short' }
] as const

type optionsStoryTypeMain = 'main' | 'side' | 'short' | 'other'

function queryDamnI18nStoryData(key: string) {
  const temp = dataI18nStoryXxhashToL10n[key]
  const warnText = `[NO DATA for ${key}]`
  if (temp === undefined) {
    return {
      j_ja: warnText,
      j_ko: warnText,
      g_ja: warnText,
      g_ko: warnText,
      g_tw: warnText,
      g_tw_cn: warnText,
      g_th: warnText,
      g_en: warnText,
      c_cn: warnText,
      c_cn_tw: warnText
    }
  }
  return temp
}

function loadBondData() {
  const data = dataBondStudentName
  const temp: HTMLOptionData[] = []
  for (const [key, value] of Object.entries(data)) {
    const label = `${key}: ${getNexonL10nDataFlattened(value.Name, activeLangs.value, '/')}`
    temp.push({ value: key, label })
  }
  dataSelectCharIndex.value = temp

  const data2 = dataBondIndexMomotalkScenario
  const data3 = dataBondScenarioI18n
  const temp2 = new Map<string, { id: number; data: I18nBondInfoDataEntry }[]>()
  for (const key of Object.keys(data)) {
    const momoIndex = data2[key]
    if (typeof momoIndex !== 'string' && Array.isArray(momoIndex)) {
      const temp3: { id: number; data: I18nBondInfoDataEntry }[] = []
      for (const storyId of momoIndex) {
        temp3.push({
          id: storyId,
          data: data3[String(storyId)]
        })
      }
      temp2.set(String(key), temp3)
    }
  }
  dataSelectMmt = temp2
  dataSelectBondLoaded.value = dataSelectCharIndex.value.length !== 0 && dataSelectMmt.size !== 0
}

function loadEventData() {
  const dataI18nEvent = dataEventI18nKeyToXxhash
  const data = dataEventIndexManifest
  const temp: HTMLOptionData[] = []
  const tempMeta = new Map<string, ChapterMetadata>()
  for (const entry of data) {
    temp.push({
      label: `${entry.id}: ${getNexonL10nDataFlattened(dataI18nStoryXxhashToL10n[String(dataI18nEvent[entry.name])], activeLangs.value, '/')}`,
      value: String(entry.id)
    })
    tempMeta.set(String(entry.id), {
      name: dataI18nStoryXxhashToL10n[String(dataI18nEvent[entry.name])],
      desc: dataI18nStoryXxhashToL10n[String(dataI18nEvent[entry.desc])]
    })
  }
  dataSelectEventIndex.value = temp
  dataSelectEventMetadata = tempMeta

  const data2 = dataEventScenarioIdToI18nKey
  const tempStories = new Map<string, StoryListItem[]>()
  for (const entry of data) {
    const list: StoryListItem[] = []
    for (const storyId of entry['data']) {
      list.push({
        id: String(storyId),
        name: dataI18nStoryXxhashToL10n[dataI18nEvent[data2[String(storyId)][0]]],
        desc: dataI18nStoryXxhashToL10n[dataI18nEvent[data2[String(storyId)][1]]]
      })
    }
    tempStories.set(entry['id'], list)
  }
  dataSelectEventStory = tempStories
  dataSelectEventLoaded.value = true
}

function loadMainMainData1() {
  const data = dataMainIndexManifest['main']
  dataSelectMainCurrIndex1.value = data.map((entry, idx) => ({
    label: getNexonL10nDataFlattened(
      dataI18nStoryXxhashToL10n[dataMainI18nKeyToXxhash[entry.name]],
      activeLangs.value,
      '/'
    ),
    value: String(idx)
  }))
  dataSelectMainCurrLoaded.value = true
}

function loadMainMainData2() {
  const vol = dataMainIndexManifest['main'][Number(selectMainVolume.value)]
  if (!vol) {
    dataSelectMainCurrIndex2.value = []
    return
  }
  dataSelectMainCurrIndex2.value = vol.data.map((entry, idx) => ({
    label: `${idx + 1}: ${getNexonL10nDataFlattened(dataI18nStoryXxhashToL10n[dataMainI18nKeyToXxhash[entry.name]], activeLangs.value, '/')}`,
    value: String(idx)
  }))
  dataSelectMainCurrLoaded.value = true
}

function loadMainMainDataStory() {
  const vol = dataMainIndexManifest['main'][Number(selectMainVolume.value)]
  const chapter = vol?.data?.[Number(selectMainChapter.value)]
  if (!chapter) {
    dataSelectMainCurrStory.value = []
    return
  }
  dataSelectMainCurrStory.value = chapter.data.map((storyId) => {
    const entryI18n = dataMainScenarioIdToI18nKey[String(storyId)]
    return {
      id: String(storyId),
      name: queryDamnI18nStoryData(String(dataMainI18nKeyToXxhash[String(entryI18n[0])])),
      desc: queryDamnI18nStoryData(String(dataMainI18nKeyToXxhash[String(entryI18n[1])]))
    }
  })
  dataSelectMainCurrLoaded.value = true
}

function loadMainOtherData() {
  const data = dataMainIndexManifest[
    selectType.value as optionsStoryTypeMain
  ] as IndexManifestScenarioChildEntry[] | undefined
  if (!Array.isArray(data)) return
  dataSelectMainCurrIndex2.value = data.map((entry, idx) => ({
    label: `${String(idx + 1).padStart(2, '0')}: ${getNexonL10nDataFlattened(dataI18nStoryXxhashToL10n[dataMainI18nKeyToXxhash[entry.name]], activeLangs.value, '/')}`,
    value: String(idx)
  }))
  dataSelectMainCurrLoaded.value = true
}

function loadMainOtherDataStory() {
  const data = (
    dataMainIndexManifest[selectType.value as optionsStoryTypeMain] as
      | IndexManifestScenarioChildEntry[]
      | undefined
  )?.[Number(selectOtherChapter.value)]?.data
  if (!Array.isArray(data)) {
    dataSelectMainCurrStory.value = []
    return
  }
  dataSelectMainCurrStory.value = data.map((storyId) => {
    const entryI18n = dataMainScenarioIdToI18nKey[String(storyId)]
    return {
      id: String(storyId),
      name: queryDamnI18nStoryData(String(dataMainI18nKeyToXxhash[entryI18n[0]])),
      desc: queryDamnI18nStoryData(String(dataMainI18nKeyToXxhash[entryI18n[1]]))
    }
  })
  dataSelectMainCurrLoaded.value = true
}

/* MACHINE TRANSLATION */
function dataMtGetDefaultData() {
  return {
    name: createDictionaryWithDefault(NexonL10nDataLangOfUi, () => ''),
    desc: createDictionaryWithDefault(NexonL10nDataLangOfUi, () => '')
  }
}

const dataMt = {
  eventMetadata: ref<ChapterMetadataMt>(dataMtGetDefaultData()),
  eventStory: ref<ChapterMetadataMt[]>([]),
  bondStory: ref<ChapterMetadataMt[]>([]),
  mainVolumeMetadata: ref<ChapterMetadataMt>(dataMtGetDefaultData()),
  mainChapterMetadata: ref<ChapterMetadataMt>(dataMtGetDefaultData()),
  mainStory: ref<ChapterMetadataMt[]>([]),
  GetDefaultData: dataMtGetDefaultData
}

const dataMtControl = {
  inProgress: ref(false),
  pinia: useI18nTlControl()
}

const dataMtFunc = {
  _getDataList(length = 0) {
    return Array.from({ length }, () => dataMt.GetDefaultData())
  },
  resetEventData(listLength = 0) {
    dataMt.eventMetadata.value = dataMt.GetDefaultData()
    dataMt.eventStory.value = this._getDataList(listLength)
  },
  resetBondData(listLength = 0) {
    dataMt.bondStory.value = this._getDataList(listLength)
  },
  resetMainVolume() {
    dataMt.mainVolumeMetadata.value = dataMt.GetDefaultData()
  },
  resetMainChapter(listLength = 0) {
    dataMt.mainChapterMetadata.value = dataMt.GetDefaultData()
    dataMt.mainStory.value = this._getDataList(listLength)
  }
}

function clearMtData(baselang: NexonL10nDataLangOfUi) {
  const resetEntry = (entry: ChapterMetadataMt) => {
    entry.name[baselang] = ''
    entry.desc[baselang] = ''
  }
  const resetEntryList = (entrylist: ChapterMetadataMt[]) => {
    for (const entry of entrylist) resetEntry(entry)
  }
  resetEntry(dataMt.eventMetadata.value)
  resetEntryList(dataMt.eventStory.value)
  resetEntryList(dataMt.bondStory.value)
  resetEntry(dataMt.mainVolumeMetadata.value)
  resetEntry(dataMt.mainChapterMetadata.value)
  resetEntryList(dataMt.mainStory.value)
}

async function updateMtData(baselang: NexonL10nDataLangOfUi) {
  if (baselang === 'null') return
  dataMtControl.inProgress.value = true
  clearMtData(baselang)

  const asyncPool = new AsyncTaskPool(8)
  const actualMtLang = setting.auto_i18n_lang
  const currMtService = setting.auto_i18n_service

  const updateNameDescTranslation = (
    oriName: NexonL10nData,
    oriDesc: NexonL10nData,
    target: ChapterMetadataMt
  ) => {
    return async () => {
      target.name[baselang] = await getTranslation(currMtService, oriName[baselang], actualMtLang)
      target.desc[baselang] = await getTranslation(currMtService, oriDesc[baselang], actualMtLang)
    }
  }

  if (selectType.value === 'event' && selectEventName.value !== '') {
    const currMD = dataSelectEventMetadata.get(selectEventName.value)
    if (currMD) {
      asyncPool.addTask(
        updateNameDescTranslation(currMD.name, currMD.desc, dataMt.eventMetadata.value)
      )
    }
    const currStory = dataSelectEventStory.get(selectEventName.value)
    if (currStory) {
      for (const [idx, entry] of currStory.entries()) {
        asyncPool.addTask(
          updateNameDescTranslation(entry.name, entry.desc, dataMt.eventStory.value[idx])
        )
      }
    }
  } else if (selectType.value === 'bond' && selectBondChar.value !== '') {
    const currStory = dataSelectMmt.get(selectBondChar.value)
    if (currStory) {
      for (const [idx, entry] of currStory.entries()) {
        asyncPool.addTask(
          updateNameDescTranslation(entry.data[0], entry.data[1], dataMt.bondStory.value[idx])
        )
      }
    }
  } else if (selectType.value !== '') {
    if (selectType.value === 'main' && selectMainVolume.value !== '') {
      const MD = selectMainVolumeMetadata.value
      if (MD) {
        asyncPool.addTask(
          updateNameDescTranslation(MD.name, MD.desc, dataMt.mainVolumeMetadata.value)
        )
      }
    }
    const activeChapter =
      selectType.value === 'main' ? selectMainChapter.value : selectOtherChapter.value
    if (activeChapter !== '') {
      const MD = selectMainChapterMetadata.value
      if (MD) {
        asyncPool.addTask(
          updateNameDescTranslation(MD.name, MD.desc, dataMt.mainChapterMetadata.value)
        )
      }
      for (const [idx, entry] of dataSelectMainCurrStory.value.entries()) {
        asyncPool.addTask(
          updateNameDescTranslation(entry.name, entry.desc, dataMt.mainStory.value[idx])
        )
      }
    }
  }
  await asyncPool.runAll(dataMtControl.pinia.updateProgress)
  dataMtControl.inProgress.value = false
}

/* FILTERED RESULT LISTS */
function matchesEpisodeQuery(item: { id: string | number; name?: NexonL10nData; desc?: NexonL10nData }): boolean {
  const q = preProcessStringForSearch(episodeFilter.value.trim().toLowerCase())
  if (!q) return true
  if (String(item.id).includes(q)) return true
  for (const val of Object.values(item.name || {})) {
    if (val && preProcessStringForSearch(val.toLowerCase()).includes(q)) return true
  }
  for (const val of Object.values(item.desc || {})) {
    if (val && preProcessStringForSearch(val.toLowerCase()).includes(q)) return true
  }
  return false
}

const currentEventStories = computed(() => {
  const list = dataSelectEventStory.get(selectEventName.value) || []
  return list
    .map((entry, idx) => ({ entry, idx }))
    .filter(({ entry }) => matchesEpisodeQuery(entry))
})

const currentBondStories = computed(() => {
  const list = dataSelectMmt.get(selectBondChar.value) || []
  return list
    .map((entry, idx) => ({ entry, idx }))
    .filter(({ entry }) =>
      matchesEpisodeQuery({ id: entry.id, name: entry.data?.[0], desc: entry.data?.[1] })
    )
})

const currentMainStories = computed(() =>
  dataSelectMainCurrStory.value
    .map((entry, idx) => ({ entry, idx }))
    .filter(({ entry }) => matchesEpisodeQuery(entry))
)

const totalCurrentResults = computed(() => {
  if (selectType.value === 'event') return (dataSelectEventStory.get(selectEventName.value) || []).length
  if (selectType.value === 'bond') return (dataSelectMmt.get(selectBondChar.value) || []).length
  if (selectType.value !== '') return dataSelectMainCurrStory.value.length
  return 0
})

const filteredCurrentCount = computed(() => {
  if (selectType.value === 'event') return currentEventStories.value.length
  if (selectType.value === 'bond') return currentBondStories.value.length
  if (selectType.value !== '') return currentMainStories.value.length
  return 0
})

const hasSelectedTarget = computed(() => {
  if (selectType.value === 'event') return selectEventName.value !== ''
  if (selectType.value === 'bond') return selectBondChar.value !== ''
  if (selectType.value === 'main') return selectMainChapter.value !== ''
  if (selectType.value !== '') return selectOtherChapter.value !== ''
  return false
})

function storyHasVisibleDesc(entry: StoryListItem, mt?: ChapterMetadataMt): boolean {
  return activeLangs.value.some(
    (lang) => !isMissingL10nText(entry.desc?.[lang]) || !isMissingL10nText(mt?.desc?.[lang])
  )
}

const eventListHasAnyDesc = computed(() => {
  if (!dataSelectEventLoaded.value) return false
  const list = dataSelectEventStory.get(selectEventName.value) || []
  return list.some((entry, idx) => storyHasVisibleDesc(entry, dataMt.eventStory.value[idx]))
})

const mainListHasAnyDesc = computed(() =>
  dataSelectMainCurrStory.value.some((entry, idx) =>
    storyHasVisibleDesc(entry, dataMt.mainStory.value[idx])
  )
)

const currentListHasAnyDesc = computed(() => {
  if (selectType.value === 'event') return eventListHasAnyDesc.value
  if (selectType.value === 'bond') return false
  if (selectType.value !== '') return mainListHasAnyDesc.value
  return false
})

const isEventCompact = computed(() => !setting.show_story_desc || !eventListHasAnyDesc.value)
const isMainCompact = computed(() => !setting.show_story_desc || !mainListHasAnyDesc.value)

/* WATCHERS */
watch(
  () => [selectEventName.value, selectBondChar.value],
  ([n1, n2], oldValues) => {
    const [o1, o2] = oldValues || ['', '']
    episodeFilter.value = ''
    if (n1 === '') dataMtFunc.resetEventData()
    else if (n1 !== o1) {
      const currEvent = dataSelectEventStory.get(n1)
      if (currEvent) dataMtFunc.resetEventData(currEvent.length)
    }
    if (n2 === '') dataMtFunc.resetBondData()
    else if (n2 !== o2) {
      const currChar = dataSelectMmt.get(n2)
      if (currChar) dataMtFunc.resetBondData(currChar.length)
    }
  },
  { immediate: true }
)

watch(
  () => dataMtControl.pinia.command,
  async (cmd) => {
    await mtCommandWatchCallback(cmd, updateMtData, clearMtData, dataMtControl.pinia.markComplete)
  }
)

watch(
  () => selectType.value,
  (newValue) => {
    episodeFilter.value = ''
    /* Keep every type's own selection; only rebuild the dropdown/story data
       of the type being entered from its saved selection. */
    if (newValue === 'main') {
      dataSelectMainCurrLoaded.value = false
      loadMainMainData1()
      if (selectMainVolume.value !== '') {
        loadMainMainData2()
        if (selectMainChapter.value !== '') {
          loadMainMainDataStory()
          dataMtFunc.resetMainChapter(dataSelectMainCurrStory.value.length)
        } else {
          dataSelectMainCurrStory.value = []
          dataMtFunc.resetMainChapter()
        }
        dataMtFunc.resetMainVolume()
      } else {
        dataSelectMainCurrIndex2.value = []
        dataSelectMainCurrStory.value = []
        dataMtFunc.resetMainVolume()
        dataMtFunc.resetMainChapter()
      }
      dataSelectMainCurrLoaded.value = true
    } else if (newValue !== '' && newValue !== 'event' && newValue !== 'bond') {
      dataSelectMainCurrLoaded.value = false
      loadMainOtherData()
      if (selectOtherChapter.value !== '') {
        loadMainOtherDataStory()
        dataMtFunc.resetMainChapter(dataSelectMainCurrStory.value.length)
      } else {
        dataSelectMainCurrStory.value = []
        dataMtFunc.resetMainChapter()
      }
      dataSelectMainCurrLoaded.value = true
    }
  }
)

watch(
  () => [setting.ui_lang, activeLangs.value],
  () => {
    if (dataSelectEventLoaded.value) {
      dataSelectEventLoaded.value = false
      loadEventData()
    }
    if (dataSelectBondLoaded.value) {
      dataSelectBondLoaded.value = false
      loadBondData()
    }
    if (dataSelectMainCurrLoaded.value) {
      if (selectType.value === 'main') {
        loadMainMainData1()
        if (selectMainVolume.value !== '') loadMainMainData2()
      } else if (selectType.value !== '' && selectType.value !== 'event' && selectType.value !== 'bond') {
        loadMainOtherData()
      }
    }
  }
)

watch(
  () => selectMainVolume.value,
  (newValue) => {
    episodeFilter.value = ''
    dataSelectMainCurrLoaded.value = false
    if (!cacheRecoveryMultiStage.value) {
      selectMainChapter.value = ''
    }
    cacheRecoveryMultiStage.value = false
    dataMtFunc.resetMainVolume()
    if (newValue !== '') loadMainMainData2()
    else dataSelectMainCurrIndex2.value = []
    dataSelectMainCurrLoaded.value = true
  }
)

function onMainFamilyChapterChange(newValue: string) {
  episodeFilter.value = ''
  dataSelectMainCurrLoaded.value = false
  if (newValue !== '') {
    if (selectType.value === 'main') loadMainMainDataStory()
    else loadMainOtherDataStory()
    cacheRecoveryMultiStage.value = false
    dataMtFunc.resetMainChapter(dataSelectMainCurrStory.value.length)
  } else {
    dataSelectMainCurrStory.value = []
    dataMtFunc.resetMainChapter()
  }
  dataSelectMainCurrLoaded.value = true
}

watch(() => selectMainChapter.value, onMainFamilyChapterChange)

watch(
  () => selectSideChapter.value,
  (newValue) => {
    if (selectType.value === 'side') onMainFamilyChapterChange(newValue)
  }
)

watch(
  () => selectShortChapter.value,
  (newValue) => {
    if (selectType.value === 'short') onMainFamilyChapterChange(newValue)
  }
)

onMounted(async () => {
  await loadAllData()
  loadEventData()
  loadBondData()
  if (
    searchCache.n_selectMainVolume !== '' ||
    searchCache.n_selectMainChapter !== '' ||
    searchCache.n_selectSideChapter !== '' ||
    searchCache.n_selectShortChapter !== ''
  ) {
    cacheRecoveryMultiStage.value = true
  }
  selectType.value = searchCache.n_selectType
  selectEventName.value = searchCache.n_selectEventName
  selectBondChar.value = searchCache.n_selectBondChar
  selectMainVolume.value = searchCache.n_selectMainVolume
  selectMainChapter.value = searchCache.n_selectMainChapter
  selectSideChapter.value = searchCache.n_selectSideChapter
  selectShortChapter.value = searchCache.n_selectShortChapter
})

watch(
  () => [
    selectType.value,
    selectEventName.value,
    selectBondChar.value,
    selectMainVolume.value,
    selectMainChapter.value,
    selectSideChapter.value,
    selectShortChapter.value
  ],
  () => {
    searchCache.setNormalSearchVars({
      selectType: selectType.value,
      selectEventName: selectEventName.value,
      selectBondChar: selectBondChar.value,
      selectMainVolume: selectMainVolume.value,
      selectMainChapter: selectMainChapter.value,
      selectSideChapter: selectSideChapter.value,
      selectShortChapter: selectShortChapter.value
    })
  }
)
</script>

<template>
  <div v-if="!dataAllLoaded" class="loading-inline">
    <span class="pi pi-spin pi-spinner" /> Loading...
  </div>
  <div v-else class="scenario-search-page">
    <header class="search-hero">
      <h1 class="search-h1" v-html="i18n.t('search-h1')" />
      <p class="search-hero-sub">{{ $t('search-story-subtitle') }}</p>
    </header>

    <LangToolbar :show-layout-toggle="false" :show-mt="true" :mt-disabled="!hasSelectedTarget" />

    <!-- Category Pills + Filter Card (with embedded Volume / Chapter / Event metadata) -->
    <section class="search-filter-card surface">
      <div class="category-pills" role="tablist" :aria-label="$t('comp-search-scenario-select-1')">
        <button
          v-for="cat in categoryOptions"
          :key="cat.value"
          type="button"
          role="tab"
          class="category-pill"
          :class="{ active: selectType === cat.value }"
          :aria-selected="selectType === cat.value"
          @click="selectType = cat.value"
        >
          <span :class="['pi', cat.icon]" aria-hidden="true" />
          <span>{{ $t(cat.labelKey) }}</span>
        </button>
      </div>

      <!-- Cascading Filter Selectors + Metadata -->
      <div v-if="selectType === 'event'" class="filter-fields">
        <div class="filter-field">
          <label class="filter-label">{{ $t('comp-search-scenario-select-2') }}</label>
          <PvSelect
            v-model="selectEventName"
            filter
            :placeholder="i18n.t('comp-search-select-placeholder')"
            :options="dataSelectEventIndex"
            optionLabel="label"
            optionValue="value"
            fluid
          />
          <ScenarioSearchChapterMetadata
            v-if="selectEventName !== '' && dataSelectEventMetadata.get(selectEventName)"
            :data="dataSelectEventMetadata.get(selectEventName)!"
            :data-mt="dataMt.eventMetadata.value"
            :embedded="true"
          />
        </div>
      </div>

      <div v-else-if="selectType === 'bond'" class="filter-fields">
        <div class="filter-field">
          <label class="filter-label">{{ $t('comp-search-scenario-select-3') }}</label>
          <PvSelect
            v-model="selectBondChar"
            filter
            :placeholder="i18n.t('comp-search-select-placeholder')"
            :options="dataSelectCharIndex"
            optionLabel="label"
            optionValue="value"
            fluid
          />
        </div>
        <PvMessage v-if="selectBondChar === '10041'" severity="info" icon="pi pi-external-link">
          <span>
            Yay!&nbsp;<RouterLink to="/misakiii"
              ><span style="text-decoration-line: underline">Misakiii!</span></RouterLink
            >
          </span>
        </PvMessage>
      </div>

      <div v-else-if="selectType === 'main'" class="filter-fields filter-fields-grid">
        <div class="filter-field">
          <label class="filter-label">{{ $t('comp-search-scenario-select-4') }}</label>
          <PvSelect
            v-model="selectMainVolume"
            filter
            :placeholder="i18n.t('comp-search-select-placeholder')"
            :options="dataSelectMainCurrIndex1"
            optionLabel="label"
            optionValue="value"
            fluid
          />
          <ScenarioSearchChapterMetadata
            v-if="selectMainVolumeMetadata"
            :data="selectMainVolumeMetadata"
            :data-mt="dataMt.mainVolumeMetadata.value"
            :embedded="true"
          />
        </div>
        <div class="filter-field">
          <label class="filter-label">{{ $t('comp-search-scenario-select-5') }}</label>
          <PvSelect
            v-model="selectMainChapter"
            filter
            :disabled="selectMainVolume === ''"
            :placeholder="i18n.t('comp-search-select-placeholder')"
            :options="dataSelectMainCurrIndex2"
            optionLabel="label"
            optionValue="value"
            fluid
          />
          <ScenarioSearchChapterMetadata
            v-if="selectMainChapterMetadata"
            :data="selectMainChapterMetadata"
            :data-mt="dataMt.mainChapterMetadata.value"
            :embedded="true"
          />
        </div>
      </div>

      <div v-else-if="selectType !== ''" class="filter-fields">
        <div class="filter-field">
          <label class="filter-label">{{ $t('comp-search-scenario-select-6') }}</label>
          <PvSelect
            v-model="selectOtherChapter"
            filter
            :placeholder="i18n.t('comp-search-select-placeholder')"
            :options="dataSelectMainCurrIndex2"
            optionLabel="label"
            optionValue="value"
            fluid
          />
          <ScenarioSearchChapterMetadata
            v-if="selectMainChapterMetadata"
            :data="selectMainChapterMetadata"
            :data-mt="dataMt.mainChapterMetadata.value"
            :embedded="true"
          />
        </div>
      </div>
    </section>

    <!-- Empty prompt when nothing selected yet -->
    <div v-if="!selectType" class="empty-state surface">
      <span class="pi pi-compass empty-state-icon" aria-hidden="true" />
      <p class="empty-state-text">{{ $t('search-story-pick-category') }}</p>
    </div>

    <div v-else-if="!hasSelectedTarget" class="empty-state surface">
      <span class="pi pi-filter empty-state-icon" aria-hidden="true" />
      <p class="empty-state-text">{{ $t('search-story-pick-target') }}</p>
    </div>

    <!-- Results Section -->
    <template v-else>
      <div class="results-bar">
        <h2 class="results-heading">
          <span>{{ $t('comp-search-scenario-select-result') }}</span>
          <span v-if="totalCurrentResults > 0" class="results-count">
            {{
              episodeFilter
                ? `${filteredCurrentCount} / ${totalCurrentResults}`
                : totalCurrentResults
            }}
          </span>
        </h2>

        <div class="results-tools">
          <IconField v-if="totalCurrentResults > 5" class="episode-filter-field">
            <InputIcon class="pi pi-search" />
            <PvInputText
              v-model="episodeFilter"
              size="small"
              :placeholder="$t('search-story-filter-episodes')"
              :aria-label="$t('search-story-filter-episodes')"
            />
          </IconField>

          <button
            v-if="selectType !== 'bond' && totalCurrentResults > 0 && currentListHasAnyDesc"
            type="button"
            class="desc-toggle-btn"
            :class="{ active: setting.show_story_desc }"
            :aria-pressed="setting.show_story_desc"
            @click="setting.show_story_desc = !setting.show_story_desc"
          >
            <span class="pi pi-align-left" aria-hidden="true" />
            <span>{{ $t('search-story-toggle-desc') }}</span>
          </button>
        </div>
      </div>

      <!-- EVENT -->
      <div v-if="selectType === 'event'">
        <div :class="isEventCompact ? 'search-results-grid' : 'search-results-list'">
          <ScenarioSearchEntryEvent
            v-for="{ entry, idx } in currentEventStories"
            :key="`${entry.id}-${idx}`"
            :data_no="idx + 1"
            :data="entry"
            :data-mt="dataMt.eventStory.value[idx] || dataMt.GetDefaultData()"
            :compact="isEventCompact"
          />
        </div>
      </div>

      <!-- BOND -->
      <div v-else-if="selectType === 'bond'">
        <div class="bond-char-sheet">
          <CharHeaderCard :char-id="selectBondChar" />
        </div>
        <div class="search-results-grid">
          <ScenarioSearchEntryBond
            v-for="{ entry, idx } in currentBondStories"
            :key="`${entry.id}-${idx}`"
            :char_id="selectBondChar"
            :data_no="idx + 1"
            :data="entry"
            :data-mt="dataMt.bondStory.value[idx]?.name || {}"
            :is-l2d="entry.id === dataBondL2dData[selectBondChar]"
          />
        </div>
      </div>

      <!-- MAIN / SIDE / SHORT -->
      <div v-else>
        <div :class="isMainCompact ? 'search-results-grid' : 'search-results-list'">
          <ScenarioSearchEntryEvent
            v-for="{ entry, idx } in currentMainStories"
            :key="`${entry.id}-${idx}`"
            :data_no="idx + 1"
            :data="entry"
            :data-mt="dataMt.mainStory.value[idx] || dataMt.GetDefaultData()"
            :compact="isMainCompact"
          />
        </div>
      </div>

      <div
        v-if="totalCurrentResults > 0 && filteredCurrentCount === 0"
        class="empty-state surface"
      >
        <span class="pi pi-search empty-state-icon" aria-hidden="true" />
        <p class="empty-state-text">{{ $t('search-no-results') }}</p>
      </div>
    </template>
  </div>
</template>

<style scoped>
.scenario-search-page {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.search-hero {
  text-align: center;
  margin-bottom: 0.25rem;
}

.search-hero .search-h1 {
  margin-bottom: 0.35rem;
}

.search-hero-sub {
  margin: 0;
  font-size: 0.875rem;
  color: var(--text-muted);
}

.search-filter-card {
  padding: 1rem 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
}

.category-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.category-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.42rem 0.85rem;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--surface-muted);
  color: var(--text-color);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease,
    color 0.15s ease;
}

.category-pill:hover {
  border-color: var(--p-primary-400);
}

.category-pill.active {
  background: color-mix(in srgb, var(--p-primary-500) 14%, var(--surface-card));
  border-color: color-mix(in srgb, var(--p-primary-500) 55%, var(--border-color));
  color: var(--p-primary-600);
  font-weight: 600;
}

:root.p-dark .category-pill.active {
  background: color-mix(in srgb, var(--p-primary-500) 22%, var(--surface-card));
  border-color: color-mix(in srgb, var(--p-primary-400) 55%, var(--border-color));
  color: var(--p-primary-300);
}

.filter-fields {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.filter-fields-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.filter-field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
}

.filter-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--text-muted);
}

.results-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem 0.75rem;
  margin-top: 0.25rem;
}

.results-heading {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-strong);
}

.results-count {
  display: inline-flex;
  align-items: center;
  padding: 0.08rem 0.5rem;
  border-radius: 999px;
  background: var(--surface-muted);
  border: 1px solid var(--border-color);
  color: var(--text-muted);
  font-size: 0.75rem;
  font-weight: 600;
}

.results-tools {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.episode-filter-field {
  width: 15rem;
  max-width: 100%;
}

.desc-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.35rem 0.7rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
  background: var(--surface-card);
  color: var(--text-muted);
  font-size: 0.8125rem;
  font-weight: 500;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    color 0.15s ease,
    background-color 0.15s ease;
}

.desc-toggle-btn.active {
  background: color-mix(in srgb, var(--p-primary-500) 12%, var(--surface-card));
  border-color: color-mix(in srgb, var(--p-primary-500) 45%, var(--border-color));
  color: var(--p-primary-600);
  font-weight: 600;
}

:root.p-dark .desc-toggle-btn.active {
  color: var(--p-primary-300);
}

.search-results-list {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  margin-top: 0.25rem;
}

.search-results-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(18rem, 100%), 1fr));
  gap: 0.75rem;
  margin-top: 0.25rem;
}

.bond-char-sheet {
  margin-bottom: 0.875rem;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 0.6rem;
  padding: 2.5rem 1.25rem;
}

.empty-state-icon {
  font-size: 1.75rem;
  color: var(--text-muted);
  opacity: 0.65;
}

.empty-state-text {
  margin: 0;
  font-size: 0.9rem;
  color: var(--text-muted);
}

@media (max-width: 720px) {
  .filter-fields-grid {
    grid-template-columns: 1fr;
  }
  .search-filter-card {
    padding: 0.85rem;
  }
  .episode-filter-field {
    width: 100%;
  }
}
</style>

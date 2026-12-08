<script setup lang="ts">
import { useSetting } from '@/stores/setting'
import { computed, onBeforeUnmount, onMounted, provide, ref, type Ref, watch } from 'vue'
import {
  MOBILE_WIDTH,
  MOBILE_WIDTH_WIDER,
  NexonLangLabelKey,
  NexonLangShortLabel,
  paginationScenarioControl,
  SiteUiLang
} from '@/tool/Constant'
import { onBeforeRouteUpdate, useRoute } from 'vue-router'
import { httpGetAsync, httpGetJsonAsync } from '@/tool/HttpRequest'
import { useWindowSize } from '@vueuse/core'
import ScenarioDialogue from '@/components/scenario/ScenarioDialogue.vue'
import {
  type CommonStoryData,
  type CommonStoryDataDialog,
  type CommonStoryDataEntry,
  type CommonStoryExtBgData,
  type CommonStoryExtBgmData,
  type DirectoryDataCommonI18nFiles,
  type I18nStoryXxhashToL10nData,
  type MomotalkStoryData,
  type MomotalkStoryDataEntry,
  type NexonL10nData,
  NexonL10nDataLang,
  NexonL10nDataLangOfUi,
  type RelatedScenarioInfoData,
  type RelatedScenarioParentInfoData,
  type StudentInfoDataSimple,
  symbolForCommonStoryExtBgData,
  symbolForCommonStoryExtBgmData,
  symbolForDirectoryDataCommonI18nFileScenarioBgm,
  symbolForDirectoryDataCommonI18nFileScenarioSound
} from '@/types/OutsourcedData'
import { useI18nTlControl } from '@/stores/i18nTlControl'
import {
  activeLangs,
  effectiveScenarioLayout,
  primaryLang,
  referenceLangs
} from '@/tool/ConstantComputed'
import { chunk } from 'lodash'
import {
  type MlForMomotalk,
  type MlForScenario,
  type NexonL10nDataMlDataEntry
} from '@/types/MachineTranslation'
import {
  mtCommandWatchCallback,
  symbolForMomotalkMtData,
  symbolForMtProgressBool,
  symbolForScenarioMtData
} from '@/tool/translate/MtUtils'

import PvPaginator from 'primevue/paginator'
import { getScenarioExtraDataById, getScenarioI18nContent } from '@/tool/StoryTool'
import ScenarioSheet from '@/components/scenario/ScenarioSheet.vue'
import PvDivider from 'primevue/divider'
import {
  getScenarioDataStatus,
  inferScenarioMainCategoryById,
  inferScenarioTypeById,
  type ScenarioParentData,
  type ScenarioParentDataBond,
  type ScenarioParentDataEvent,
  type ScenarioParentDataMain,
  type ScenarioRelatedStoryData,
  symbolForScenarioUiDataDisplayType
} from '@/tool/components/Scenario'
import ScenarioRelatedStory from '@/components/scenario/ScenarioRelatedStory.vue'
import {
  DirectoryDataCommonFileIndexRelatedManifestParent,
  DirectoryDataCommonFileIndexRelatedManifestScenario,
  DirectoryDataCommonFileIndexStu,
  DirectoryDataStoryI18nFileI18nStory
} from '@/tool/PreFetchedData'
import { AppPageCategoryToI18nCode, changeAppPageTitle } from '@/tool/AppTitleChanger'
import { useI18n } from 'vue-i18n'
import PvInplace from 'primevue/inplace'
import PvSelectButton from 'primevue/selectbutton'
import PvMessage from 'primevue/message'
import PvButton from 'primevue/button'
import MomotalkUi from '@/components/MomotalkUi.vue'
import LangToolbar from '@/components/setting/LangToolbar.vue'
import { createDictionaryWithDefault } from '@/tool/Utils'
import {
  getScenarioDataEntryCharName,
  clearScenarioMt,
  updateScenarioMt,
  initScenarioMt
} from '@/script/ScenarioUiMt'

// ------------------------------------------------
const setting = useSetting()
const i18n = useI18n()
const router = useRoute()

const scenarioDisplayMode = ref(setting.scenario_display_mode)

const scenarioDataRaw = ref<CommonStoryData>([] as unknown as CommonStoryData)
const scenarioDataText = ref<CommonStoryDataDialog[]>([] as unknown as CommonStoryDataDialog[])
let scenarioNameDesc = ref<NexonL10nData[]>([] as unknown as NexonL10nData[])
let bondStuInfo: StudentInfoDataSimple = DirectoryDataCommonFileIndexStu.value
let scenarioRelatedParentInfo: RelatedScenarioParentInfoData =
  DirectoryDataCommonFileIndexRelatedManifestParent.value
let scenarioRelatedData: RelatedScenarioInfoData =
  DirectoryDataCommonFileIndexRelatedManifestScenario.value
let i18nStoryData: I18nStoryXxhashToL10nData = DirectoryDataStoryI18nFileI18nStory.value
const scenarioRelatedStoryData = ref<ScenarioRelatedStoryData>(
  {} as unknown as ScenarioRelatedStoryData
)
const isAllDataLoaded = ref(false)
const loadError = ref(false)

const scenarioID = ref(String(router.params.storyId))
const scenarioParentData = computed<ScenarioParentData>(() => {
  const type1 = inferScenarioTypeById(scenarioID.value)
  const type2 = type1 === 'main' ? inferScenarioMainCategoryById(scenarioID.value) : type1

  if (type1 === 'main') {
    const pos1 = scenarioRelatedData['main'][scenarioID.value][2][0]
    const pos2 = scenarioRelatedData['main'][scenarioID.value][2][1]
    if (type2 === 'main') {
      return {
        Type: type1,
        Data: {
          Category: type2,
          VolumeName: i18nStoryData[scenarioRelatedParentInfo[`main_${pos1}`][0]],
          ChapterName: i18nStoryData[scenarioRelatedParentInfo[`main_${pos1}_${pos2}`][0]]
        }
      } as ScenarioParentDataMain
    } else
      return {
        Type: type1,
        Data: {
          Category: type2,
          ChapterName: i18nStoryData[scenarioRelatedParentInfo[`main_${pos1}_${pos2}`][0]]
        }
      } as ScenarioParentDataMain
  } else if (type1 === 'bond')
    return {
      Type: type1,
      Data: {
        CharId: scenarioID.value.slice(0, 5),
        CharName: bondStuInfo[scenarioID.value.slice(0, 5)]['Name']
      }
    } as ScenarioParentDataBond
  else {
    return {
      Type: type1,
      Data: {
        EventId: scenarioRelatedData['event'][scenarioID.value][2][0],
        EventName:
          i18nStoryData[
            scenarioRelatedParentInfo[
              `event_${scenarioRelatedData['event'][scenarioID.value][2][0]}`
            ][0]
          ]
      }
    } as ScenarioParentDataEvent
  }
})

const DirectoryDataCommonI18nFileScenarioSound = ref<
  DirectoryDataCommonI18nFiles<{ [p: string]: string }>
>(
  createDictionaryWithDefault(SiteUiLang, () => {
    return {}
  })
)
const DirectoryDataCommonI18nFileScenarioBgm = ref<
  DirectoryDataCommonI18nFiles<{ [p: string]: string }>
>(
  createDictionaryWithDefault(SiteUiLang, () => {
    return {}
  })
)
const DirectoryDataStoryExtFileBg = ref<CommonStoryExtBgData>({} as CommonStoryExtBgData)
const DirectoryDataStoryExtFileBgm = ref<CommonStoryExtBgmData>({} as CommonStoryExtBgmData)

provide(symbolForCommonStoryExtBgData, DirectoryDataStoryExtFileBg)
provide(symbolForCommonStoryExtBgmData, DirectoryDataStoryExtFileBgm)
provide(symbolForDirectoryDataCommonI18nFileScenarioSound, DirectoryDataCommonI18nFileScenarioSound)
provide(symbolForDirectoryDataCommonI18nFileScenarioBgm, DirectoryDataCommonI18nFileScenarioBgm)
provide(symbolForScenarioUiDataDisplayType, scenarioDisplayMode)

// ------------------------------------------------------------
// MMT
const mmtCharId = ref(scenarioID.value.length === 7 ? Number(scenarioID.value.slice(0, 5)) : -1)
const mmtData = ref<MomotalkStoryData>([] as unknown as MomotalkStoryData)
const mmtDataCurrPos = computed(() => {
  const temp = getScenarioExtraDataById(Number(scenarioID.value))
  return Number(temp.actualScenarioNo) - 1
})
const mmtDataCurrEntry = computed<MomotalkStoryDataEntry | null>(() => {
  if (mmtDataCurrPos.value + 1 <= mmtData.value.length) return mmtData.value[mmtDataCurrPos.value]
  return null
})

async function getScenarioRelatedStoryData(): Promise<ScenarioRelatedStoryData> {
  const scenarioType = inferScenarioTypeById(scenarioID.value)
  const currData = scenarioRelatedData[scenarioType][scenarioID.value]

  const [prevId, nextId] = currData[0]

  let prevData: NexonL10nData[] = []
  let nextData: NexonL10nData[] = []
  let prevName: NexonL10nData | null = null
  let prevPosString: string | null = null
  let nextName: NexonL10nData | null = null
  let nextPosString: string | null = null

  if (prevId) {
    prevData = (await getScenarioI18nContent(Number(prevId))) as NexonL10nData[]
    prevName = prevData[0]

    const temp = getScenarioExtraDataById(Number(prevId))
    if (
      scenarioType === 'main' ||
      (scenarioID.value.startsWith('1100') && scenarioID.value.length === 5)
    )
      prevPosString = `${temp.actualScenarioNo}-${temp.isAfterBattle ? 'B' : 'A'}`
    else prevPosString = `${temp.actualScenarioNo}`
  }
  if (nextId) {
    nextData = (await getScenarioI18nContent(Number(nextId))) as NexonL10nData[]
    nextName = nextData[0]

    const temp = getScenarioExtraDataById(Number(nextId))
    if (
      scenarioType === 'main' ||
      (scenarioID.value.startsWith('1100') && scenarioID.value.length === 5)
    )
      nextPosString = `${temp.actualScenarioNo}-${temp.isAfterBattle ? 'B' : 'A'}`
    else nextPosString = `${temp.actualScenarioNo}`
  }
  return {
    Prev: { Id: prevId, Name: prevName, PosString: prevPosString },
    Next: { Id: nextId, Name: nextName, PosString: nextPosString }
  }
}

// --------------------- PAGINATION CONFIG ---------------------
const pagination_length = ref([0, 0] as [number, number])
const pagination_length_curr = computed(() =>
  scenarioDisplayMode.value === 1 ? pagination_length.value[1] : pagination_length.value[0]
)
const pagination_currPage = ref([1, 1] as [number, number])
const pagination_currPage_curr = computed({
  get: () =>
    scenarioDisplayMode.value === 1 ? pagination_currPage.value[1] : pagination_currPage.value[0],
  set: (value: number) => {
    if (scenarioDisplayMode.value === 1) pagination_currPage.value[1] = value
    else pagination_currPage.value[0] = value
  }
})
const pagination_currPage_cache = ref([1, 1] as [number, number])
const pagination_currPage_cache_curr = computed({
  get: () =>
    scenarioDisplayMode.value === 1
      ? pagination_currPage_cache.value[1]
      : pagination_currPage_cache.value[0],
  set: (value: number) => {
    if (scenarioDisplayMode.value === 1) pagination_currPage_cache.value[1] = value
    else pagination_currPage_cache.value[0] = value
  }
})

const pagination_data = [ref([] as CommonStoryDataEntry[][]), ref([] as CommonStoryDataDialog[][])]
const pagination_data_curr = computed(() =>
  scenarioDisplayMode.value === 1 ? pagination_data[1].value : pagination_data[0].value
)

const pagination_template = computed(() => {
  const width = useWindowSize().width.value

  if (width <= MOBILE_WIDTH) return 'PrevPageLink CurrentPageReport NextPageLink'
  else if (width <= MOBILE_WIDTH_WIDER)
    return 'PrevPageLink PageLinks NextPageLink RowsPerPageDropdown'
  else
    return 'FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown JumpToPageInput'
})

watch(
  () => setting.scenario_pagination_perPage,
  (newValue) => {
    updatePaginationData(newValue)
  }
)

function updatePaginationData(currPerSize: number = -1) {
  pagination_length.value = [scenarioDataRaw.value.length, scenarioDataText.value.length]

  const perSize = currPerSize === -1 ? setting.scenario_pagination_perPage : currPerSize
  pagination_data[0].value = chunk(scenarioDataRaw.value, perSize) as CommonStoryDataEntry[][]
  pagination_data[1].value = chunk(scenarioDataText.value, perSize) as CommonStoryDataDialog[][]
}

function initPagination() {
  pagination_currPage.value = [1, 1]
  pagination_currPage_cache.value = [1, 1]
  updatePaginationData()
}

const htmlAnchorMainTableTop: Ref<HTMLAnchorElement | null> = ref(null)
watch(
  pagination_currPage_curr,
  () => {
    //onUpdated(() => {
    if (pagination_currPage_cache_curr.value !== pagination_currPage_curr.value) {
      pagination_currPage_cache_curr.value = pagination_currPage_curr.value

      const targetHeightOffset = htmlAnchorMainTableTop.value?.getBoundingClientRect().y
      if (targetHeightOffset) {
        window.scrollBy({
          left: 0,
          top: targetHeightOffset - 70,
          behavior: 'smooth'
        })
      } else {
        console.error(`PAGINATION REPOSITION FAILED, offset = ${targetHeightOffset}`)
      }
    }
  },
  { flush: 'post' }
)

// -------------------------------------------------------------

// --------------------- ML AUTO TRANSLATE ---------------------
// 创建每句台词对应的对应表
const tableDialogueTranslated: Ref<MlForScenario> = ref(
  createDictionaryWithDefault(
    NexonL10nDataLangOfUi,
    () => new Map<string, NexonL10nDataMlDataEntry>()
  )
)
const tableMmtTranslated = ref<MlForMomotalk>([] as unknown as MlForMomotalk)
const scenarioNameDescMt = ref<NexonL10nData[]>([] as unknown as NexonL10nData[])

const mtControl = {
  inProgress: ref(false),
  pinia: useI18nTlControl()
}

function clearMlTranslation(baselang: NexonL10nDataLang) {
  clearScenarioMt(
    baselang,
    scenarioNameDescMt,
    tableMmtTranslated,
    tableDialogueTranslated,
    mmtCharId,
    mmtDataCurrPos,
    mmtDataCurrEntry
  )
}

async function updateMlTranslation(baselang: NexonL10nDataLang) {
  await updateScenarioMt(
    baselang,
    setting.auto_i18n_lang,
    setting.auto_i18n_service,
    mtControl.inProgress,
    mtControl.pinia,
    scenarioNameDesc,
    scenarioNameDescMt,
    scenarioDataText,
    tableMmtTranslated,
    tableDialogueTranslated,
    mmtCharId,
    mmtDataCurrPos,
    mmtDataCurrEntry
  )
}

function initMlData(initMmt: boolean = false) {
  initScenarioMt(
    initMmt,
    mmtData,
    scenarioNameDescMt,
    tableMmtTranslated,
    tableDialogueTranslated,
    mmtCharId,
    mmtDataCurrPos,
    mmtDataCurrEntry
  )
}

watch(
  () => mtControl.pinia.command,
  async (cmd) => {
    await mtCommandWatchCallback(
      cmd,
      updateMlTranslation,
      clearMlTranslation,
      mtControl.pinia.markComplete
    )
  }
)

provide(symbolForScenarioMtData, tableDialogueTranslated)
provide(symbolForMomotalkMtData, tableMmtTranslated)
provide(symbolForMtProgressBool, mtControl.inProgress)
// -------------------------------------------------------------

const parallelTableMinWidth = computed(() => {
  const count = activeLangs.value.length
  return `calc(7.5rem + ${count} * 14rem)`
})

const titleChanger = ref<() => void>(() => {})

async function loadScenarioData(storyId: string | number) {
  loadError.value = false
  let temp: CommonStoryData = []
  try {
    temp = JSON.parse(await httpGetAsync(`/data/story/normal/${storyId}.json`))
  } catch {
    loadError.value = true
    scenarioDataRaw.value = [] as CommonStoryData
    scenarioDataText.value = [] as CommonStoryDataDialog[]
    return
  }

  /* ScenarioDataRaw */
  scenarioDataRaw.value = [] as CommonStoryData
  scenarioDataText.value = [] as CommonStoryDataDialog[]
  for (const entry of temp) {
    if (entry.DataType === 'cmd') {
      if (entry.Payload.Type === 'bg') {
        const currBg = DirectoryDataStoryExtFileBg.value[String(entry.Payload.Id)]
        if (currBg && (currBg.BGType === 'Image' || currBg.BGType === 'SpineImage'))
          scenarioDataRaw.value.push(entry)
      } else {
        scenarioDataRaw.value.push(entry)
      }
    } else {
      scenarioDataRaw.value.push(entry)
      scenarioDataText.value.push(entry)
    }
  }
}

onMounted(async () => {
  await Promise.allSettled([
    /* /data/common/i18n/scenario_sound.*.json */
    (async () => {
      for (const lang of SiteUiLang)
        await httpGetJsonAsync(
          DirectoryDataCommonI18nFileScenarioSound.value[lang],
          `/data/common/i18n/scenario_sound.${lang}.json`
        )
    })(),
    /* /data/common/i18n/scenario_bgm.*.json */
    (async () => {
      for (const lang of SiteUiLang)
        await httpGetJsonAsync(
          DirectoryDataCommonI18nFileScenarioBgm.value[lang],
          `/data/common/i18n/scenario_bgm.${lang}.json`
        )
    })(),
    /* Scenario External Data */
    httpGetJsonAsync(DirectoryDataStoryExtFileBg.value, `/data/story/ext/bg.json`),
    httpGetJsonAsync(DirectoryDataStoryExtFileBgm.value, `/data/story/ext/bgm.json`),
    /* Scenario Metadata */
    (async () => {
      scenarioNameDesc.value = (await getScenarioI18nContent(
        Number(scenarioID.value)
      )) as NexonL10nData[]
      scenarioRelatedStoryData.value = await getScenarioRelatedStoryData()
    })(),
    /* Momotalk Data */
    (async () => {
      if (mmtCharId.value !== -1)
        await httpGetJsonAsync(mmtData.value, `/data/story/momotalk/${mmtCharId.value}.json`)
    })()
  ])
  await loadScenarioData(String(router.params.storyId))
  initMlData(true)
  initPagination()

  titleChanger.value = watch(
    () => [setting.ui_lang, scenarioID.value, scenarioNameDesc.value[0], activeLangs.value],
    (newValue) => {
      changeAppPageTitle(
        i18n.t(AppPageCategoryToI18nCode['scenario']),
        newValue[2] as NexonL10nData,
        activeLangs.value
      )
    },
    { immediate: true, flush: 'post' }
  )

  isAllDataLoaded.value = true
})

onBeforeUnmount(() => {
  // stop watcher
  titleChanger.value()
})

onBeforeRouteUpdate(async (to, from) => {
  scenarioID.value = String(to.params.storyId)
  const mmtCharIdNew = scenarioID.value.length === 7 ? Number(scenarioID.value.slice(0, 5)) : -1

  isAllDataLoaded.value = false
  scenarioDisplayMode.value = setting.scenario_display_mode
  await Promise.allSettled([
    loadScenarioData(scenarioID.value),
    (async () => {
      scenarioNameDesc.value = (await getScenarioI18nContent(
        Number(scenarioID.value)
      )) as NexonL10nData[]
      scenarioRelatedStoryData.value = await getScenarioRelatedStoryData()
    })(),
    (async () => {
      if (mmtCharIdNew !== -1) {
        if (mmtCharIdNew !== mmtCharId.value) {
          await httpGetJsonAsync(mmtData.value, `/data/story/momotalk/${mmtCharIdNew}.json`)
        }
      } else {
        mmtData.value = [] as unknown as MomotalkStoryData
      }
    })()
  ])

  if (mmtCharIdNew !== mmtCharId.value) {
    mmtCharId.value = mmtCharIdNew
    initMlData(true)
  } else {
    mmtCharId.value = mmtCharIdNew
    initMlData(false)
  }
  initPagination()

  isAllDataLoaded.value = true
})
</script>

<template>
  <div v-if="!isAllDataLoaded" class="loading-inline">
    <span class="pi pi-spin pi-spinner" /> Loading...
  </div>
  <div v-else-if="loadError || scenarioDataText.length === 0" class="surface scenario-error">
    <span class="pi pi-exclamation-triangle" />
    <span>Story {{ scenarioID }} could not be loaded.</span>
  </div>
  <div v-else>
    <h2 class="section-subtitle">{{ $t('comp-scenario-datasheet-name') }}</h2>
    <ScenarioSheet
      :scenario-desc="scenarioNameDesc[1]"
      :scenario-name="scenarioNameDesc[0]"
      :scenario-desc-mt="scenarioNameDescMt[1]"
      :scenario-name-mt="scenarioNameDescMt[0]"
      :scenario-id="String(scenarioID)"
      :parent-data="scenarioParentData"
      :data-status="getScenarioDataStatus(scenarioDataText[0].Message)"
    />
    <PvDivider />

    <div v-if="mmtCharId !== -1 && mmtDataCurrEntry" class="mmt-inplace-box surface">
      <p class="mmt-inplace-tip">{{ $t('comp-scenario-mmt-p-tip') }}</p>
      <PvInplace>
        <template #display>
          <PvButton
            severity="secondary"
            outlined
            size="small"
            icon="pi pi-comments"
            :label="$t('comp-scenario-mmt-btn-show')"
          />
        </template>
        <template #content>
          <MomotalkUi
            :data_data="mmtDataCurrEntry"
            :data_charname="bondStuInfo[String(mmtCharId)].Name"
            :mmt_entry_pos="mmtDataCurrPos"
            :char_id="mmtCharId"
          />
        </template>
      </PvInplace>
    </div>

    <div class="scenario-controls surface">
      <PvSelectButton
        v-model="scenarioDisplayMode"
        :option-label="(i) => i18n.t(i.label)"
        option-value="value"
        :options="[
          { label: 'comp-scenario-mode-switch-0', value: 0 },
          { label: 'comp-scenario-mode-switch-1', value: 1 }
        ]"
        :allow-empty="false"
      />
      <p class="mode-note">{{ $t('comp-scenario-mode-switch-tip') }}</p>
      <PvMessage severity="warn" size="small" :closable="false">
        {{ $t('comp-scenario-mode-switch-data-tip') }}
      </PvMessage>
    </div>

    <ScenarioRelatedStory
      :prev-id="scenarioRelatedStoryData.Prev.Id"
      :prev-name="scenarioRelatedStoryData.Prev.Name"
      :prev-pos-string="scenarioRelatedStoryData.Prev.PosString"
      :next-id="scenarioRelatedStoryData.Next.Id"
      :next-name="scenarioRelatedStoryData.Next.Name"
      :next-pos-string="scenarioRelatedStoryData.Next.PosString"
      :key="scenarioID"
      info-pos="top"
    />
    <a ref="htmlAnchorMainTableTop"></a>
    <LangToolbar :show-layout-toggle="true" :show-mt="true" />
    <div class="dialogue-table-wrap">
      <table
        id="scnario-main-table"
        class="momotalk-table"
        :class="
          effectiveScenarioLayout === 'parallel'
            ? 'scenario-table-parallel'
            : 'scenario-table-stacked'
        "
      >
        <colgroup v-if="effectiveScenarioLayout === 'parallel'">
          <col class="col-speaker" />
          <col v-for="lang in activeLangs" :key="lang" class="col-lang" />
        </colgroup>
        <thead>
          <tr v-if="effectiveScenarioLayout === 'parallel'">
            <th scope="col" class="th-speaker">{{ $t('comp-mmt-ui-table-th-speaker') }}</th>
            <th
              v-for="(lang, idx) in activeLangs"
              :key="lang"
              scope="col"
              class="th-lang"
              :class="{ 'th-lang-primary': idx === 0 }"
            >
              <span class="th-lang-inner">
                <span v-if="idx === 0" class="pi pi-star-fill th-lang-star" aria-hidden="true" />
                <span class="th-lang-chip">{{ NexonLangShortLabel[lang] }}</span>
                <span>{{ $t(NexonLangLabelKey[lang]) }}</span>
              </span>
            </th>
          </tr>
          <tr v-else>
            <th scope="col" class="th-speaker">{{ $t('comp-mmt-ui-table-th-speaker') }}</th>
            <th scope="col" class="th-stacked-content">
              <span class="th-lang-inner">
                <span class="pi pi-star-fill th-lang-star" aria-hidden="true" />
                <span>{{ $t(NexonLangLabelKey[primaryLang]) }}</span>
                <template v-if="referenceLangs.length">
                  <span class="th-ref-sep">+</span>
                  <span v-for="lang in referenceLangs" :key="lang" class="th-lang-chip">
                    {{ NexonLangShortLabel[lang] }}
                  </span>
                </template>
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          <ScenarioDialogue
            v-for="(entry, idx) in pagination_data_curr[pagination_currPage_curr - 1]"
            :key="`${entry.ActualPos}-${idx}`"
            :data_type="entry.DataType"
            :data_char="getScenarioDataEntryCharName(entry)"
            :data_dialog="entry"
            :entry_pos="entry.ActualPos"
          />
        </tbody>
      </table>
    </div>

    <div class="paginator-wrap">
      <PvPaginator
        v-show="scenarioDisplayMode === 0"
        :rows="setting.scenario_pagination_perPage"
        :total-records="pagination_length[0]"
        :rowsPerPageOptions="paginationScenarioControl.perPage"
        :template="pagination_template"
        @page="
          (value) => {
            pagination_currPage[0] = value.page + 1
          }
        "
        @update:rows="
          (value) => {
            setting.scenario_pagination_perPage = value
          }
        "
      >
        <template #end> Total: {{ pagination_length[0] }} </template>
      </PvPaginator>
      <PvPaginator
        v-show="scenarioDisplayMode === 1"
        :rows="setting.scenario_pagination_perPage"
        :total-records="pagination_length[1]"
        :rowsPerPageOptions="paginationScenarioControl.perPage"
        :template="pagination_template"
        @page="
          (value) => {
            pagination_currPage[1] = value.page + 1
          }
        "
        @update:rows="
          (value) => {
            setting.scenario_pagination_perPage = value
          }
        "
      >
        <template #end> Total: {{ pagination_length[1] }} </template>
      </PvPaginator>
    </div>

    <ScenarioRelatedStory
      :prev-id="scenarioRelatedStoryData.Prev.Id"
      :prev-name="scenarioRelatedStoryData.Prev.Name"
      :prev-pos-string="scenarioRelatedStoryData.Prev.PosString"
      :next-id="scenarioRelatedStoryData.Next.Id"
      :next-name="scenarioRelatedStoryData.Next.Name"
      :next-pos-string="scenarioRelatedStoryData.Next.PosString"
      :key="scenarioID"
      info-pos="bottom"
    />
  </div>
</template>

<style scoped>
.section-subtitle {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-muted);
  margin: 0 0 0.625rem;
}

.scenario-error {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 2rem;
  color: var(--accent-red);
}

.mmt-inplace-box {
  padding: 1rem 1.25rem;
  margin-bottom: 1rem;
}

.mmt-inplace-tip {
  margin: 0 0 0.625rem;
  font-size: 0.875rem;
  color: var(--text-muted);
}

.scenario-controls {
  padding: 1rem 1.25rem;
  margin-bottom: 1rem;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.625rem;
}

.mode-note {
  margin: 0;
  font-size: 0.8125rem;
  color: var(--text-muted);
}

.paginator-wrap {
  margin: 1rem 0;
}

.scenario-table-parallel {
  table-layout: fixed;
  width: 100%;
  min-width: v-bind(parallelTableMinWidth);
}

.scenario-table-parallel .col-speaker {
  width: 7.5rem;
}

.scenario-table-parallel :deep(video) {
  max-width: 100%;
  height: auto;
}

.th-speaker {
  width: 7.5rem;
  min-width: 6.5rem;
  text-align: center !important;
}

.scenario-table-parallel .th-lang {
  color: var(--text-strong) !important;
}

.th-lang-inner {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.th-lang-star {
  font-size: 0.7rem;
  color: var(--p-primary-500);
}

.th-lang-chip {
  display: inline-flex;
  align-items: center;
  padding: 0.05rem 0.35rem;
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 600;
  background: var(--ml-chip-bg);
  border: 1px solid var(--ml-chip-border);
  color: var(--ml-chip-text);
  white-space: nowrap;
}

.th-ref-sep {
  color: var(--text-muted);
  font-weight: 400;
}

@media (max-width: 640px) {
  .th-speaker {
    width: 5.5rem;
    min-width: 5rem;
  }
}
</style>

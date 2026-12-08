<script setup lang="ts">
import { computed, onBeforeMount, onMounted, provide, ref, type Ref, watch } from 'vue'
import { useSetting } from '@/stores/setting'
import CharVoiceNexonUi from '@/components/voice/CharVoiceNexonUi.vue'
import CharVoiceSchaleDbUi from '@/components/voice/CharVoiceSchaleDbUi.vue'
import { useI18n } from 'vue-i18n'
import type { NexonCharVoiceEntry } from '@/types/OutsourcedDataVoice'
import {
  type NexonL10nDataLangOfUi,
  type SchaleDbStuInfoFullVoiceline,
  SchaleDbStuInfoFullVoicelineCategory
} from '@/types/OutsourcedData'
import { httpGetAsync, httpGetJsonAsync } from '@/tool/HttpRequest'
import { symbolDataCharVoiceI18n } from '@/types/CharVoiceComp'
import {
  clearNexonCharVoiceBattleMtData,
  clearNexonCharVoiceEventMtData,
  clearNexonCharVoiceNormalMtData,
  clearSchaleDbVoiceCategoryMtData,
  initNexonCharVoiceBattleMtData,
  initNexonCharVoiceEventMtData,
  initNexonCharVoiceNormalMtData,
  initSchaleDbVoiceCategoryMtData,
  type NexonCharVoiceMtData,
  type SchaleDbStuVoicelineMtData,
  updateNexonCharVoiceBattleMtData,
  updateNexonCharVoiceEventMtData,
  updateNexonCharVoiceNormalMtData,
  updateSchaleDbVoiceCategoryMtData
} from '@/script/CharVoiceMt'
import { mtCommandWatchCallback } from '@/tool/translate/MtUtils'
import { useI18nTlControl } from '@/stores/i18nTlControl'
import type { MtServiceName } from '@/tool/translate/MtDispatcher'
import { AsyncTaskPool } from '@/tool/AsyncTaskPool'
import { allLangcodeOfSchaleDbBySiteUiLang, SiteUiLang } from '@/tool/Constant'

import PvSelectButton from 'primevue/selectbutton'
import PvInputText from 'primevue/inputtext'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import CharHeaderCard from '@/components/common/CharHeaderCard.vue'
import LangToolbar from '@/components/setting/LangToolbar.vue'
import {
  DirectoryDataCommonFileIndexNpc,
  DirectoryDataCommonFileIndexStu,
  DirectoryDataCommonI18nFileVoiceGroup
} from '@/tool/PreFetchedData'
import { AppPageCategoryToI18nCode, changeAppPageTitle } from '@/tool/AppTitleChanger'
import { type CostumeFilterValue, getCategoryMaxCostumes } from '@/script/CharVoice'

const props = defineProps({
  charId: {
    type: [Number, String],
    required: true
  }
})

const setting = useSetting()
const i18n = useI18n()

const isLoading = ref(true)
const voiceFilterQuery = ref('')
const nexonMaxCostumes = ref(1)
const selectedCostume = ref<CostumeFilterValue>(0)

const sourceOptions = computed(() => [
  { label: i18n.t('char-voice-ui-select-source-nexon'), value: 'nexon' },
  { label: i18n.t('char-voice-ui-select-source-schaledb'), value: 'schaledb' }
])

const costumeOptions = computed<{ label: string; value: CostumeFilterValue }[]>(() => {
  const opts: { label: string; value: CostumeFilterValue }[] = []
  for (let i = 0; i < nexonMaxCostumes.value; i++) {
    opts.push({ label: `#${i + 1}`, value: i })
  }
  opts.push({ label: i18n.t('voice-costume-all'), value: 'all' })
  return opts
})

const charData = Object.assign(
  {},
  DirectoryDataCommonFileIndexStu.value,
  DirectoryDataCommonFileIndexNpc.value
)
let dataVoiceNexon: NexonCharVoiceEntry = {} as unknown as NexonCharVoiceEntry
let dataVoiceSdb: SchaleDbStuInfoFullVoiceline = {} as unknown as SchaleDbStuInfoFullVoiceline
const dataVoiceI18n: Record<SiteUiLang, {}> = DirectoryDataCommonI18nFileVoiceGroup.value
const dataVoiceI18nCurr = ref<{ [key: string]: string }>({})

// --------------------- MT AUTO TRANSLATE ---------------------
const mtController = {
  pinia: useI18nTlControl(),
  inProgress: ref(false)
}

let dataMtVoiceNexon: Ref<NexonCharVoiceMtData> = ref({} as unknown as NexonCharVoiceMtData)
let dataMtVoiceSdb: Ref<SchaleDbStuVoicelineMtData> = ref(
  {} as unknown as SchaleDbStuVoicelineMtData
)

function clearMlTranslation(lang: NexonL10nDataLangOfUi) {
  // Nexon
  clearNexonCharVoiceNormalMtData(dataMtVoiceNexon.value.Normal, lang)
  clearNexonCharVoiceNormalMtData(dataMtVoiceNexon.value.Lobby, lang)
  clearNexonCharVoiceBattleMtData(dataMtVoiceNexon.value.Battle, lang)
  clearNexonCharVoiceEventMtData(dataMtVoiceNexon.value.Event, lang)
  // SchaleDB (Sdb)
  for (const category of SchaleDbStuInfoFullVoicelineCategory) {
    clearSchaleDbVoiceCategoryMtData(dataMtVoiceSdb.value[category], lang)
  }
}

async function updateMlTranslation(baselang: NexonL10nDataLangOfUi) {
  mtController.inProgress.value = true
  clearMlTranslation(baselang)

  const asyncPool = new AsyncTaskPool(8)

  // Nexon
  updateNexonCharVoiceNormalMtData(
    dataVoiceNexon.Normal,
    dataMtVoiceNexon.value.Normal,
    baselang,
    setting.auto_i18n_service as MtServiceName,
    setting.auto_i18n_lang,
    asyncPool
  )
  updateNexonCharVoiceNormalMtData(
    dataVoiceNexon.Lobby || [],
    dataMtVoiceNexon.value.Lobby,
    baselang,
    setting.auto_i18n_service as MtServiceName,
    setting.auto_i18n_lang,
    asyncPool
  )
  updateNexonCharVoiceBattleMtData(
    dataVoiceNexon.Battle || [],
    dataMtVoiceNexon.value.Battle,
    baselang,
    setting.auto_i18n_service as MtServiceName,
    setting.auto_i18n_lang,
    asyncPool
  )
  updateNexonCharVoiceEventMtData(
    dataVoiceNexon.Event || [],
    dataMtVoiceNexon.value.Event,
    baselang,
    setting.auto_i18n_service as MtServiceName,
    setting.auto_i18n_lang,
    asyncPool
  )
  // SchaleDB (Sdb)
  for (const category of SchaleDbStuInfoFullVoicelineCategory) {
    updateSchaleDbVoiceCategoryMtData(
      dataVoiceSdb[category],
      dataMtVoiceSdb.value[category],
      baselang,
      setting.auto_i18n_service as MtServiceName,
      setting.auto_i18n_lang,
      asyncPool
    )
  }

  await asyncPool.runAll(mtController.pinia.updateProgress)
  mtController.inProgress.value = false
}

watch(
  () => mtController.pinia.command,
  async (cmd) => {
    await mtCommandWatchCallback(
      cmd,
      updateMlTranslation,
      clearMlTranslation,
      mtController.pinia.markComplete
    )
  }
)

watch(
  () => setting.ui_lang,
  (newValue) => {
    dataVoiceI18nCurr.value = dataVoiceI18n[newValue]
  }
)

// -------------------------------------------------------------

async function loadAll() {
  await Promise.allSettled([
    httpGetJsonAsync(dataVoiceNexon, `/data/common/voice/${props.charId}.json`),
    (async function (): Promise<void> {
      const rawText = await httpGetAsync(`/data/common/voice_schale/${props.charId}.json`)
      if (rawText !== '') {
        try {
          Object.assign(dataVoiceSdb, JSON.parse(rawText))
        } catch (e) {
          Object.assign(dataVoiceSdb, {
            Normal: [],
            Lobby: [],
            Battle: [],
            Event: []
          })
        }
      } else
        Object.assign(dataVoiceSdb, {
          Normal: [],
          Lobby: [],
          Battle: [],
          Event: []
        })
    })()
  ])

  dataMtVoiceNexon.value = {
    Normal: initNexonCharVoiceNormalMtData(dataVoiceNexon.Normal || []),
    Lobby: initNexonCharVoiceNormalMtData(dataVoiceNexon.Lobby || []),
    Battle: initNexonCharVoiceBattleMtData(dataVoiceNexon.Battle || []),
    Event: initNexonCharVoiceEventMtData(dataVoiceNexon.Event || [])
  }
  dataMtVoiceSdb.value = {
    Normal: initSchaleDbVoiceCategoryMtData(dataVoiceSdb.Normal || []),
    Lobby: initSchaleDbVoiceCategoryMtData(dataVoiceSdb.Lobby || []),
    Battle: initSchaleDbVoiceCategoryMtData(dataVoiceSdb.Battle || []),
    Event: initSchaleDbVoiceCategoryMtData(dataVoiceSdb.Event || [])
  }

  nexonMaxCostumes.value = Math.max(
    getCategoryMaxCostumes(dataVoiceNexon.Normal),
    getCategoryMaxCostumes(dataVoiceNexon.Lobby)
  )
  selectedCostume.value = 0

  dataVoiceI18nCurr.value = dataVoiceI18n[setting.ui_lang]
}

provide(symbolDataCharVoiceI18n, dataVoiceI18nCurr)

onBeforeMount(async function () {
  mtController.pinia.initAll()
  await loadAll()

  isLoading.value = false
})

onMounted(() => {
  watch(
    () => setting.ui_lang,
    (newValue) => {
      changeAppPageTitle(
        i18n.t(AppPageCategoryToI18nCode['voice']),
        charData[String(props.charId)].Name,
        allLangcodeOfSchaleDbBySiteUiLang[newValue]
      )
    },
    { immediate: true }
  )
})
</script>

<template>
  <div v-if="isLoading" class="loading-inline">
    <span class="pi pi-spin pi-spinner" /> Loading...
  </div>
  <div v-if="!isLoading" class="char-voice-page">
    <CharHeaderCard :char-id="charId" current="voice" />

    <LangToolbar :show-layout-toggle="true" :show-mt="true" />

    <div class="char-voice-ui-div">
      <div class="surface voice-tabs-shell">
        <div class="voice-toolbar-bar">
          <div class="voice-search-wrap">
            <IconField class="voice-search-field">
              <InputIcon class="pi pi-search" />
              <PvInputText
                v-model="voiceFilterQuery"
                size="small"
                :placeholder="$t('voice-filter-placeholder')"
                :aria-label="$t('voice-filter-placeholder')"
                fluid
              />
            </IconField>
            <button
              v-if="voiceFilterQuery"
              type="button"
              class="voice-clear-btn"
              :aria-label="$t('search-char-clear')"
              @click="voiceFilterQuery = ''"
            >
              <span class="pi pi-times" />
            </button>
          </div>

          <PvSelectButton
            v-model="setting.char_voice_data_source"
            class="voice-source-switch"
            size="small"
            :allow-empty="false"
            :options="sourceOptions"
            option-label="label"
            option-value="value"
            :aria-label="$t('voice-source-label')"
          />

          <div
            v-if="setting.char_voice_data_source === 'nexon' && nexonMaxCostumes > 1"
            class="voice-costume-bar"
          >
            <span class="voice-costume-label">{{ $t('voice-costume-label') }}</span>
            <div class="costume-switch" role="group" :aria-label="$t('voice-costume-label')">
              <button
                v-for="opt in costumeOptions"
                :key="String(opt.value)"
                type="button"
                class="costume-switch-btn"
                :class="{ active: selectedCostume === opt.value }"
                :aria-pressed="selectedCostume === opt.value"
                @click="selectedCostume = opt.value"
              >
                {{ opt.label }}
              </button>
            </div>
          </div>
        </div>

        <div class="voice-body">
          <CharVoiceNexonUi
            v-show="setting.char_voice_data_source === 'nexon'"
            :dataVoice="dataVoiceNexon"
            :dataVoiceMt="dataMtVoiceNexon"
            :filterQuery="voiceFilterQuery"
            :costumeFilter="selectedCostume"
          />
          <CharVoiceSchaleDbUi
            v-show="setting.char_voice_data_source === 'schaledb'"
            :dataVoice="dataVoiceSdb"
            :dataVoiceMt="dataMtVoiceSdb"
            :filterQuery="voiceFilterQuery"
          />
        </div>

      </div>
    </div>
  </div>
</template>

<style scoped>
.voice-tabs-shell {
  overflow: clip;
}

.voice-body {
  padding: 0.25rem 0.5rem 0.5rem;
}

@media (min-width: 900px) {
  .voice-toolbar-bar {
    position: sticky;
    top: var(--app-header-height, 3.5rem);
    z-index: 5;
  }
}

.voice-toolbar-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.65rem 1rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border-color);
  background: color-mix(in srgb, var(--surface-muted) 55%, var(--surface-card));
}

.voice-search-wrap {
  position: relative;
  flex: 1 1 14rem;
  max-width: 24rem;
  min-width: 0;
}

.voice-costume-bar {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  flex: none;
}

.voice-costume-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--text-muted);
  white-space: nowrap;
}

.costume-switch {
  display: inline-flex;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
  background: var(--surface-card);
  overflow: hidden;
}

.costume-switch-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.3rem 0.65rem;
  border: 0;
  background: transparent;
  color: var(--text-muted);
  font-size: 0.8125rem;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.costume-switch-btn:hover {
  color: var(--text-strong);
  background: var(--surface-hover);
}

.costume-switch-btn + .costume-switch-btn {
  border-left: 1px solid var(--border-color);
}

.costume-switch-btn.active {
  background: color-mix(in srgb, var(--p-primary-500) 14%, var(--surface-card));
  color: var(--p-primary-600);
  font-weight: 600;
}

:root.p-dark .costume-switch-btn.active {
  background: color-mix(in srgb, var(--p-primary-500) 22%, var(--surface-card));
  color: var(--p-primary-300);
}

.voice-search-field :deep(input) {
  padding-right: 2rem;
}

.voice-clear-btn {
  position: absolute;
  right: 0.4rem;
  top: 50%;
  transform: translateY(-50%);
  width: 1.65rem;
  height: 1.65rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
}

.voice-clear-btn:hover {
  background: var(--surface-hover);
  color: var(--text-strong);
}
</style>

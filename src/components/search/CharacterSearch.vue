<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import CharacterSearchEntry from '@/components/search/CharacterSearchEntry.vue'
import LangToolbar from '@/components/setting/LangToolbar.vue'
import { useSetting } from '@/stores/setting'
import { CHAR_NPC_IMG_URL, type SiteUiLang } from '@/tool/Constant'
import type { SchaleDbL10nData, StudentInfoDataSimpleEntry } from '@/types/OutsourcedData'
import { useSearchVars } from '@/stores/search'
import { countCharacterLengthBiased, preProcessStringForSearch } from '@/tool/SearchTool'
import { isMissingL10nText } from '@/tool/StoryTool'

import PvInputText from 'primevue/inputtext'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import PvButton from 'primevue/button'
import {
  DirectoryDataCommonFileIndexNpc,
  DirectoryDataCommonFileIndexStu,
  DirectoryDataCommonSchaleFileLocalization
} from '@/tool/PreFetchedData'

const i18n = useI18n()
const setting = useSetting()
const searchCache = useSearchVars()

const inputQuery = ref('')
const forceShowAll = ref(false)
const isAllDataLoaded = ref(false)

const allCharacters = ref<StudentInfoDataSimpleEntry[]>([])

const SCHOOL_LANG_FALLBACK: Record<SiteUiLang, (keyof SchaleDbL10nData)[]> = {
  en: ['g_en', 'j_ja'],
  zh_CN: ['c_cn', 'g_tw_cn', 'c_zh', 'g_en'],
  zh_TW: ['g_tw', 'c_cn_tw', 'g_en']
}

function isNpcId(charId: number | string): boolean {
  return String(charId) in CHAR_NPC_IMG_URL
}

function getSchoolLabel(schoolKey: string): string {
  if (schoolKey === 'NPC') return 'NPC'
  const dict = DirectoryDataCommonSchaleFileLocalization.value?.School?.[schoolKey]
  if (dict) {
    for (const lang of SCHOOL_LANG_FALLBACK[setting.ui_lang] ?? ['g_en']) {
      const val = dict[lang]
      if (val && !isMissingL10nText(val)) return val
    }
  }
  return schoolKey
}

function matchesEntry(entry: StudentInfoDataSimpleEntry, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true
  if (String(entry.Id).includes(normalizedQuery)) return true

  const nameValues = Object.values(entry.Name || {})
  const familyValues = Object.values(entry.FamilyName || {})

  for (const val of nameValues) {
    if (val && preProcessStringForSearch(val.toLowerCase()).includes(normalizedQuery)) return true
  }
  for (const val of familyValues) {
    if (val && preProcessStringForSearch(val.toLowerCase()).includes(normalizedQuery)) return true
  }

  // Also check combined full name (Family + Name) across shared keys
  for (const key of Object.keys(entry.Name || {})) {
    const k = key as keyof SchaleDbL10nData
    const family = entry.FamilyName?.[k] || ''
    const given = entry.Name?.[k] || ''
    if (family && given) {
      const combined = preProcessStringForSearch(`${family}${given}`.toLowerCase())
      if (combined.includes(normalizedQuery)) return true
    }
  }

  return false
}

const filteredCharacters = computed<StudentInfoDataSimpleEntry[]>(() => {
  const normalizedQuery = preProcessStringForSearch(inputQuery.value.trim().toLowerCase())
  return allCharacters.value.filter((entry) => matchesEntry(entry, normalizedQuery))
})

const hasActiveFilter = computed(
  () =>
    countCharacterLengthBiased(inputQuery.value.trim()) >= 2 ||
    /^\d{3,}$/.test(inputQuery.value.trim())
)

const shouldShowGrid = computed(() => forceShowAll.value || hasActiveFilter.value)

function clearQuery() {
  inputQuery.value = ''
}

function resetFilters() {
  inputQuery.value = ''
  forceShowAll.value = false
}

watch(
  () => inputQuery.value,
  (newValue) => {
    searchCache.setMomotalkSearchVars(newValue)
  }
)

onMounted(() => {
  const merged = Object.assign(
    {},
    DirectoryDataCommonFileIndexNpc.value,
    DirectoryDataCommonFileIndexStu.value
  )
  allCharacters.value = Object.values(merged).sort((a, b) => a.Id - b.Id)
  inputQuery.value = searchCache.m_inputQuery
  isAllDataLoaded.value = true
})
</script>

<template>
  <div v-if="!isAllDataLoaded" class="loading-inline">
    <span class="pi pi-spin pi-spinner" /> Loading...
  </div>
  <div v-else class="char-search">
    <header class="search-hero">
      <h1 class="page-title" v-html="i18n.t('search-mmt-h1')" />
      <p class="search-hero-sub">{{ $t('search-char-subtitle') }}</p>

      <div class="search-input-wrap">
        <IconField class="search-icon-field">
          <InputIcon class="pi pi-search" />
          <PvInputText
            v-model="inputQuery"
            :placeholder="$t('search-char-placeholder')"
            :aria-label="$t('search-char-placeholder')"
            fluid
          />
        </IconField>
        <button
          v-if="inputQuery"
          type="button"
          class="search-clear-btn"
          :aria-label="$t('search-char-clear')"
          @click="clearQuery"
        >
          <span class="pi pi-times" />
        </button>
      </div>
    </header>

    <LangToolbar :show-layout-toggle="false" :show-mt="false" />

    <div class="result-header">
      <h2 class="result-title">
        <span>{{ $t('search-mmt-h3') }}</span>
        <span v-if="shouldShowGrid" class="result-count">{{ filteredCharacters.length }}</span>
      </h2>
      <PvButton
        v-if="hasActiveFilter || forceShowAll"
        severity="secondary"
        text
        size="small"
        @click="resetFilters"
      >
        <span class="pi pi-refresh" />
        <span>{{ $t('search-char-reset') }}</span>
      </PvButton>
    </div>

    <div v-if="!shouldShowGrid" class="search-prompt surface">
      <span class="pi pi-users search-prompt-icon" aria-hidden="true" />
      <p class="search-prompt-text">{{ $t('search-char-empty-prompt') }}</p>
      <PvButton severity="secondary" outlined size="small" @click="forceShowAll = true">
        <span>{{ $t('search-char-show-all', { count: allCharacters.length }) }}</span>
      </PvButton>
    </div>

    <div v-else-if="filteredCharacters.length === 0" class="search-prompt surface">
      <span class="pi pi-search search-prompt-icon" aria-hidden="true" />
      <p class="search-prompt-text">{{ $t('search-no-results') }}</p>
      <PvButton severity="secondary" outlined size="small" @click="resetFilters">
        <span>{{ $t('search-char-reset') }}</span>
      </PvButton>
    </div>

    <ul v-else class="char-list">
      <CharacterSearchEntry
        v-for="item in filteredCharacters"
        :key="item.Id"
        :name="item.Name"
        :family_name="item.FamilyName"
        :char_id="item.Id"
        :school="item.School"
        :school-label="getSchoolLabel(isNpcId(item.Id) ? 'NPC' : item.School || 'ETC')"
      />
    </ul>
  </div>
</template>

<style scoped>
.char-search {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.search-hero {
  max-width: 44rem;
  width: 100%;
  margin: 0 auto 0.25rem;
  text-align: center;
}

.search-hero .page-title {
  margin: 0 0 0.35rem;
}

.search-hero-sub {
  margin: 0 0 1rem;
  font-size: 0.875rem;
  color: var(--text-muted);
}

.search-input-wrap {
  position: relative;
}

.search-icon-field :deep(input) {
  padding-right: 2.25rem;
}

.search-clear-btn {
  position: absolute;
  right: 0.5rem;
  top: 50%;
  transform: translateY(-50%);
  width: 1.75rem;
  height: 1.75rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
}

.search-clear-btn:hover {
  background: var(--surface-hover);
  color: var(--text-strong);
}

.result-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.result-title {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--text-muted);
  margin: 0;
}

.result-count {
  display: inline-flex;
  align-items: center;
  padding: 0.05rem 0.5rem;
  border-radius: 999px;
  background: var(--surface-muted);
  border: 1px solid var(--border-color);
  color: var(--text-strong);
  font-size: 0.75rem;
  font-weight: 600;
}

.search-prompt {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 0.75rem;
  padding: 2.5rem 1.25rem;
}

.search-prompt-icon {
  font-size: 1.75rem;
  color: var(--text-muted);
  opacity: 0.65;
}

.search-prompt-text {
  margin: 0;
  font-size: 0.9rem;
  color: var(--text-muted);
}

.char-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
  gap: 0.75rem;
}
</style>

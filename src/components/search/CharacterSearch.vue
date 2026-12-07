<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import CharacterSearchEntry from '@/components/search/CharacterSearchEntry.vue'
import { useSetting } from '@/stores/setting'
import type {
  SchaleDbL10nData,
  StudentInfoDataSimple,
  StudentInfoDataSimpleEntry
} from '@/types/OutsourcedData'
import { useSearchVars } from '@/stores/search'
import { countCharacterLengthBiased, preProcessStringForSearch } from '@/tool/SearchTool'

import PvInputText from 'primevue/inputtext'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import PvButton from 'primevue/button'
import {
  DirectoryDataCommonFileIndexNpc,
  DirectoryDataCommonFileIndexStu
} from '@/tool/PreFetchedData'

const i18n = useI18n()
const setting = useSetting()
const searchCache = useSearchVars()

const inputQuery = ref('')
const showContent = ref(false)

const isAllDataLoaded = ref(false)

let charDataRaw: StudentInfoDataSimple = {} as unknown as StudentInfoDataSimple
const charData = ref<StudentInfoDataSimpleEntry[]>([])

async function loadAllData() {
  charDataRaw = Object.assign(
    {},
    DirectoryDataCommonFileIndexNpc.value,
    DirectoryDataCommonFileIndexStu.value
  )
}

function updateCharData() {
  const checkInput = (entry: SchaleDbL10nData) => {
    return Object.keys(entry).some((key) => {
      const value = entry[key as keyof SchaleDbL10nData]
      return preProcessStringForSearch(value.toLowerCase()).includes(
        preProcessStringForSearch(inputQuery.value.toLowerCase())
      )
    })
  }

  let temp = []
  for (const entry of Object.values(charDataRaw)) {
    if (checkInput(entry['Name'])) {
      temp.push(entry)
    }
  }
  charData.value = temp
}

watch(
  () => setting.ui_lang,
  () => {
    updateCharData()
  }
)
watch(
  () => inputQuery.value,
  (newValue) => {
    searchCache.setMomotalkSearchVars(newValue)
    showContent.value = countCharacterLengthBiased(newValue) >= 2
  }
)

/* 搜索内容缓存 (instance 级) */
onMounted(async () => {
  await loadAllData()
  isAllDataLoaded.value = true

  inputQuery.value = searchCache.m_inputQuery
  updateCharData()
})
</script>

<template>
  <div v-if="!isAllDataLoaded" class="muted-center">
    <span class="pi pi-spin pi-spinner" /> Loading...
  </div>
  <div v-else class="char-search">
    <header class="search-head">
      <h1 class="page-title" v-html="i18n.t('search-mmt-h1')"></h1>
      <IconField>
        <InputIcon class="pi pi-search" />
        <PvInputText
          v-model="inputQuery"
          :placeholder="i18n.t('search-mmt-input')"
          :aria-label="i18n.t('search-mmt-input')"
          @input="updateCharData"
          fluid
        />
      </IconField>
    </header>

    <h2 class="result-title">
      {{ i18n.t('search-mmt-h3') }}
      <span v-if="showContent" class="result-count">{{ charData.length }}</span>
    </h2>
    <PvButton v-if="!showContent" @click="showContent = true" severity="secondary" size="small"
      >{{ i18n.t('search-mmt-force-show') }}
    </PvButton>
    <ul class="char-list" :key="inputQuery + setting.ui_lang" v-if="showContent">
      <CharacterSearchEntry
        v-for="(item, idx) in charData"
        :key="idx"
        :name="item['Name']"
        :family_name="item['FamilyName']"
        :char_id="item['Id']"
      />
    </ul>
  </div>
</template>

<style scoped>
.muted-center {
  text-align: center;
  color: var(--text-muted);
  padding: 3rem 0;
}
.search-head {
  max-width: 40rem;
  margin: 0 auto 1.5rem;
}
.search-head .page-title {
  text-align: center;
  margin-bottom: 1rem;
}
.result-title {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-muted);
  margin: 0 0 0.75rem;
}
.result-count {
  margin-left: 0.5rem;
  font-weight: 400;
}
.char-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr));
  gap: 0.75rem;
}
</style>
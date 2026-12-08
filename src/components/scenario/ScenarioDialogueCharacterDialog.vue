<script setup lang="ts">
import type { NexonL10nDataLang } from '@/types/OutsourcedData'
import { inject, type Ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { NexonLangLabelKey, NexonLangMap, NexonLangShortLabel } from '@/tool/Constant'
import { isMissingL10nText } from '@/tool/StoryTool'

import PvDataTable from 'primevue/datatable'
import PvColumn from 'primevue/column'
import DialogueTranslated from '../DialogueTranslated.vue'

const dialogRef = inject<
  Ref<{
    data: {
      langs: NexonL10nDataLang[]
      characterName: string[]
      characterNickname: string[]
      characterNameTranslated: string[]
      characterNicknameTranslated: string[]
    }
    close: () => void
  }>
>('dialogRef')!

const dialogData = dialogRef.value.data
const i18n = useI18n()

const dataForTable = computed(() =>
  dialogData.langs.map((lang, i) => ({
    lang,
    uiLang: NexonLangMap[lang] ?? '',
    shortLabel: NexonLangShortLabel[lang] ?? lang,
    fullLabel: i18n.t(NexonLangLabelKey[lang] ?? 'i18n-nexon-null'),
    name: [
      isMissingL10nText(dialogData.characterName[i]) ? '—' : dialogData.characterName[i],
      dialogData.characterNameTranslated[i] || ''
    ],
    nickname: [
      isMissingL10nText(dialogData.characterNickname[i]) ? '—' : dialogData.characterNickname[i],
      dialogData.characterNicknameTranslated[i] || ''
    ]
  }))
)
</script>

<template>
  <PvDataTable :value="dataForTable">
    <PvColumn field="lang" :header="i18n.t('scenario-character-dialog-mobile-table-lang')">
      <template #body="{ data }">
        <span class="dialog-lang-cell">
          <span class="dialog-lang-chip">{{ data.shortLabel }}</span>
          <span class="dialog-lang-name">{{ data.fullLabel }}</span>
        </span>
      </template>
    </PvColumn>
    <PvColumn field="name" :header="i18n.t('scenario-character-dialog-mobile-table-name')">
      <template #body="{ data }">
        <DialogueTranslated
          :content-original="data.name[0]"
          :content-original-lang="data.uiLang"
          :content-translated="data.name[1]"
        />
      </template>
    </PvColumn>
    <PvColumn field="nickname" :header="i18n.t('scenario-character-dialog-mobile-table-nickname')">
      <template #body="{ data }">
        <DialogueTranslated
          :content-original="data.nickname[0]"
          :content-original-lang="data.uiLang"
          :content-translated="data.nickname[1]"
        />
      </template>
    </PvColumn>
  </PvDataTable>
</template>

<style scoped>
.dialog-lang-cell {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
}

.dialog-lang-chip {
  padding: 0.05rem 0.35rem;
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 600;
  background: var(--ml-chip-bg);
  border: 1px solid var(--ml-chip-border);
  color: var(--ml-chip-text);
  white-space: nowrap;
}

.dialog-lang-name {
  font-size: 0.85rem;
  color: var(--text-muted);
}
</style>

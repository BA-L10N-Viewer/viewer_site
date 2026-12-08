<script setup lang="ts">
import { computed, inject, type PropType, type Ref } from 'vue'
import { useSetting } from '@/stores/setting'
import { activeLangs, primaryLang } from '@/tool/ConstantComputed'
import { NexonLangMap, toBcp47Lang } from '@/tool/Constant'
import { getStaticCdnBasepath } from '@/tool/HttpRequest'
import {
  checkDialogueSensei,
  convertMmtMsgToHtml,
  getNexonL10nData,
  isMissingL10nText
} from '@/tool/StoryTool'
import { symbolForMomotalkMtData } from '@/tool/translate/MtUtils'
import DialogueIcon from '@/components/DialogueIcon.vue'
import MultiLangText from '@/components/genetic/MultiLangText.vue'
import type { MlForMomotalk } from '@/types/MachineTranslation'
import type {
  MomotalkStoryDataDialog,
  NexonL10nData,
  NexonL10nDataLang
} from '@/types/OutsourcedData'

const props = defineProps({
  data_dialog: {
    type: Object as PropType<MomotalkStoryDataDialog>,
    required: true
  },
  char_name: {
    type: Object as PropType<NexonL10nData>,
    required: true
  },
  char_id: {
    type: String,
    default: ''
  },
  bond_story_id: {
    type: Number,
    required: true
  },
  dialog_entry_pos: {
    type: Number,
    required: true
  },
  mmt_entry_pos: {
    type: Number,
    required: true
  },
  isGrouped: {
    type: Boolean,
    default: false
  }
})

const setting = useSetting()
const ML_table: Ref<MlForMomotalk> = inject(symbolForMomotalkMtData)!

const isSensei = computed(() => checkDialogueSensei(props.data_dialog.MessageCondition))
const isFeedback = computed(() => props.data_dialog.MessageCondition === 'Feedback')

const avatarUrl = computed(() => {
  if (!props.char_id) return null
  return `${getStaticCdnBasepath('schaledb')}/images/student/collection/${props.char_id}.webp`
})

const REGEX_IMG = /<img.*?\/?>/gi

function extractHtmlImgTag(text: string): string {
  const result = text.match(REGEX_IMG)
  if (result && result.length > 0) return result.join('<br />')
  return ''
}

function formatMmtText(raw: string): string {
  return convertMmtMsgToHtml(raw).replaceAll(REGEX_IMG, '')
}

const imageHtml = computed(() => {
  const primaryMsg = convertMmtMsgToHtml(getNexonL10nData(props.data_dialog.Message, primaryLang.value))
  const fromPrimary = extractHtmlImgTag(primaryMsg)
  if (fromPrimary) return fromPrimary
  const jaMsg = convertMmtMsgToHtml(getNexonL10nData(props.data_dialog.Message, 'j_ja'))
  return extractHtmlImgTag(jaMsg)
})

const mtDialogueByLang = computed<Partial<Record<NexonL10nDataLang, string>>>(() => {
  const result: Partial<Record<NexonL10nDataLang, string>> = {}
  const entryTable = ML_table.value?.[props.mmt_entry_pos]
  if (!entryTable) return result
  for (const lang of activeLangs.value) {
    const val = entryTable[lang]?.[props.dialog_entry_pos]?.dialogue
    if (val) result[lang] = val
  }
  return result
})

const studentSpeakerHeader = computed(() => {
  const names: { text: string; isPrimary: boolean; lang: NexonL10nDataLang; uiLang: string }[] = []
  const seen = new Set<string>()
  const entryTable = ML_table.value?.[props.mmt_entry_pos]

  for (let i = 0; i < activeLangs.value.length; i++) {
    const lang = activeLangs.value[i]
    const mtName = entryTable?.[lang]?.[props.dialog_entry_pos]?.name?.trim() || ''
    const rawName = getNexonL10nData(props.char_name, lang)?.trim() || ''
    const useMt = Boolean(setting.auto_i18n_showauto && mtName)
    const display = useMt ? mtName : rawName
    if (!display || isMissingL10nText(display) || seen.has(display)) continue
    seen.add(display)
    names.push({
      text: display,
      isPrimary: i === 0,
      lang,
      uiLang: useMt ? toBcp47Lang(setting.auto_i18n_lang) : NexonLangMap[lang] ?? ''
    })
  }
  return names
})

const bubbleToneClass = computed(() => {
  if (props.data_dialog.MessageBgColor === 'green') return 'mmt-tone-green'
  if (props.data_dialog.MessageBgColor === 'blue') return 'mmt-tone-blue'
  return ''
})
</script>

<template>
  <div
    class="mmt-row"
    :class="{
      'mmt-row-sensei': isSensei,
      'mmt-row-student': !isSensei,
      'mmt-row-grouped': isGrouped
    }"
  >
    <!-- Student Avatar Column -->
    <div v-if="!isSensei && setting.ui_show_char_icon" class="mmt-avatar-col">
      <DialogueIcon
        v-if="!isGrouped && avatarUrl"
        :icon-url="avatarUrl"
        icon-height="2.75rem"
        :auto-br="false"
      />
    </div>

    <div class="mmt-bubble-col">
      <!-- Speaker Name -->
      <div v-if="!isGrouped" class="mmt-speaker-line">
        <template v-if="isSensei">
          <span class="mmt-speaker-primary">{{ setting.username }}</span>
        </template>
        <template v-else>
          <template v-for="(item, idx) in studentSpeakerHeader" :key="item.lang">
            <span v-if="idx > 0" class="mmt-speaker-sep" aria-hidden="true">·</span>
            <span
              :lang="item.uiLang"
              :class="item.isPrimary ? 'mmt-speaker-primary' : 'mmt-speaker-ref'"
            >
              {{ item.text }}
            </span>
          </template>
        </template>
      </div>

      <!-- Chat Bubble -->
      <div
        class="mmt-bubble"
        :class="[
          isSensei ? 'mmt-bubble-sensei' : 'mmt-bubble-student',
          bubbleToneClass
        ]"
      >
        <div v-if="isFeedback && !isGrouped" class="mmt-feedback-tag">
          <span class="pi pi-reply" aria-hidden="true" />
          <span>{{ $t('comp-mmt-reply-tag') }}</span>
        </div>

        <div v-if="imageHtml" class="mmt-img-wrap" v-html="imageHtml" />

        <MultiLangText
          :data="data_dialog.Message"
          :mt="mtDialogueByLang"
          :transform="formatMmtText"
          :hide-if-all-missing="Boolean(imageHtml)"
        />
      </div>
    </div>
  </div>

  <!-- Bond Story Invite Card -->
  <div v-if="data_dialog.FavorScheduleId !== 0" class="mmt-bond-card">
    <div class="mmt-bond-card-head">
      <span class="pi pi-heart-fill" aria-hidden="true" />
      <span>{{ $t('comp-mmt-bond-card-title') }}</span>
    </div>
    <div class="mmt-bond-card-body">
      <RouterLink :to="`/scenario/${bond_story_id}`" class="mmt-bond-link">
        <span>{{ $t('comp-mmt-ui-table-view-story') }}</span>
        <span class="pi pi-arrow-right" aria-hidden="true" />
      </RouterLink>
    </div>
  </div>
</template>

<style scoped>
.mmt-row {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
}

.mmt-row-grouped {
  margin-top: -0.35rem;
}

.mmt-row-sensei {
  justify-content: flex-end;
}

.mmt-avatar-col {
  width: 2.75rem;
  flex: none;
  display: flex;
  justify-content: center;
  padding-top: 0.125rem;
}

.mmt-bubble-col {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  max-width: min(38rem, 86%);
  min-width: 0;
}

.mmt-row-sensei .mmt-bubble-col {
  align-items: flex-end;
}

.mmt-speaker-line {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0.3rem;
  font-size: 0.8125rem;
  padding: 0 0.2rem;
}

.mmt-speaker-primary {
  font-weight: 600;
  color: var(--text-strong);
}

.mmt-speaker-ref {
  font-size: 0.75rem;
  color: var(--ml-ref-text);
}

.mmt-speaker-sep {
  color: var(--text-muted);
  opacity: 0.6;
}

.mmt-bubble {
  border-radius: 14px;
  padding: 0.6rem 0.875rem;
  border: 1px solid var(--mmt-bubble-border);
  background: var(--mmt-bubble-bg);
  text-align: left;
  min-width: 0;
  max-width: 100%;
}

.mmt-bubble-student {
  border-top-left-radius: 4px;
}

.mmt-bubble-sensei {
  border-top-right-radius: 4px;
  background: var(--mmt-sensei-bg);
  border-color: var(--mmt-sensei-border);
}

.mmt-tone-green :deep(.ml-primary) {
  color: var(--accent-green);
}

.mmt-tone-blue :deep(.ml-primary) {
  color: var(--accent-blue);
}

.mmt-feedback-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  margin-bottom: 0.3rem;
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--text-muted);
}

.mmt-img-wrap {
  margin-bottom: 0.35rem;
}

.mmt-img-wrap:last-child {
  margin-bottom: 0;
}

.mmt-img-wrap :deep(img) {
  display: block;
  max-width: min(100%, 280px);
  border-radius: var(--radius-sm);
}

/* Bond story card */
.mmt-bond-card {
  margin: 0.25rem auto;
  width: min(26rem, 100%);
  border-radius: var(--radius-md);
  border: 1px solid var(--mmt-banner-border);
  overflow: hidden;
  background: var(--surface-card);
}

.mmt-bond-card-head {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.4rem 0.75rem;
  background: var(--mmt-banner-bg);
  color: var(--mmt-banner-text);
  font-size: 0.8125rem;
  font-weight: 600;
  border-bottom: 1px solid var(--mmt-banner-border);
}

.mmt-bond-card-body {
  padding: 0.65rem 0.75rem;
  text-align: center;
}

.mmt-bond-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  width: 100%;
  padding: 0.5rem 0.875rem;
  border-radius: var(--radius-sm);
  background: var(--color-ba-mmt);
  color: #ffffff;
  font-weight: 600;
  font-size: 0.875rem;
  text-decoration: none;
  transition: opacity 0.15s ease;
}

.mmt-bond-link:hover {
  opacity: 0.9;
  text-decoration: none;
}

@media (max-width: 640px) {
  .mmt-bubble-col {
    max-width: 90%;
  }
  .mmt-avatar-col {
    width: 2.25rem;
  }
}
</style>

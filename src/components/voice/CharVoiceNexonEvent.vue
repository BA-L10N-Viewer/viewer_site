<script setup lang="ts">
import { computed, inject, type PropType } from 'vue'
import { useI18n } from 'vue-i18n'
import type {
  NexonCharVoiceEvent,
  NexonCharVoiceEventTranscriptionType
} from '@/types/OutsourcedDataVoice'
import type { NexonCharVoiceEventMtData } from '@/script/CharVoiceMt'
import type {
  I18nStoryInfoIdToXxhash,
  NexonL10nData,
  NexonL10nDataDict,
  NexonL10nDataLang
} from '@/types/OutsourcedData'
import { symbolDataCharVoiceI18n } from '@/types/CharVoiceComp'
import { activeLangs } from '@/tool/ConstantComputed'
import { convertNewlineToBr } from '@/tool/StoryTool'
import { preProcessStringForSearch } from '@/tool/SearchTool'
import {
  DirectoryDataStoryI18nFileI18nEventIndex,
  DirectoryDataStoryI18nFileI18nStory
} from '@/tool/PreFetchedData'
import MultiLangText from '@/components/genetic/MultiLangText.vue'
import PvTag from 'primevue/tag'
import VoiceGroupList, {
  type VoiceBadge,
  type VoiceGroupBlock,
  type VoiceLineItem
} from '@/components/voice/VoiceGroupList.vue'

const props = defineProps({
  dataVoice: {
    type: Array as PropType<NexonCharVoiceEvent>,
    required: true
  },
  dataVoiceMt: {
    type: Object as PropType<NexonCharVoiceEventMtData>,
    required: true
  },
  filterQuery: {
    type: String,
    default: ''
  }
})

const i18n = useI18n()
const dataCharI18n = inject(symbolDataCharVoiceI18n)!
const indexEventI18n: I18nStoryInfoIdToXxhash = DirectoryDataStoryI18nFileI18nEventIndex.value
const i18nStory: NexonL10nDataDict = DirectoryDataStoryI18nFileI18nStory.value

const EVENT_TYPE_TONE: Record<NexonCharVoiceEventTranscriptionType, VoiceBadge['tone']> = {
  FirstTime: 'primary',
  Rerun: 'warn',
  Immortalized: 'info'
}

interface EventVoiceSection {
  eventId: string
  eventName: Partial<NexonL10nData> | null
  groups: VoiceGroupBlock[]
}

const eventSections = computed<EventVoiceSection[]>(() => {
  const langs = activeLangs.value
  const q = preProcessStringForSearch(props.filterQuery.trim().toLowerCase())

  const sections: EventVoiceSection[] = []

  for (const eventEntry of props.dataVoice || []) {
    const eventNameKey = indexEventI18n[`[STORY_EVENT_${eventEntry.EventId}_NAME]`]
    const eventName = eventNameKey ? i18nStory[eventNameKey] ?? null : null

    const eventHeaderMatches =
      !q ||
      eventEntry.EventId.toLowerCase().includes(q) ||
      Object.values(eventName || {}).some(
        (v) => v && preProcessStringForSearch(v.toLowerCase()).includes(q)
      )

    const groups: VoiceGroupBlock[] = eventEntry.Data.map((group) => {
      const title = dataCharI18n.value[`NX.${group.GroupId}`] || group.GroupId
      const explanation = dataCharI18n.value[`NX.${group.GroupId}.Extra`] || ''
      const items: VoiceLineItem[] = []

      for (const [entryIdx, voiceEntry] of group.Data.entries()) {
        for (const transcription of voiceEntry.Transcription) {
          const eventType = transcription.Type
          const data: Partial<Record<NexonL10nDataLang, string>> = {}
          const mt: Partial<Record<NexonL10nDataLang, string>> = {}

          for (const lang of langs) {
            const arr = transcription.Data[lang]
            data[lang] = arr ? convertNewlineToBr(arr.join('<br />')) : ''
            const mtVal =
              props.dataVoiceMt[`${eventEntry.EventId}_${voiceEntry.Id}`]?.Transcription[
                eventType
              ]?.[lang] || ''
            if (mtVal) mt[lang] = convertNewlineToBr(mtVal)
          }

          items.push({
            key: `${voiceEntry.Id}-${eventType}-${entryIdx}`,
            label: `#${entryIdx + 1}`,
            badges: [
              {
                text: i18n.t(`comp-char-voice-nexon-event-type-${eventType}`),
                tone: EVENT_TYPE_TONE[eventType]
              }
            ],
            conditionParam: voiceEntry.Param,
            data,
            mt
          })
        }
      }

      return {
        key: `${eventEntry.EventId}-${group.GroupId}`,
        title,
        explanation: explanation || undefined,
        items
      }
    })

    // Check if anything inside this event matches the query
    if (eventHeaderMatches) {
      sections.push({ eventId: eventEntry.EventId, eventName, groups })
    } else {
      const hasItemMatch = groups.some(
        (g) =>
          preProcessStringForSearch(g.title.toLowerCase()).includes(q) ||
          g.items.some((item) =>
            langs.some(
              (lang) =>
                (item.data[lang] &&
                  preProcessStringForSearch(item.data[lang]!.toLowerCase()).includes(q)) ||
                (item.mt[lang] &&
                  preProcessStringForSearch(item.mt[lang]!.toLowerCase()).includes(q))
            )
          )
      )
      if (hasItemMatch) {
        sections.push({ eventId: eventEntry.EventId, eventName, groups })
      }
    }
  }

  return sections
})
</script>

<template>
  <div v-if="eventSections.length === 0" class="voice-event-empty">
    <span class="pi pi-calendar-times" aria-hidden="true" />
    <span>{{ filterQuery.trim() ? $t('search-no-results') : $t('voice-no-data') }}</span>
  </div>
  <div v-else class="voice-event-sections">
    <section v-for="section in eventSections" :key="section.eventId" class="voice-event-block">
      <header class="voice-event-header">
        <PvTag severity="warn">{{ section.eventId }}</PvTag>
        <div v-if="section.eventName" class="voice-event-title">
          <MultiLangText :data="section.eventName" :hide-missing-refs="true" :compact="true" />
        </div>
      </header>
      <VoiceGroupList :groups="section.groups" :filter-query="filterQuery" />
    </section>
  </div>
</template>

<style scoped>
.voice-event-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 2.5rem 1rem;
  color: var(--text-muted);
}

.voice-event-sections {
  display: flex;
  flex-direction: column;
  gap: 1.75rem;
}

.voice-event-block {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.voice-event-header {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  padding-bottom: 0.65rem;
  border-bottom: 2px solid var(--border-color);
}

.voice-event-title {
  flex: 1;
  min-width: 0;
}

.voice-event-title :deep(.ml-primary) {
  font-size: 1.075rem;
  font-weight: 700;
  color: var(--text-strong);
  line-height: 1.4;
}
</style>

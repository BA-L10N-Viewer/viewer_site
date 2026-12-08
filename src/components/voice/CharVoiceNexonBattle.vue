<script setup lang="ts">
import { computed, inject, type PropType } from 'vue'
import type { NexonCharVoiceBattle } from '@/types/OutsourcedDataVoice'
import type { NexonCharVoiceBattleMtData } from '@/script/CharVoiceMt'
import type { NexonL10nDataLang } from '@/types/OutsourcedData'
import { symbolDataCharVoiceI18n } from '@/types/CharVoiceComp'
import { activeLangs } from '@/tool/ConstantComputed'
import { convertNewlineToBr, getNexonL10nData } from '@/tool/StoryTool'
import VoiceGroupList, {
  type VoiceGroupBlock,
  type VoiceLineItem
} from '@/components/voice/VoiceGroupList.vue'

const props = defineProps({
  dataVoice: {
    type: Array as PropType<NexonCharVoiceBattle>,
    required: true
  },
  dataVoiceMt: {
    type: Object as PropType<NexonCharVoiceBattleMtData>,
    required: true
  },
  filterQuery: {
    type: String,
    default: ''
  }
})

const dataCharI18n = inject(symbolDataCharVoiceI18n)!

const voiceGroups = computed<VoiceGroupBlock[]>(() => {
  const langs = activeLangs.value
  return (props.dataVoice || []).map((group) => {
    const title = dataCharI18n.value[`NX.${group.GroupId}`] || group.GroupId
    const explanation = dataCharI18n.value[`NX.${group.GroupId}.Extra`] || ''

    const items: VoiceLineItem[] = group.Data.map((entry, idx) => {
      const data: Partial<Record<NexonL10nDataLang, string>> = {}
      const mt: Partial<Record<NexonL10nDataLang, string>> = {}

      for (const lang of langs) {
        data[lang] = convertNewlineToBr(getNexonL10nData(entry.Transcription, lang))
        const mtVal = props.dataVoiceMt[entry.Id]?.Transcription[lang] || ''
        if (mtVal) mt[lang] = convertNewlineToBr(mtVal)
      }

      return {
        key: `${entry.Id}-${idx}`,
        label: `#${idx + 1}`,
        data,
        mt
      }
    })

    return {
      key: group.GroupId,
      title,
      explanation: explanation || undefined,
      items
    }
  })
})
</script>

<template>
  <VoiceGroupList :groups="voiceGroups" :filter-query="filterQuery" />
</template>

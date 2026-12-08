<script setup lang="ts">
import { computed, inject, type PropType } from 'vue'
import { useI18n } from 'vue-i18n'
import type { NexonCharVoiceNormal } from '@/types/OutsourcedDataVoice'
import type { NexonCharVoiceNormalMtData } from '@/script/CharVoiceMt'
import type { NexonL10nDataLang } from '@/types/OutsourcedData'
import { symbolDataCharVoiceI18n } from '@/types/CharVoiceComp'
import { activeLangs } from '@/tool/ConstantComputed'
import { convertNewlineToBr } from '@/tool/StoryTool'
import VoiceGroupList, {
  type VoiceGroupBlock,
  type VoiceLineItem
} from '@/components/voice/VoiceGroupList.vue'
import {
  type CostumeFilterValue,
  entryHasCostumeSlot,
  getCategoryMaxCostumes,
  getEntryMaxCostumes,
  getGroupMaxCostumes
} from '@/script/CharVoice'

const props = defineProps({
  dataVoice: {
    type: Array as PropType<NexonCharVoiceNormal>,
    required: true
  },
  dataVoiceMt: {
    type: Object as PropType<NexonCharVoiceNormalMtData>,
    required: true
  },
  filterQuery: {
    type: String,
    default: ''
  },
  costumeFilter: {
    type: [Number, String] as PropType<CostumeFilterValue>,
    default: 0
  }
})

const i18n = useI18n()
const dataCharI18n = inject(symbolDataCharVoiceI18n)!

const categoryMaxCostumes = computed(() => getCategoryMaxCostumes(props.dataVoice))

const voiceGroups = computed<VoiceGroupBlock[]>(() => {
  const langs = activeLangs.value
  const effectiveFilter: CostumeFilterValue =
    categoryMaxCostumes.value > 1 ? props.costumeFilter : 'all'

  const blocks: VoiceGroupBlock[] = []

  for (const group of props.dataVoice || []) {
    const title = dataCharI18n.value[`NX.${group.GroupId}`] || group.GroupId
    const explanation = dataCharI18n.value[`NX.${group.GroupId}.Extra`] || ''
    const groupMaxCostumes = getGroupMaxCostumes(group)
    const items: VoiceLineItem[] = []

    for (const [entryIdx, entry] of group.Data.entries()) {
      const entryMaxCostumes = getEntryMaxCostumes(entry)
      const costumePositions: number[] =
        effectiveFilter === 'all'
          ? Array.from({ length: entryMaxCostumes }, (_, i) => i)
          : [effectiveFilter]

      for (const costumePos of costumePositions) {
        if (!entryHasCostumeSlot(entry, costumePos)) continue

        const data: Partial<Record<NexonL10nDataLang, string>> = {}
        const mt: Partial<Record<NexonL10nDataLang, string>> = {}

        for (const lang of langs) {
          const lines = entry.Transcription[lang]?.[costumePos]
          data[lang] = lines ? convertNewlineToBr(lines.join('<br />')) : ''
          const mtVal = props.dataVoiceMt[entry.Id]?.Transcription[lang]?.[costumePos] || ''
          if (mtVal) mt[lang] = convertNewlineToBr(mtVal)
        }

        items.push({
          key: `${entry.Id}-${costumePos}`,
          label: `#${entryIdx + 1}`,
          badges:
            effectiveFilter === 'all' && groupMaxCostumes > 1
              ? [
                  {
                    text: `${i18n.t('comp-char-voice-costume-id')} ${costumePos + 1}`,
                    tone: 'primary'
                  }
                ]
              : undefined,
          data,
          mt
        })
      }
    }

    if (items.length > 0) {
      blocks.push({
        key: group.GroupId,
        title,
        explanation: explanation || undefined,
        items
      })
    }
  }

  return blocks
})
</script>

<template>
  <VoiceGroupList :groups="voiceGroups" :filter-query="filterQuery" />
</template>

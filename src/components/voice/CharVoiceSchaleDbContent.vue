<script setup lang="ts">
import { computed, type PropType } from 'vue'
import type { SchaleDbVoicelineCategoryMtData } from '@/script/CharVoiceMt'
import type { NexonL10nDataLang, SchaleDbStuInfoFullVoicelineEntry } from '@/types/OutsourcedData'
import { activeLangs } from '@/tool/ConstantComputed'
import { NexonLangMapReverse } from '@/tool/Constant'
import { DirectoryDataCommonSchaleFileLocalization } from '@/tool/PreFetchedData'
import { useSetting } from '@/stores/setting'
import { convertNewlineToBr } from '@/tool/StoryTool'
import VoiceGroupList, {
  type VoiceGroupBlock,
  type VoiceLineItem
} from '@/components/voice/VoiceGroupList.vue'

const props = defineProps({
  dataVoice: {
    type: Array as PropType<SchaleDbStuInfoFullVoicelineEntry[]>,
    required: true
  },
  dataVoiceMt: {
    type: Object as PropType<SchaleDbVoicelineCategoryMtData>,
    required: true
  },
  filterQuery: {
    type: String,
    default: ''
  }
})

const setting = useSetting()
const dataCharI18n = DirectoryDataCommonSchaleFileLocalization.value['VoiceClip']

function splitGroupBase(groupId: string): { base: string; suffix: string } {
  const match = groupId.match(/^(.*?)(\d+)$/)
  if (match && match[1]) {
    return { base: match[1], suffix: match[2] }
  }
  return { base: groupId, suffix: '' }
}

function getLocalizedGroupTitle(base: string, suffix: string): string {
  const i18nEntry = dataCharI18n?.[base]
  if (!i18nEntry) {
    return suffix ? `${base} ${suffix}` : base
  }
  const preferredLang = NexonLangMapReverse[setting.ui_lang][0]
  const raw = i18nEntry[preferredLang] || i18nEntry.g_en || base
  return raw.replaceAll('{0}', suffix).trim()
}

const voiceGroups = computed<VoiceGroupBlock[]>(() => {
  const langs = activeLangs.value
  const grouped = new Map<string, { title: string; items: VoiceLineItem[] }>()

  for (const entry of props.dataVoice || []) {
    const { base, suffix } = splitGroupBase(entry.Group)
    const groupTitle = getLocalizedGroupTitle(base, '').replace(/\s+\d*$/, '').trim() || base
    const itemLabel = suffix ? `#${suffix}` : '#1'

    const data: Partial<Record<NexonL10nDataLang, string>> = {}
    const mt: Partial<Record<NexonL10nDataLang, string>> = {}

    for (const lang of langs) {
      const raw = entry.Transcription[lang] ?? ''
      data[lang] = convertNewlineToBr(raw)
      const mtVal = props.dataVoiceMt[entry.Group]?.Transcription[lang] || ''
      if (mtVal) mt[lang] = convertNewlineToBr(mtVal)
    }

    const item: VoiceLineItem = {
      key: entry.Group,
      label: itemLabel,
      data,
      mt
    }

    const existing = grouped.get(base)
    if (existing) {
      existing.items.push(item)
    } else {
      grouped.set(base, {
        title: groupTitle,
        items: [item]
      })
    }
  }

  return Array.from(grouped.entries()).map(([key, val]) => ({
    key,
    title: val.title,
    items: val.items
  }))
})
</script>

<template>
  <VoiceGroupList :groups="voiceGroups" :filter-query="filterQuery" />
</template>

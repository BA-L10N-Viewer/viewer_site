<script setup lang="ts">
/* Stacked (interlinear) title / place / st / stm / nextEpisode / na / video row */
import { computed, inject, type PropType, type Ref } from 'vue'
import DialogueInfo from '@/components/scenario/DialogueInfo.vue'
import DialogueCmdEntryVideo from '@/components/scenario/cmd/DialogueCmdEntryVideo.vue'
import MultiLangText from '@/components/genetic/MultiLangText.vue'
import { activeLangs } from '@/tool/ConstantComputed'
import { NexonLangShortLabel } from '@/tool/Constant'
import {
  extractVideoIdFromScript,
  getScenarioVideoPaths,
  replaceStoryLineUsernameBlank
} from '@/tool/StoryTool'
import { symbolForScenarioMtData } from '@/tool/translate/MtUtils'
import type { MlForScenario } from '@/types/MachineTranslation'
import type {
  CommonStoryDataDialogDataType,
  CommonStoryDataDialogTextColor,
  NexonL10nData,
  NexonL10nDataLang
} from '@/types/OutsourcedData'

const props = defineProps({
  dialogueContent: {
    type: Object as PropType<NexonL10nData>,
    required: true
  },
  dialogueSelectionGroup: {
    type: Number,
    required: true
  },
  dialogueSelectionToGroup: {
    type: Number,
    required: true
  },
  dialogueDataType: {
    type: String as PropType<CommonStoryDataDialogDataType>,
    required: true
  },
  dialogueTextColor: {
    type: String as PropType<CommonStoryDataDialogTextColor>,
    required: true
  },
  entry_pos: {
    type: Number,
    required: true
  },
  dialogueAbsolutePos: {
    type: Number,
    required: true
  },
  dialogueScript: {
    type: String,
    required: true
  }
})

const ML_table: Ref<MlForScenario> = inject(symbolForScenarioMtData)!

const mtDialogueByLang = computed<Partial<Record<NexonL10nDataLang, string>>>(() => {
  const result: Partial<Record<NexonL10nDataLang, string>> = {}
  const key = String(props.entry_pos)
  for (const lang of activeLangs.value) {
    const val = ML_table.value[lang]?.get(key)?.dialogue
    if (val) result[lang] = val
  }
  return result
})

const tdClass = computed(() => {
  if (props.dialogueDataType === 'title' || props.dialogueDataType === 'nextEpisode') {
    return 'story-dialogue-center'
  }
  if (props.dialogueDataType === 'na') {
    return 'story-dialogue-na'
  }
  return 'story-dialogue-other'
})

const uniqueVideos = computed(() => {
  const vid = extractVideoIdFromScript(props.dialogueScript)
  const grouped = new Map<string, { paths: [string, string]; langs: NexonL10nDataLang[] }>()
  for (const lang of activeLangs.value) {
    const paths = getScenarioVideoPaths(vid, lang)
    const key = `${paths[0]}|${paths[1]}`
    const existing = grouped.get(key)
    if (existing) {
      existing.langs.push(lang)
    } else {
      grouped.set(key, { paths, langs: [lang] })
    }
  }
  return Array.from(grouped.values())
})
</script>

<template>
  <td v-if="dialogueDataType !== 'video'" colspan="2" :class="tdClass">
    <MultiLangText
      :data="dialogueContent"
      :mt="mtDialogueByLang"
      :transform="replaceStoryLineUsernameBlank"
      align="center"
      :inverted="true"
    />
    <DialogueInfo
      :dialogue-selection-to-group="dialogueSelectionToGroup"
      :dialogue-selection-group="dialogueSelectionGroup"
      :dialogue-absolute-pos="dialogueAbsolutePos"
    />
  </td>
  <td v-else colspan="2" class="scenario-video-cell">
    <div v-for="(video, idx) in uniqueVideos" :key="idx" class="scenario-video-item">
      <div v-if="uniqueVideos.length > 1" class="scenario-video-chips">
        <span v-for="lang in video.langs" :key="lang" class="video-lang-chip">
          {{ NexonLangShortLabel[lang] }}
        </span>
      </div>
      <DialogueCmdEntryVideo :data="video.paths" />
    </div>
  </td>
</template>

<style scoped>
td {
  color: var(--scenario-other-text);
  background-color: var(--scenario-other-bg);
}

.scenario-video-cell {
  background-color: var(--surface-card);
  color: var(--text-color);
}

.scenario-video-item + .scenario-video-item {
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--border-color);
}

.scenario-video-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin-bottom: 0.35rem;
}

.video-lang-chip {
  padding: 0.05rem 0.35rem;
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 600;
  background: var(--ml-chip-bg);
  border: 1px solid var(--ml-chip-border);
  color: var(--ml-chip-text);
}

.story-dialogue-center {
  text-align: center;
  color: var(--scenario-title-text);
  background-color: var(--scenario-title-bg);
}

.story-dialogue-na {
  text-align: center;
  font-style: italic;
}

.story-dialogue-other {
  text-align: center;
}
</style>

<script setup lang="ts">
/* Parallel (columns) title / place / st / stm / nextEpisode / na / video row */
import { computed, inject, type PropType, type Ref } from 'vue'
import DialogueInfo from '@/components/scenario/DialogueInfo.vue'
import DialogueCmdEntryVideo from '@/components/scenario/cmd/DialogueCmdEntryVideo.vue'
import MultiLangText from '@/components/genetic/MultiLangText.vue'
import { activeLangs } from '@/tool/ConstantComputed'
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
</script>

<template>
  <template v-if="dialogueDataType === 'video'">
    <td class="scenario-video-lead" />
    <td v-for="lang in activeLangs" :key="lang">
      <DialogueCmdEntryVideo
        :data="getScenarioVideoPaths(extractVideoIdFromScript(dialogueScript), lang)"
      />
    </td>
  </template>
  <template v-else>
    <td :class="[tdClass, 'scenario-other-lead']" />
    <td
      v-for="(lang, idx) in activeLangs"
      :key="lang"
      :class="tdClass"
    >
      <MultiLangText
        :data="dialogueContent"
        :mt="mtDialogueByLang"
        :langs="[lang]"
        :transform="replaceStoryLineUsernameBlank"
        :show-chips="false"
        role-mode="primary"
        align="center"
        :inverted="true"
      />
      <DialogueInfo
        v-if="idx === 0"
        :dialogue-selection-to-group="dialogueSelectionToGroup"
        :dialogue-selection-group="dialogueSelectionGroup"
        :dialogue-absolute-pos="dialogueAbsolutePos"
      />
    </td>
  </template>
</template>

<style scoped>
td {
  color: var(--scenario-other-text);
  background-color: var(--scenario-other-bg);
}

.scenario-video-lead {
  background-color: var(--surface-card);
  color: var(--text-color);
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

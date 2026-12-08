<script setup lang="ts">
/* Stacked (interlinear) option row */
import { computed, inject, type PropType, type Ref } from 'vue'
import DialogueInfo from '@/components/scenario/DialogueInfo.vue'
import DialogueCmdEntry from '@/components/scenario/DialogueCmdEntry.vue'
import MultiLangText from '@/components/genetic/MultiLangText.vue'
import { activeLangs } from '@/tool/ConstantComputed'
import { replaceStoryLineUsernameBlank } from '@/tool/StoryTool'
import { symbolForScenarioUiDataDisplayType } from '@/tool/components/Scenario'
import { symbolForScenarioMtData } from '@/tool/translate/MtUtils'
import { mapDialogueTextColor } from '@/tool/Theme'
import type { MlForScenario } from '@/types/MachineTranslation'
import type {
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
  dialogueSoundFilename: {
    type: String,
    required: true
  }
})

const ML_table: Ref<MlForScenario> = inject(symbolForScenarioMtData)!
const scenarioDisplayMode = inject(symbolForScenarioUiDataDisplayType)!

const mtDialogueByLang = computed<Partial<Record<NexonL10nDataLang, string>>>(() => {
  const result: Partial<Record<NexonL10nDataLang, string>> = {}
  const key = String(props.entry_pos)
  for (const lang of activeLangs.value) {
    const val = ML_table.value[lang]?.get(key)?.dialogue
    if (val) result[lang] = val
  }
  return result
})

const mappedTextColor = computed(() => mapDialogueTextColor(props.dialogueTextColor))
</script>

<template>
  <td class="story-dialogue-option scenario-dialogue" colspan="2">
    <template v-if="dialogueSoundFilename !== '' && scenarioDisplayMode === 0">
      <DialogueCmdEntry
        :data-entry="{
          ActualPos: -1,
          AbsolutePos: dialogueAbsolutePos,
          DataType: 'cmd',
          Payload: { Type: 'sound', Id: dialogueSoundFilename }
        }"
      />
    </template>
    <MultiLangText
      class="story-dialogue-option-content"
      :data="dialogueContent"
      :mt="mtDialogueByLang"
      :transform="replaceStoryLineUsernameBlank"
      :primary-color="mappedTextColor"
      align="right"
    />
    <DialogueInfo
      :dialogue-selection-to-group="dialogueSelectionToGroup"
      :dialogue-selection-group="dialogueSelectionGroup"
      :dialogue-absolute-pos="dialogueAbsolutePos"
    />
  </td>
</template>

<style scoped>
.story-dialogue-option {
  background-color: var(--option-bg);
  color: var(--option-text);
  text-align: right;
  box-shadow: inset 3px 0 0 var(--option-accent);
}

.story-dialogue-option-content {
  color: var(--option-text);
  font-weight: 500;
}
</style>

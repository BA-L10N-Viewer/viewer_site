<script setup lang="ts">
/* Parallel (columns) option row */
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
  <td class="story-dialogue-option story-dialogue-option-lead scenario-dialogue">
    <span class="pi pi-reply option-lead-icon" aria-hidden="true" />
  </td>
  <td
    v-for="(lang, idx) in activeLangs"
    :key="lang"
    class="story-dialogue-option scenario-dialogue"
  >
    <template v-if="idx === 0 && dialogueSoundFilename !== '' && scenarioDisplayMode === 0">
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
      :langs="[lang]"
      :transform="replaceStoryLineUsernameBlank"
      :show-chips="false"
      role-mode="primary"
      :primary-color="mappedTextColor"
      align="right"
    />
    <DialogueInfo
      v-if="idx === 0"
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
}

.story-dialogue-option-lead {
  text-align: center;
  vertical-align: middle;
  box-shadow: inset 3px 0 0 var(--option-accent);
}

.option-lead-icon {
  color: var(--option-accent);
  font-size: 0.9rem;
  opacity: 0.85;
}

.story-dialogue-option-content {
  color: var(--option-text);
  font-weight: 500;
}
</style>

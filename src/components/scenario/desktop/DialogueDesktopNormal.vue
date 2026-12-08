<script setup lang="ts">
/* Parallel (columns) speaker row: 1 speaker cell + N language cells */
import { computed, inject, type PropType, type Ref } from 'vue'
import DialogueInfo from '@/components/scenario/DialogueInfo.vue'
import DialogueCmdEntry from '@/components/scenario/DialogueCmdEntry.vue'
import ScenarioSpeakerCell from '@/components/scenario/ScenarioSpeakerCell.vue'
import MultiLangText from '@/components/genetic/MultiLangText.vue'
import { activeLangs } from '@/tool/ConstantComputed'
import { getScenarioPopupFilenamePath, replaceStoryLineUsernameBlank } from '@/tool/StoryTool'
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
  dialogueCharacter: {
    type: Object as PropType<NexonL10nData>,
    required: true
  },
  dialogueCharacterNickname: {
    type: Object as PropType<NexonL10nData>,
    required: true
  },
  dialogueCharacterImage: {
    type: String,
    required: true
  },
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
  dialoguePopupFilename: {
    type: String,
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
  <ScenarioSpeakerCell
    :dialogue-character="dialogueCharacter"
    :dialogue-character-nickname="dialogueCharacterNickname"
    :dialogue-character-image="dialogueCharacterImage"
    :dialogue-text-color="dialogueTextColor"
    :entry-pos="entry_pos"
  />
  <td
    v-for="(lang, idx) in activeLangs"
    :key="lang"
    class="scenario-text scenario-dialogue"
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
    <template v-if="idx === 0 && dialoguePopupFilename">
      <img
        :src="getScenarioPopupFilenamePath(dialoguePopupFilename)"
        class="momotalk-dialogue-img"
      />
      <br />
    </template>
    <MultiLangText
      :data="dialogueContent"
      :mt="mtDialogueByLang"
      :langs="[lang]"
      :transform="replaceStoryLineUsernameBlank"
      :show-chips="false"
      role-mode="primary"
      :primary-color="mappedTextColor"
    />
    <DialogueInfo
      v-if="idx === 0"
      :dialogue-selection-to-group="dialogueSelectionToGroup"
      :dialogue-selection-group="dialogueSelectionGroup"
      :dialogue-absolute-pos="dialogueAbsolutePos"
    />
  </td>
</template>

<style scoped></style>

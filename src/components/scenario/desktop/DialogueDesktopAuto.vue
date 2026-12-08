<script setup lang="ts">
import DialogueDesktopNormal from '@/components/scenario/desktop/DialogueDesktopNormal.vue'
import DialogueDesktopOption from '@/components/scenario/desktop/DialogueDesktopOption.vue'
import DialogueDesktopOther from '@/components/scenario/desktop/DialogueDesktopOther.vue'

import { type PropType } from 'vue'
import type {
  CommonStoryDataDialogDataType,
  CommonStoryDataDialogTextColor,
  NexonL10nData
} from '@/types/OutsourcedData'

defineProps({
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
  dialoguePopupFilename: {
    type: String,
    required: true
  },
  dialogueSoundFilename: {
    type: String,
    required: true
  },
  dialogueScript: {
    type: String,
    required: true
  }
})
</script>

<template>
  <DialogueDesktopNormal
    v-if="dialogueDataType === 'speaker'"
    :dialogue-selection-to-group="dialogueSelectionToGroup"
    :dialogue-selection-group="dialogueSelectionGroup"
    :dialogue-content="dialogueContent"
    :dialogue-character="dialogueCharacter"
    :dialogue-character-nickname="dialogueCharacterNickname"
    :dialogue-text-color="dialogueTextColor"
    :dialogue-character-image="dialogueCharacterImage"
    :dialogue-absolute-pos="dialogueAbsolutePos"
    :dialogue-popup-filename="dialoguePopupFilename"
    :entry_pos="entry_pos"
    :dialogue-sound-filename="dialogueSoundFilename"
  />
  <DialogueDesktopOption
    v-else-if="dialogueDataType === 'option'"
    :dialogue-selection-to-group="dialogueSelectionToGroup"
    :dialogue-selection-group="dialogueSelectionGroup"
    :dialogue-content="dialogueContent"
    :dialogue-text-color="dialogueTextColor"
    :entry_pos="entry_pos"
    :dialogue-absolute-pos="dialogueAbsolutePos"
    :dialogue-sound-filename="dialogueSoundFilename"
  />
  <DialogueDesktopOther
    v-else
    :dialogue-data-type="dialogueDataType"
    :dialogue-selection-to-group="dialogueSelectionToGroup"
    :dialogue-selection-group="dialogueSelectionGroup"
    :dialogue-content="dialogueContent"
    :dialogue-text-color="dialogueTextColor"
    :entry_pos="entry_pos"
    :dialogue-absolute-pos="dialogueAbsolutePos"
    :dialogue-script="dialogueScript"
  />
</template>

<style scoped></style>

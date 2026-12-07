<script setup lang="ts">
/* option */
import { defineProps, inject } from 'vue'
import DialogueInfo from '@/components/scenario/DialogueInfo.vue'
import ScenarioTranslatedDialogue from '@/components/DialogueTranslated.vue'
import DialogueCmdEntry from '@/components/scenario/DialogueCmdEntry.vue'
import { symbolForScenarioUiDataDisplayType } from '@/tool/components/Scenario'
import { mapDialogueTextColor } from '@/tool/Theme'

const props = defineProps({
  dialogueLang: {
    type: String,
    required: true
  },
  dialogueContent: {
    type: String,
    required: true
  },
  dialogueContentTranslated: {
    type: String,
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
    type: String,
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

const scenarioDisplayMode = inject(symbolForScenarioUiDataDisplayType)!
</script>

<template>
  <td class="story-dialogue-option scenario-dialogue" colspan="2" :lang="dialogueLang">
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
    <ScenarioTranslatedDialogue
      class="story-dialogue-option-content"
      :content-original="dialogueContent"
      :content-original-lang="dialogueLang"
      :content-translated="dialogueContentTranslated"
      :style="{ color: mapDialogueTextColor(dialogueTextColor) }"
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

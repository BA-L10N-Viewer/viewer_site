<script setup lang="ts">
import { type PropType } from 'vue'
import DialogueDesktopAuto from '@/components/scenario/desktop/DialogueDesktopAuto.vue'
import DialogueMobileAuto from '@/components/scenario/mobile/DialogueMobileAuto.vue'
import type { CommonStoryDataEntry, IndexScenarioCharacterDataEntry } from '@/types/OutsourcedData'
import { activeLangs, effectiveScenarioLayout } from '@/tool/ConstantComputed'
import DialogueCmdEntry from '@/components/scenario/DialogueCmdEntry.vue'

defineProps({
  data_dialog: {
    type: Object as PropType<CommonStoryDataEntry>,
    required: true
  },
  data_char: {
    type: Object as PropType<IndexScenarioCharacterDataEntry>,
    required: true
  },
  entry_pos: {
    type: Number,
    required: true
  }
})
</script>

<template>
  <tr v-if="data_dialog.DataType !== 'cmd'">
    <DialogueDesktopAuto
      v-if="effectiveScenarioLayout === 'parallel'"
      :dialogue-data-type="data_dialog.DataType"
      :dialogue-selection-to-group="data_dialog.SelectionToGroup"
      :dialogue-selection-group="data_dialog.SelectionGroup"
      :dialogue-content="data_dialog.Message"
      :dialogue-character="data_char.Name"
      :dialogue-character-nickname="data_char.Nickname"
      :dialogue-character-image="data_char.SmallPortrait"
      :dialogue-text-color="data_dialog.ShowTextColor"
      :dialogue-absolute-pos="data_dialog.AbsolutePos"
      :dialogue-popup-filename="data_dialog.PopupFileName"
      :dialogue-sound-filename="data_dialog.Sound"
      :dialogue-script="data_dialog.Script"
      :entry_pos="entry_pos"
    />
    <DialogueMobileAuto
      v-else
      :dialogue-data-type="data_dialog.DataType"
      :dialogue-selection-to-group="data_dialog.SelectionToGroup"
      :dialogue-selection-group="data_dialog.SelectionGroup"
      :dialogue-content="data_dialog.Message"
      :dialogue-character="data_char.Name"
      :dialogue-character-nickname="data_char.Nickname"
      :dialogue-character-image="data_char.SmallPortrait"
      :dialogue-text-color="data_dialog.ShowTextColor"
      :dialogue-absolute-pos="data_dialog.AbsolutePos"
      :dialogue-popup-filename="data_dialog.PopupFileName"
      :dialogue-sound-filename="data_dialog.Sound"
      :dialogue-script="data_dialog.Script"
      :entry_pos="entry_pos"
    />
  </tr>
  <tr v-else>
    <td
      :colspan="effectiveScenarioLayout === 'parallel' ? activeLangs.length + 1 : 2"
      class="scenario-dialogue"
    >
      <DialogueCmdEntry :data-entry="data_dialog" />
    </td>
  </tr>
</template>

<style scoped></style>

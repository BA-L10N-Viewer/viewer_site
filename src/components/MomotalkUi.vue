<script setup lang="ts">
import { computed, type PropType } from 'vue'
import MomotalkMessageAuto from '@/components/momotalk/MomotalkMessageAuto.vue'
import { checkDialogueSensei } from '@/tool/StoryTool'
import type { MomotalkStoryDataEntry, NexonL10nData } from '@/types/OutsourcedData'

import PvButton from 'primevue/button'

const props = defineProps({
  data_data: {
    type: Object as PropType<MomotalkStoryDataEntry>,
    required: true
  },
  data_charname: {
    type: Object as PropType<NexonL10nData>,
    required: true
  },
  mmt_entry_pos: {
    type: Number,
    required: true
  },
  char_id: {
    type: [Number, String],
    default: ''
  }
})

const resolvedCharId = computed(() => {
  if (props.char_id !== '' && props.char_id !== -1) return String(props.char_id)
  const firstId = props.data_data.Data[0]?.CharacterId
  return firstId ? String(firstId) : ''
})

function isGroupedWithPrevious(index: number): boolean {
  if (index <= 0) return false
  const prev = props.data_data.Data[index - 1]
  const curr = props.data_data.Data[index]
  if (!prev || !curr) return false
  if (prev.FavorScheduleId !== 0) return false
  if (checkDialogueSensei(prev.MessageCondition) !== checkDialogueSensei(curr.MessageCondition)) {
    return false
  }
  if (prev.MessageBgColor !== curr.MessageBgColor) return false
  if (curr.MessageCondition === 'Feedback' && prev.MessageCondition !== 'Feedback') return false
  return true
}
</script>

<template>
  <div class="mmt-shell">
    <div class="momotalk-header">
      <p class="momotalk-header-p">
        <span class="pi pi-comments" />
        <span>Momotalk</span>
      </p>
      <PvButton
        class="btn-view-story"
        severity="secondary"
        outlined
        size="small"
        as="RouterLink"
        :to="`/scenario/${data_data.BondScenarioId}`"
      >
        <span>{{ $t('view-mmt-btn-view') }}</span>
        <span class="pi pi-arrow-right" />
      </PvButton>
    </div>

    <div class="mmt-chat-surface">
      <div class="mmt-chat-list">
        <MomotalkMessageAuto
          v-for="(entry, index) in data_data.Data"
          :key="`${entry.Id}-${index}`"
          :dialog_entry_pos="index"
          :mmt_entry_pos="mmt_entry_pos"
          :data_dialog="entry"
          :char_name="data_charname"
          :char_id="resolvedCharId"
          :bond_story_id="data_data.BondScenarioId"
          :is-grouped="isGroupedWithPrevious(index)"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.mmt-shell {
  max-width: 52rem;
  margin: 0 auto;
}

.btn-view-story {
  text-decoration: none;
}

.mmt-chat-surface {
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background: var(--surface-card);
  padding: 1rem 1.125rem;
}

.mmt-chat-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

@media (max-width: 640px) {
  .mmt-chat-surface {
    padding: 0.75rem;
  }
}
</style>

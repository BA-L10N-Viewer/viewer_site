<script setup lang="ts">
import { computed, onMounted, type PropType, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import CharVoiceNexonNormal from '@/components/voice/CharVoiceNexonNormal.vue'
import CharVoiceNexonBattle from '@/components/voice/CharVoiceNexonBattle.vue'
import CharVoiceNexonEvent from '@/components/voice/CharVoiceNexonEvent.vue'
import type { NexonCharVoiceEntry } from '@/types/OutsourcedDataVoice'
import { SchaleDbStuInfoFullVoicelineCategory } from '@/types/OutsourcedData'
import type { NexonCharVoiceMtData } from '@/script/CharVoiceMt'

import PvTabs from 'primevue/tabs'
import PvTabList from 'primevue/tablist'
import PvTab from 'primevue/tab'
import PvTabPanels from 'primevue/tabpanels'
import PvTabPanel from 'primevue/tabpanel'
import {
  type CostumeFilterValue,
  countNexonNormalLines,
  findFirstAvailableTabName
} from '@/script/CharVoice'

const props = defineProps({
  dataVoice: {
    type: Object as PropType<NexonCharVoiceEntry>,
    required: true
  },
  dataVoiceMt: {
    type: Object as PropType<NexonCharVoiceMtData>,
    required: true
  },
  filterQuery: {
    type: String,
    default: ''
  },
  costumeFilter: {
    type: [Number, String] as PropType<CostumeFilterValue>,
    default: 0
  }
})

const i18n = useI18n()
const currTab = ref('Normal')
const isLoading = ref(true)
const dataVoiceAvailability = ref([false, false, false, false])

const tabCounts = computed(() => ({
  Normal: countNexonNormalLines(props.dataVoice.Normal, props.costumeFilter),
  Lobby: countNexonNormalLines(props.dataVoice.Lobby, props.costumeFilter),
  Battle: (props.dataVoice.Battle || []).reduce((acc, g) => acc + g.Data.length, 0),
  Event: (props.dataVoice.Event || []).length
}))

const hasAnyTab = computed(() => dataVoiceAvailability.value.some(Boolean))

onMounted(() => {
  const avail = [false, false, false, false]
  for (const [idx, category] of SchaleDbStuInfoFullVoicelineCategory.entries()) {
    const currCategory = props.dataVoice[category]
    if (currCategory && currCategory.length !== 0) {
      avail[idx] = true
    }
  }
  dataVoiceAvailability.value = avail
  currTab.value = findFirstAvailableTabName(avail, SchaleDbStuInfoFullVoicelineCategory)
  isLoading.value = false
})
</script>

<template>
  <div v-if="isLoading" class="loading-inline">
    <span class="pi pi-spin pi-spinner" /> Loading...
  </div>
  <div v-else-if="!hasAnyTab" class="voice-no-source">
    <span class="pi pi-volume-off" aria-hidden="true" />
    <span>{{ $t('voice-no-data') }}</span>
  </div>
  <div v-else>
    <KeepAlive>
      <PvTabs v-model:value="currTab" scrollable>
        <PvTabList>
          <PvTab v-if="dataVoiceAvailability[0]" value="Normal">
            <span>{{ i18n.t('char-voice-ui-select-tab-normal') }}</span>
            <span class="tab-count">{{ tabCounts.Normal }}</span>
          </PvTab>
          <PvTab v-if="dataVoiceAvailability[1]" value="Lobby">
            <span>{{ i18n.t('char-voice-ui-select-tab-lobby') }}</span>
            <span class="tab-count">{{ tabCounts.Lobby }}</span>
          </PvTab>
          <PvTab v-if="dataVoiceAvailability[2]" value="Battle">
            <span>{{ i18n.t('char-voice-ui-select-tab-battle') }}</span>
            <span class="tab-count">{{ tabCounts.Battle }}</span>
          </PvTab>
          <PvTab v-if="dataVoiceAvailability[3]" value="Event">
            <span>{{ i18n.t('char-voice-ui-select-tab-event') }}</span>
            <span class="tab-count">{{ tabCounts.Event }}</span>
          </PvTab>
        </PvTabList>
        <PvTabPanels>
          <PvTabPanel v-if="dataVoiceAvailability[0]" value="Normal">
            <CharVoiceNexonNormal
              :dataVoice="dataVoice.Normal"
              :dataVoiceMt="dataVoiceMt.Normal"
              :filterQuery="filterQuery"
              :costumeFilter="costumeFilter"
            />
          </PvTabPanel>
          <PvTabPanel v-if="dataVoiceAvailability[1]" value="Lobby">
            <CharVoiceNexonNormal
              :dataVoice="dataVoice.Lobby!"
              :dataVoiceMt="dataVoiceMt.Lobby!"
              :filterQuery="filterQuery"
              :costumeFilter="costumeFilter"
            />
          </PvTabPanel>
          <PvTabPanel v-if="dataVoiceAvailability[2]" value="Battle">
            <CharVoiceNexonBattle
              :dataVoice="dataVoice.Battle!"
              :dataVoiceMt="dataVoiceMt.Battle!"
              :filterQuery="filterQuery"
            />
          </PvTabPanel>
          <PvTabPanel v-if="dataVoiceAvailability[3]" value="Event">
            <CharVoiceNexonEvent
              :dataVoice="dataVoice.Event!"
              :dataVoiceMt="dataVoiceMt.Event!"
              :filterQuery="filterQuery"
            />
          </PvTabPanel>
        </PvTabPanels>
      </PvTabs>
    </KeepAlive>
  </div>
</template>

<style scoped>
.tab-count {
  margin-left: 0.4rem;
  padding: 0.02rem 0.4rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
  background: var(--surface-muted);
  color: var(--text-muted);
}

.voice-no-source {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 2.5rem 1rem;
  color: var(--text-muted);
}
</style>

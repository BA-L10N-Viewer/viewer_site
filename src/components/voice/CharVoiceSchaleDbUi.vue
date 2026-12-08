<script setup lang="ts">
import { computed, onMounted, type PropType, ref } from 'vue'
import {
  type SchaleDbStuInfoFullVoiceline,
  SchaleDbStuInfoFullVoicelineCategory
} from '@/types/OutsourcedData'
import type { SchaleDbStuVoicelineMtData } from '@/script/CharVoiceMt'
import CharVoiceSchaleDbContent from '@/components/voice/CharVoiceSchaleDbContent.vue'

import PvTabs from 'primevue/tabs'
import PvTabList from 'primevue/tablist'
import PvTab from 'primevue/tab'
import PvTabPanels from 'primevue/tabpanels'
import PvTabPanel from 'primevue/tabpanel'
import { findFirstAvailableTabName } from '@/script/CharVoice'

const props = defineProps({
  dataVoice: {
    type: Object as PropType<SchaleDbStuInfoFullVoiceline>,
    required: true
  },
  dataVoiceMt: {
    type: Object as PropType<SchaleDbStuVoicelineMtData>,
    required: true
  },
  filterQuery: {
    type: String,
    default: ''
  }
})

const isLoading = ref(true)
const currTab = ref('Normal')
const dataTabAvailability = ref([false, false, false, false])

const hasAnyTab = computed(() => dataTabAvailability.value.some(Boolean))

onMounted(() => {
  const avail = [false, false, false, false]
  for (const [idx, key] of SchaleDbStuInfoFullVoicelineCategory.entries()) {
    if (props.dataVoice[key] && props.dataVoice[key].length !== 0) {
      avail[idx] = true
    }
  }
  dataTabAvailability.value = avail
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
    <PvTabs v-model:value="currTab" scrollable>
      <PvTabList>
        <PvTab v-if="dataTabAvailability[0]" value="Normal">
          <span>{{ $t('char-voice-ui-select-tab-normal') }}</span>
          <span class="tab-count">{{ dataVoice.Normal.length }}</span>
        </PvTab>
        <PvTab v-if="dataTabAvailability[1]" value="Lobby">
          <span>{{ $t('char-voice-ui-select-tab-lobby') }}</span>
          <span class="tab-count">{{ dataVoice.Lobby.length }}</span>
        </PvTab>
        <PvTab v-if="dataTabAvailability[3]" value="Event">
          <span>{{ $t('char-voice-ui-select-tab-event') }}</span>
          <span class="tab-count">{{ dataVoice.Event.length }}</span>
        </PvTab>
      </PvTabList>
      <PvTabPanels>
        <PvTabPanel v-if="dataTabAvailability[0]" value="Normal">
          <CharVoiceSchaleDbContent
            :dataVoice="dataVoice.Normal"
            :dataVoiceMt="dataVoiceMt.Normal"
            :filterQuery="filterQuery"
          />
        </PvTabPanel>
        <PvTabPanel v-if="dataTabAvailability[1]" value="Lobby">
          <CharVoiceSchaleDbContent
            :dataVoice="dataVoice.Lobby"
            :dataVoiceMt="dataVoiceMt.Lobby"
            :filterQuery="filterQuery"
          />
        </PvTabPanel>
        <PvTabPanel v-if="dataTabAvailability[3]" value="Event">
          <CharVoiceSchaleDbContent
            :dataVoice="dataVoice.Event"
            :dataVoiceMt="dataVoiceMt.Event"
            :filterQuery="filterQuery"
          />
        </PvTabPanel>
      </PvTabPanels>
    </PvTabs>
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

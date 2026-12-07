<script setup lang="ts">
import { type PropType } from 'vue'
import NexonI18nDataOutput from '@/components/genetic/NexonI18nDataOutput.vue'
import type { NexonL10nData } from '@/types/OutsourcedData'
import { checkIfScenarioIdIsMain, getScenarioExtraDataById } from '@/tool/StoryTool'
import ScenarioIsAfterBattleBadge from '@/components/genetic/ScenarioIsAfterBattleBadge.vue'
import { useSetting } from '@/stores/setting'

import PvTag from 'primevue/tag'
import PvButton from 'primevue/button'

const setting = useSetting()

const props = defineProps({
  data: {
    type: {} as PropType<{ id: string; name: NexonL10nData; desc: NexonL10nData }>,
    required: true
  },
  dataMt: {
    type: {} as PropType<Record<'name' | 'desc', NexonL10nData>>,
    required: true
  },
  data_no: {
    type: Number,
    required: true
  }
})

const isScenarioMain = checkIfScenarioIdIsMain(props.data.id)
let scenarioIdExtraData: ReturnType<typeof getScenarioExtraDataById>,
  scenarioIdIsAfterBattleFlag: 'A' | 'B'
if (isScenarioMain || (props.data.id.startsWith('1100') && props.data.id.length === 5)) {
  scenarioIdExtraData = getScenarioExtraDataById(props.data.id)
  scenarioIdIsAfterBattleFlag = !scenarioIdExtraData.isAfterBattle ? 'A' : 'B'
} else {
  scenarioIdExtraData = { isAfterBattle: false, actualScenarioNo: props.data_no }
  scenarioIdIsAfterBattleFlag = 'A'
}
</script>

<template>
  <article class="story-card surface">
    <div class="story-card-head">
      <div class="story-card-meta">
        <div class="story-card-badges">
          <PvTag severity="warn">{{ data.id }}</PvTag>
          <ScenarioIsAfterBattleBadge :story-id="data.id" />
          <span class="story-card-no">
            #{{ scenarioIdExtraData.actualScenarioNo
            }}<span v-if="isScenarioMain">-{{ scenarioIdIsAfterBattleFlag }}</span>
          </span>
        </div>
        <h3 class="story-card-title">
          <NexonI18nDataOutput :data="data.name" :data-mt="dataMt.name" />
        </h3>
      </div>
      <PvButton
        severity="primary"
        outlined
        class="btn-view-story"
        size="small"
        as="RouterLink"
        :to="`/scenario/${data.id}`"
      >
        <span>{{ $t('comp-search-result-btn-view') }}</span>
        <span class="pi pi-arrow-right" />
      </PvButton>
    </div>

    <div v-show="setting.show_story_desc" class="story-card-desc">
      <span class="story-card-desc-label">{{ $t('comp-search-result-desc') }}</span>
      <ul class="story-card-desc-list">
        <NexonI18nDataOutput
          :data="data.desc"
          :data-mt="dataMt.desc"
          html-element-name="li"
          :enable-text-line-clamp="true"
        />
      </ul>
    </div>
  </article>
</template>

<style scoped>
.story-card {
  padding: 1rem 1.25rem;
  transition: border-color 0.15s ease;
}
.story-card:hover {
  border-color: var(--p-primary-500);
}
.story-card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem 1rem;
  flex-wrap: wrap;
}
.story-card-meta {
  flex: 1;
  min-width: 14rem;
}
.story-card-badges {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin-bottom: 0.4rem;
}
.story-card-no {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--text-muted);
}
.story-card-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.5;
}
.btn-view-story {
  text-decoration: none;
  flex: none;
  white-space: nowrap;
}
.story-card-desc {
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--border-color);
  font-size: 0.875rem;
  color: var(--text-muted);
}
.story-card-desc-label {
  display: block;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  margin-bottom: 0.25rem;
}
.story-card-desc-list {
  margin: 0;
  padding-left: 1.25rem;
  line-height: 1.6;
}
</style>

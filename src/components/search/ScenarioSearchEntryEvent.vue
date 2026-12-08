<script setup lang="ts">
import { computed, type PropType } from 'vue'
import MultiLangText from '@/components/genetic/MultiLangText.vue'
import type { NexonL10nData } from '@/types/OutsourcedData'
import {
  checkIfScenarioIdIsMain,
  getScenarioExtraDataById,
  isMissingL10nText,
  replaceStoryLineUsernameBlank
} from '@/tool/StoryTool'
import { activeLangs } from '@/tool/ConstantComputed'
import ScenarioIsAfterBattleBadge from '@/components/genetic/ScenarioIsAfterBattleBadge.vue'
import { useSetting } from '@/stores/setting'

import PvTag from 'primevue/tag'
import PvButton from 'primevue/button'

const setting = useSetting()

const props = defineProps({
  data: {
    type: Object as PropType<{ id: string; name: NexonL10nData; desc: NexonL10nData }>,
    required: true
  },
  dataMt: {
    type: Object as PropType<Record<'name' | 'desc', Partial<NexonL10nData>>>,
    required: true
  },
  data_no: {
    type: Number,
    required: true
  },
  compact: {
    type: Boolean,
    default: false
  }
})

const isScenarioMain = computed(() => checkIfScenarioIdIsMain(props.data.id))

const episodeLabel = computed(() => {
  if (isScenarioMain.value || (props.data.id.startsWith('1100') && props.data.id.length === 5)) {
    const extra = getScenarioExtraDataById(props.data.id)
    const flag = extra.isAfterBattle ? 'B' : 'A'
    return `#${extra.actualScenarioNo}${isScenarioMain.value ? `-${flag}` : ''}`
  }
  return `#${props.data_no}`
})

const hasDesc = computed(() =>
  activeLangs.value.some(
    (lang) =>
      !isMissingL10nText(props.data?.desc?.[lang]) || !isMissingL10nText(props.dataMt?.desc?.[lang])
  )
)
</script>

<template>
  <article class="story-card surface" :class="{ 'story-card-compact': compact }">
    <div class="story-card-head">
      <div class="story-card-meta">
        <div class="story-card-badges">
          <span class="story-card-no">{{ episodeLabel }}</span>
          <PvTag severity="warn">{{ data.id }}</PvTag>
          <ScenarioIsAfterBattleBadge :story-id="data.id" />
        </div>
        <div class="story-card-title">
          <MultiLangText
            :data="data.name"
            :mt="dataMt.name"
            :hide-missing-refs="true"
            :compact="compact"
          />
        </div>
      </div>
      <PvButton
        v-if="!compact"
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

    <div v-if="compact" class="story-card-footer">
      <RouterLink :to="`/scenario/${data.id}`" class="story-action">
        <span>{{ $t('comp-search-result-btn-view') }}</span>
        <span class="pi pi-arrow-right" aria-hidden="true" />
      </RouterLink>
    </div>

    <div v-else-if="setting.show_story_desc && hasDesc" class="story-card-desc">
      <MultiLangText
        :data="data.desc"
        :mt="dataMt.desc"
        :transform="replaceStoryLineUsernameBlank"
        :hide-missing-refs="true"
        :hide-if-all-missing="true"
      />
    </div>
  </article>
</template>

<style scoped>
.story-card {
  padding: 0.95rem 1.15rem;
  transition: border-color 0.15s ease;
}

.story-card:hover {
  border-color: var(--p-primary-500);
}

.story-card-compact {
  padding: 0.75rem 0.9rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 0.6rem;
}

.story-card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem 1rem;
  flex-wrap: wrap;
}

.story-card-compact .story-card-head {
  display: block;
  flex: 1;
}

.story-card-meta {
  flex: 1;
  min-width: 14rem;
}

.story-card-compact .story-card-meta {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.story-card-badges {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin-bottom: 0.4rem;
}

.story-card-compact .story-card-badges {
  gap: 0.35rem;
  margin-bottom: 0;
  min-height: 1.45rem;
}

.story-card-compact .story-card-badges :deep(.p-tag) {
  font-size: 0.72rem;
  padding: 0.1rem 0.42rem;
  line-height: 1.35;
}

.story-card-no {
  font-size: 0.8125rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--text-muted);
}

.story-card-compact .story-card-no {
  font-size: 0.8rem;
}

.story-card-title :deep(.ml-primary) {
  font-size: 0.975rem;
  font-weight: 600;
  line-height: 1.45;
  color: var(--text-strong);
}

.story-card-compact .story-card-title :deep(.ml-primary) {
  font-size: 0.925rem;
  line-height: 1.4;
}

.story-card-compact .story-card-title :deep(.ml-ref) {
  font-size: 0.8rem;
  line-height: 1.38;
}

.btn-view-story {
  text-decoration: none;
  flex: none;
  white-space: nowrap;
}

.story-card-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-top: 0.5rem;
  border-top: 1px solid var(--border-color);
  flex: none;
}

.story-action {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.25rem 0.7rem;
  font-size: 0.8125rem;
  font-weight: 500;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--p-primary-500) 40%, var(--border-color));
  background: color-mix(in srgb, var(--p-primary-500) 10%, var(--surface-card));
  color: var(--link-color);
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease,
    color 0.15s ease;
}

.story-action:hover {
  text-decoration: none;
  border-color: var(--p-primary-500);
  background: color-mix(in srgb, var(--p-primary-500) 16%, var(--surface-card));
}

.story-card-desc {
  margin-top: 0.7rem;
  padding-top: 0.7rem;
  border-top: 1px solid var(--border-color);
  font-size: 0.85rem;
}

.story-card-desc :deep(.ml-primary) {
  color: var(--text-color);
  line-height: 1.55;
}
</style>

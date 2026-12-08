<script setup lang="ts">
import { computed, type PropType } from 'vue'
import type { I18nBondInfoDataEntry, NexonL10nData } from '@/types/OutsourcedData'
import MultiLangText from '@/components/genetic/MultiLangText.vue'
import PvTag from 'primevue/tag'

const props = defineProps({
  data: {
    type: Object as PropType<{ id: number; data: I18nBondInfoDataEntry }>,
    required: true
  },
  dataMt: {
    type: Object as PropType<Partial<NexonL10nData>>,
    required: true
  },
  data_no: {
    type: Number,
    required: true
  },
  char_id: {
    type: String,
    required: true
  },
  isL2d: {
    type: Boolean,
    required: true
  }
})

const mmtId = computed(() => props.data.id)
</script>

<template>
  <article class="bond-card surface" :class="{ 'bond-card-l2d': isL2d }">
    <div class="bond-card-main">
      <div class="bond-card-badges">
        <span class="bond-no">#{{ data_no }}</span>
        <PvTag severity="warn">{{ data.id }}</PvTag>
        <PvTag v-if="isL2d" severity="contrast" class="mmt-l2d-tag">L2D</PvTag>
      </div>
      <div class="bond-card-title" :class="{ 'mmt-l2d-title': isL2d }">
        <MultiLangText
          :data="data.data[0]"
          :mt="dataMt"
          :hide-missing-refs="true"
          :compact="true"
        />
      </div>
    </div>
    <div class="bond-card-actions">
      <RouterLink :to="`/momotalk/${char_id}#story-${data_no}`" class="bond-action">
        <span class="pi pi-comments" />
        <span>{{ $t('comp-search-result-entry-bond-mmt') }}</span>
      </RouterLink>
      <RouterLink :to="`/scenario/${mmtId}`" class="bond-action bond-action-primary">
        <span class="pi pi-book" />
        <span>{{ $t('comp-search-result-entry-bond-story') }}</span>
      </RouterLink>
    </div>
  </article>
</template>

<style scoped>
.bond-card {
  padding: 0.75rem 0.9rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 0.6rem;
  transition: border-color 0.15s ease;
}

.bond-card:hover {
  border-color: var(--p-primary-500);
}

.bond-card-l2d {
  border-color: var(--mmt-banner-border);
}

.bond-card-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.bond-card-badges {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
  min-height: 1.45rem;
}

.bond-card-badges :deep(.p-tag) {
  font-size: 0.72rem;
  padding: 0.1rem 0.42rem;
  line-height: 1.35;
}

.bond-no {
  font-size: 0.8rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--text-muted);
}

.mmt-l2d-tag {
  font-size: 0.7rem;
  background: var(--mmt-banner-bg);
  color: var(--mmt-l2d-text);
  border: 1px solid var(--mmt-banner-border);
}

.bond-card-title :deep(.ml-primary) {
  font-size: 0.925rem;
  font-weight: 600;
  line-height: 1.4;
  color: var(--text-strong);
}

.bond-card-title :deep(.ml-ref) {
  font-size: 0.8rem;
  line-height: 1.38;
}

.mmt-l2d-title :deep(.ml-primary) {
  color: var(--mmt-l2d-text);
}

.bond-card-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
  padding-top: 0.5rem;
  border-top: 1px solid var(--border-color);
  flex: none;
}

.bond-action {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.25rem 0.625rem;
  font-size: 0.8125rem;
  font-weight: 500;
  border: 1px solid var(--border-color);
  border-radius: 999px;
  color: var(--text-color);
  background: var(--surface-muted);
  transition:
    border-color 0.15s ease,
    color 0.15s ease,
    background-color 0.15s ease;
}

.bond-action:hover {
  text-decoration: none;
  border-color: var(--p-primary-500);
  color: var(--link-color);
}

.bond-action-primary {
  background: color-mix(in srgb, var(--p-primary-500) 10%, var(--surface-card));
  border-color: color-mix(in srgb, var(--p-primary-500) 40%, var(--border-color));
  color: var(--link-color);
}
</style>

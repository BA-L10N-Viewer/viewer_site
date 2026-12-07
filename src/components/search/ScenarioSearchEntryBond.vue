<script setup lang="ts">
import { computed, type PropType } from 'vue'
import MomotalkHeader from '@/components/momotalk/MomotalkHeader.vue'
import type { I18nBondInfoDataEntry, NexonL10nData } from '@/types/OutsourcedData'

const props = defineProps({
  data: {
    type: {} as PropType<{ id: number; data: I18nBondInfoDataEntry }>,
    required: true
  },
  dataMt: {
    type: {} as PropType<NexonL10nData>,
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
  <article class="bond-card surface">
    <h3 class="bond-card-title">
      <MomotalkHeader
        :data_mmtid="data.id"
        :data_no="data_no - 1"
        :data_l10n="data.data[0]"
        :data_l10n_mt="dataMt"
        :is_l2d="isL2d"
      />
    </h3>
    <div class="bond-card-actions">
      <RouterLink :to="`/momotalk/${char_id}#story-${data_no}`" class="bond-action">
        <span class="pi pi-comments" />
        <span>{{ $t('comp-search-result-entry-bond-mmt') }}</span>
      </RouterLink>
      <RouterLink :to="`/scenario/${mmtId}`" class="bond-action">
        <span class="pi pi-book" />
        <span>{{ $t('comp-search-result-entry-bond-story') }}</span>
      </RouterLink>
    </div>
  </article>
</template>

<style scoped>
.bond-card {
  padding: 1rem 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  transition: border-color 0.15s ease;
}
.bond-card:hover {
  border-color: var(--p-primary-500);
}
.bond-card-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.5;
}
.bond-card-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.bond-action {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.3rem 0.75rem;
  font-size: 0.8125rem;
  border: 1px solid var(--border-color);
  border-radius: 999px;
  color: var(--text-color);
  background: var(--surface-muted);
  transition:
    border-color 0.15s ease,
    color 0.15s ease;
}
.bond-action:hover {
  text-decoration: none;
  border-color: var(--p-primary-500);
  color: var(--link-color);
}
</style>

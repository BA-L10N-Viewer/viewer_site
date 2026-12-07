<script setup lang="ts">
import { type PropType } from 'vue'
import type { NexonL10nData } from '@/types/OutsourcedData'

import PvTag from 'primevue/tag'
import NexonI18nDataOutput from '@/components/genetic/NexonI18nDataOutput.vue'

defineProps({
  data_no: {
    type: Number,
    required: true
  },
  data_mmtid: {
    type: Number,
    required: true
  },
  data_l10n: {
    type: {} as PropType<NexonL10nData>,
    required: true
  },
  data_l10n_mt: {
    type: {} as PropType<NexonL10nData>,
    default: () => ({
      j_ja: '',
      j_ko: '',
      g_ja: '',
      g_ko: '',
      g_en: '',
      g_th: '',
      g_tw: '',
      g_tw_cn: '',
      c_cn: '',
      c_cn_tw: '',
      c_zh: '',
      c_zh_tw: ''
    })
  },
  is_l2d: {
    type: Boolean,
    required: true
  }
})
</script>

<template>
  <span class="mmt-header-inline">
    <PvTag severity="warn">{{ data_mmtid }}</PvTag>
    <PvTag v-if="is_l2d" severity="contrast" class="mmt-l2d-tag">L2D</PvTag>
    <span :class="{ 'mmt-l2d-title': is_l2d }">
      <span>{{ data_no + 1 }}.&nbsp;</span>
      <NexonI18nDataOutput :data="data_l10n" :data-mt="data_l10n_mt" />
    </span>
  </span>
</template>

<style scoped>
.mmt-header-inline {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.mmt-l2d-tag {
  font-size: 0.7rem;
  background: var(--mmt-banner-bg);
  color: var(--mmt-l2d-text);
  border: 1px solid var(--mmt-banner-border);
}
.mmt-l2d-title {
  color: var(--mmt-l2d-text);
}
</style>

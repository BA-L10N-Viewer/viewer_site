<script setup lang="ts">
import { computed, type PropType } from 'vue'
import type { NexonL10nData } from '@/types/OutsourcedData'
import { useWindowSize } from '@vueuse/core'
import { MOBILE_WIDTH } from '@/tool/Constant'
import NexonI18nDataOutput from '@/components/genetic/NexonI18nDataOutput.vue'

defineProps({
  data: {
    type: Object as PropType<Record<'name' | 'desc', NexonL10nData>>,
    required: true
  },
  dataMt: {
    type: Object as PropType<Record<'name' | 'desc', NexonL10nData>>,
    required: true
  },
  sectionLabel: {
    type: String,
    default: ''
  }
})

const isMobile = computed(() => useWindowSize().width.value <= MOBILE_WIDTH)
</script>

<template>
  <div class="meta-block">
    <p v-if="sectionLabel" class="meta-label">{{ sectionLabel }}</p>
    <table class="datasheet" v-if="!isMobile">
      <tr>
        <td class="datasheet-title">
          {{ $t('comp-search-scenario-datasheet-item-1') }}
        </td>
        <td>
          <ul class="datasheet-data-ul">
            <NexonI18nDataOutput :data="data.name" :data-mt="dataMt.name" html-element-name="li" />
          </ul>
        </td>
      </tr>
      <tr>
        <td class="datasheet-title">
          {{ $t('comp-search-scenario-datasheet-item-2') }}
        </td>
        <td>
          <ul class="datasheet-data-ul">
            <NexonI18nDataOutput :data="data.desc" :data-mt="dataMt.desc" html-element-name="li" />
          </ul>
        </td>
      </tr>
    </table>
    <table class="datasheet" v-else>
      <tr>
        <td class="datasheet-title">{{ $t('comp-search-scenario-datasheet-item-1') }}</td>
      </tr>
      <tr>
        <td>
          <ul class="datasheet-data-ul">
            <NexonI18nDataOutput :data="data.name" :data-mt="dataMt.name" html-element-name="li" />
          </ul>
        </td>
      </tr>
      <tr>
        <td class="datasheet-title">{{ $t('comp-search-scenario-datasheet-item-2') }}</td>
      </tr>
      <tr>
        <td>
          <ul class="datasheet-data-ul">
            <NexonI18nDataOutput :data="data.desc" :data-mt="dataMt.desc" html-element-name="li" />
          </ul>
        </td>
      </tr>
    </table>
  </div>
</template>

<style scoped>
.meta-block {
  margin-bottom: 1rem;
}
.meta-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--text-muted);
  margin: 0 0 0.375rem;
}
.datasheet-data-ul {
  margin: 0;
  padding: 0 0 0 1.25em;
}
</style>

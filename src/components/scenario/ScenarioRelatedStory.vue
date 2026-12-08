<script setup lang="ts">
import { inject, type PropType, ref } from 'vue'
import type { NexonL10nData } from '@/types/OutsourcedData'

import NexonI18nDataOutput from '@/components/genetic/NexonI18nDataOutput.vue'
import { symbolForMtProgressBool } from '@/tool/translate/MtUtils'

defineProps({
  prevId: {
    type: Object as PropType<Number | null>,
    required: true
  },
  prevName: {
    type: Object as PropType<NexonL10nData | null>,
    required: true
  },
  prevPosString: {
    type: Object as PropType<String | null>,
    required: true
  },
  nextId: {
    type: Object as PropType<Number | null>,
    required: true
  },
  nextName: {
    type: Object as PropType<NexonL10nData | null>,
    required: true
  },
  nextPosString: {
    type: Object as PropType<String | null>,
    required: true
  },
  infoPos: {
    type: String as PropType<'top' | 'bottom' | 'none'>,
    default: 'none'
  }
})

const isMtInProgress = inject(symbolForMtProgressBool) ?? ref(false)
</script>

<template>
  <nav class="related-nav" aria-label="Story navigation">
    <!-- Prev -->
    <div v-if="String(prevId) === 'null' || isMtInProgress" class="nav-card surface nav-disabled">
      <div class="nav-head">
        <span class="pi pi-chevron-left nav-chevron" />
        <div>
          <div class="nav-kicker">
            {{ $t('comp-scenario-related-btn-prev') }}
            <span v-if="String(prevId) !== 'null'">({{ prevId }})</span>
            <span v-else>(—)</span>
          </div>
          <div v-if="prevPosString && infoPos !== 'none'" class="nav-pos">{{ prevPosString }}</div>
        </div>
      </div>
      <ul v-if="prevName && infoPos !== 'none'" class="nav-titles">
        <NexonI18nDataOutput :data="prevName" html-element-name="li" />
      </ul>
    </div>
    <RouterLink v-else :to="`/scenario/${prevId}`" class="nav-card surface nav-link">
      <div class="nav-head">
        <span class="pi pi-chevron-left nav-chevron" />
        <div>
          <div class="nav-kicker">
            {{ $t('comp-scenario-related-btn-prev') }} ({{ prevId }})
          </div>
          <div v-if="prevPosString && infoPos !== 'none'" class="nav-pos">{{ prevPosString }}</div>
        </div>
      </div>
      <ul v-if="prevName && infoPos !== 'none'" class="nav-titles">
        <NexonI18nDataOutput :data="prevName" html-element-name="li" />
      </ul>
    </RouterLink>

    <!-- Next -->
    <div
      v-if="String(nextId) === 'null' || isMtInProgress"
      class="nav-card surface nav-disabled nav-next"
    >
      <div class="nav-head nav-head-right">
        <div>
          <div class="nav-kicker">
            {{ $t('comp-scenario-related-btn-next') }}
            <span v-if="String(nextId) !== 'null'">({{ nextId }})</span>
            <span v-else>(—)</span>
          </div>
          <div v-if="nextPosString && infoPos !== 'none'" class="nav-pos">{{ nextPosString }}</div>
        </div>
        <span class="pi pi-chevron-right nav-chevron" />
      </div>
      <ul v-if="nextName && infoPos !== 'none'" class="nav-titles">
        <NexonI18nDataOutput :data="nextName" html-element-name="li" />
      </ul>
    </div>
    <RouterLink v-else :to="`/scenario/${nextId}`" class="nav-card surface nav-link nav-next">
      <div class="nav-head nav-head-right">
        <div>
          <div class="nav-kicker">
            {{ $t('comp-scenario-related-btn-next') }} ({{ nextId }})
          </div>
          <div v-if="nextPosString && infoPos !== 'none'" class="nav-pos">{{ nextPosString }}</div>
        </div>
        <span class="pi pi-chevron-right nav-chevron" />
      </div>
      <ul v-if="nextName && infoPos !== 'none'" class="nav-titles">
        <NexonI18nDataOutput :data="nextName" html-element-name="li" />
      </ul>
    </RouterLink>
  </nav>
</template>

<style scoped>
.related-nav {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 0.75rem;
  margin: 1.25rem 0;
}

.nav-card {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 0;
  padding: 0.875rem 1rem;
  color: var(--text-color);
  overflow-wrap: break-word;
  transition: border-color 0.15s ease;
}

.nav-link:hover {
  text-decoration: none;
  border-color: var(--p-primary-500);
}

.nav-disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.nav-head {
  display: flex;
  align-items: center;
  gap: 0.625rem;
}

.nav-head-right {
  justify-content: flex-end;
  text-align: right;
}

.nav-chevron {
  font-size: 1rem;
  color: var(--p-primary-500);
  flex: none;
}

.nav-disabled .nav-chevron {
  color: var(--text-muted);
}

.nav-kicker {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-strong);
}

.nav-pos {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.nav-titles {
  margin: 0;
  padding-left: 1.25rem;
  font-size: 0.8125rem;
  color: var(--text-muted);
  line-height: 1.5;
  text-align: left;
}

@media (max-width: 720px) {
  .related-nav {
    grid-template-columns: 1fr;
  }
}
</style>

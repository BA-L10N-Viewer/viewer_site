<script setup lang="ts">
import { computed, type PropType } from 'vue'
import type { NexonL10nData } from '@/types/OutsourcedData'
import { activeLangs } from '@/tool/ConstantComputed'
import { isMissingL10nText, replaceStoryLineUsernameBlank } from '@/tool/StoryTool'
import MultiLangText from '@/components/genetic/MultiLangText.vue'

const props = defineProps({
  data: {
    type: Object as PropType<Record<'name' | 'desc', NexonL10nData>>,
    required: true
  },
  dataMt: {
    type: Object as PropType<Record<'name' | 'desc', Partial<NexonL10nData>>>,
    required: true
  },
  sectionLabel: {
    type: String,
    default: ''
  },
  embedded: {
    type: Boolean,
    default: false
  }
})

const hasDesc = computed(() =>
  activeLangs.value.some(
    (lang) =>
      !isMissingL10nText(props.data?.desc?.[lang]) || !isMissingL10nText(props.dataMt?.desc?.[lang])
  )
)
</script>

<template>
  <section class="meta-card" :class="embedded ? 'meta-card-embedded' : 'surface'">
    <div v-if="sectionLabel" class="meta-label">{{ sectionLabel }}</div>
    <div class="meta-title">
      <MultiLangText :data="data.name" :mt="dataMt.name" :hide-missing-refs="true" />
    </div>
    <div v-if="hasDesc" class="meta-desc">
      <MultiLangText
        :data="data.desc"
        :mt="dataMt.desc"
        :transform="replaceStoryLineUsernameBlank"
        :hide-missing-refs="true"
        :hide-if-all-missing="true"
      />
    </div>
  </section>
</template>

<style scoped>
.meta-card {
  padding: 1rem 1.25rem;
  margin-bottom: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.meta-card-embedded {
  padding: 0.75rem 0.9rem;
  margin-bottom: 0;
  margin-top: 0.25rem;
  background: var(--surface-muted);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
}

.meta-label {
  display: inline-flex;
  align-self: flex-start;
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  background: var(--surface-card);
  border: 1px solid var(--border-color);
  color: var(--text-muted);
}

.meta-title :deep(.ml-primary) {
  font-size: 1rem;
  font-weight: 700;
  color: var(--text-strong);
  line-height: 1.45;
}

.meta-title :deep(.ml-ref) {
  font-size: 0.85rem;
}

.meta-desc {
  padding-top: 0.55rem;
  border-top: 1px solid var(--border-color);
  font-size: 0.85rem;
}

.meta-desc :deep(.ml-primary) {
  color: var(--text-color);
  line-height: 1.55;
}
</style>

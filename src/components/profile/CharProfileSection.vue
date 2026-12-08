<script setup lang="ts">
import { computed, type PropType } from 'vue'
import MultiLangText from '@/components/genetic/MultiLangText.vue'
import { useSetting } from '@/stores/setting'
import { canUseParallelLayout } from '@/tool/ConstantComputed'
import { AllLangLabelKey, AllLangShortLabel } from '@/tool/Constant'
import { convertNewlineToBr } from '@/tool/StoryTool'
import type { SchaleDbL10nDataLang } from '@/types/OutsourcedData'

export interface ProfileFieldItem {
  key: string
  label: string
  data: Partial<Record<SchaleDbL10nDataLang, string>>
  mt: Partial<Record<SchaleDbL10nDataLang, string>>
}

const props = defineProps({
  title: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    default: ''
  },
  fields: {
    type: Array as PropType<ProfileFieldItem[]>,
    required: true
  },
  langs: {
    type: Array as PropType<SchaleDbL10nDataLang[]>,
    required: true
  }
})

const setting = useSetting()

const isParallel = computed(
  () =>
    setting.story_layout === 'parallel' && canUseParallelLayout.value && props.langs.length > 1
)

const parallelTableMinWidth = computed(() => {
  const count = props.langs.length
  return `calc(9.5rem + ${count} * 12rem)`
})

function formatProfileText(raw: string): string {
  return convertNewlineToBr(raw.replace(/\r/g, ''))
}
</script>

<template>
  <section class="profile-section-card">
    <header class="profile-section-head">
      <span v-if="icon" class="pi profile-section-icon" :class="icon" aria-hidden="true" />
      <h2 class="profile-section-title">{{ title }}</h2>
    </header>

    <!-- PARALLEL LAYOUT -->
    <div v-if="isParallel" class="profile-table-wrap">
      <table class="profile-table">
        <colgroup>
          <col class="profile-col-label" />
          <col v-for="lang in langs" :key="lang" class="profile-col-lang" />
        </colgroup>
        <thead>
          <tr>
            <th scope="col" class="profile-th-label">{{ $t('profile-field-header') }}</th>
            <th
              v-for="(lang, idx) in langs"
              :key="lang"
              scope="col"
              class="profile-th-lang"
              :class="{ 'profile-th-primary': idx === 0 }"
            >
              <span class="profile-th-inner">
                <span
                  v-if="idx === 0"
                  class="pi pi-star-fill profile-th-star"
                  aria-hidden="true"
                />
                <span class="profile-th-chip">{{ AllLangShortLabel[lang] }}</span>
                <span>{{ $t(AllLangLabelKey[lang]) }}</span>
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="field in fields" :key="field.key">
            <td class="profile-td-label">{{ field.label }}</td>
            <td v-for="lang in langs" :key="lang" class="profile-td-text">
              <MultiLangText
                :data="field.data"
                :mt="field.mt"
                :langs="[lang]"
                :transform="formatProfileText"
                :show-chips="false"
                role-mode="primary"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- STACKED LAYOUT (default) -->
    <div v-else class="profile-field-list">
      <div v-for="field in fields" :key="field.key" class="profile-field-row">
        <div class="profile-field-label">{{ field.label }}</div>
        <div class="profile-field-value">
          <MultiLangText
            :data="field.data"
            :mt="field.mt"
            :langs="langs"
            :transform="formatProfileText"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.profile-section-card {
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background: var(--surface-card);
  overflow: hidden;
}

.profile-section-head {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.65rem 1rem;
  background: var(--surface-muted);
  border-bottom: 1px solid var(--border-color);
}

.profile-section-icon {
  font-size: 0.9rem;
  color: var(--text-muted);
}

.profile-section-title {
  margin: 0;
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--text-strong);
}

/* Stacked layout */
.profile-field-list {
  display: flex;
  flex-direction: column;
}

.profile-field-row {
  display: grid;
  grid-template-columns: 10.5rem minmax(0, 1fr);
  gap: 0.75rem 1rem;
  padding: 0.8rem 1rem;
  border-top: 1px solid var(--border-color);
}

.profile-field-row:first-child {
  border-top: 0;
}

.profile-field-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--text-muted);
  line-height: 1.65;
}

.profile-field-value {
  min-width: 0;
}

/* Parallel layout */
.profile-table-wrap {
  width: 100%;
  overflow-x: auto;
}

.profile-table {
  width: 100%;
  min-width: v-bind(parallelTableMinWidth);
  table-layout: fixed;
  border-collapse: collapse;
}

.profile-col-label {
  width: 9.5rem;
}

.profile-table thead th {
  background: color-mix(in srgb, var(--surface-muted) 65%, var(--surface-card));
  color: var(--text-muted);
  font-size: 0.8rem;
  font-weight: 600;
  text-align: left;
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid var(--border-color);
  border-right: 1px solid var(--border-color);
}

.profile-table thead th:last-child,
.profile-table tbody td:last-child {
  border-right: 0;
}

.profile-th-label {
  width: 9.5rem;
}

.profile-th-lang {
  color: var(--text-strong) !important;
}

.profile-th-inner {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.profile-th-star {
  font-size: 0.7rem;
  color: var(--p-primary-500);
}

.profile-th-chip {
  padding: 0.05rem 0.35rem;
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 600;
  background: var(--ml-chip-bg);
  border: 1px solid var(--ml-chip-border);
  color: var(--ml-chip-text);
}

.profile-table tbody td {
  padding: 0.7rem 0.75rem;
  border-top: 1px solid var(--border-color);
  border-right: 1px solid var(--border-color);
  vertical-align: top;
}

.profile-table tbody tr:first-child td {
  border-top: 0;
}

.profile-td-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--text-muted);
  line-height: 1.65;
  word-break: break-word;
}

.profile-td-text {
  min-width: 0;
}

@media (max-width: 640px) {
  .profile-field-row {
    grid-template-columns: 1fr;
    gap: 0.35rem;
    padding: 0.7rem 0.85rem;
  }
}
</style>

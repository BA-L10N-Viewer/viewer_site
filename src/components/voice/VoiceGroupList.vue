<script setup lang="ts">
import { computed, defineAsyncComponent, type PropType } from 'vue'
import { useI18n } from 'vue-i18n'
import { useDialog } from 'primevue'
import MultiLangText from '@/components/genetic/MultiLangText.vue'
import { activeLangs, effectiveScenarioLayout } from '@/tool/ConstantComputed'
import { NexonLangLabelKey, NexonLangShortLabel } from '@/tool/Constant'
import { preProcessStringForSearch } from '@/tool/SearchTool'
import type { NexonL10nDataLang } from '@/types/OutsourcedData'
import type { NexonCharVoiceEventVoiceEntryParam } from '@/types/OutsourcedDataVoice'

export interface VoiceBadge {
  text: string
  tone?: 'default' | 'primary' | 'warn' | 'info'
}

export interface VoiceLineItem {
  key: string
  label: string
  badges?: VoiceBadge[]
  conditionParam?: NexonCharVoiceEventVoiceEntryParam
  data: Partial<Record<NexonL10nDataLang, string>>
  mt: Partial<Record<NexonL10nDataLang, string>>
}

export interface VoiceGroupBlock {
  key: string
  title: string
  explanation?: string
  items: VoiceLineItem[]
}

const props = defineProps({
  groups: {
    type: Array as PropType<VoiceGroupBlock[]>,
    required: true
  },
  filterQuery: {
    type: String,
    default: ''
  }
})

const i18n = useI18n()
const pvDialog = useDialog()
const componentDialogVoiceDetail = defineAsyncComponent(() => import('./CharVoiceDetailDialog.vue'))

function showVoiceDetailDialog(explanation: string) {
  pvDialog.open(componentDialogVoiceDetail, {
    props: {
      header: i18n.t('char-voice-ui-detail-dialog-title'),
      modal: true,
      closable: true,
      dismissableMask: true,
      draggable: false,
      style: { width: '50vw' },
      breakpoints: { '800px': '92vw' }
    },
    data: {
      stringExplanation: explanation
    }
  })
}

function showVoiceParamDetailDialog(param: NexonCharVoiceEventVoiceEntryParam) {
  pvDialog.open(componentDialogVoiceDetail, {
    props: {
      header: i18n.t('char-voice-ui-detail-dialog-title-2'),
      modal: true,
      closable: true,
      dismissableMask: true,
      draggable: false,
      style: { width: '50vw' },
      breakpoints: { '800px': '92vw' }
    },
    data: {
      stringExplanation: undefined,
      dataDetail: param
    }
  })
}

const filteredGroups = computed<VoiceGroupBlock[]>(() => {
  const q = preProcessStringForSearch(props.filterQuery.trim().toLowerCase())
  if (!q) return props.groups

  const result: VoiceGroupBlock[] = []
  for (const group of props.groups) {
    const groupMatches = preProcessStringForSearch(group.title.toLowerCase()).includes(q)
    if (groupMatches) {
      result.push(group)
      continue
    }
    const matchingItems = group.items.filter((item) => {
      if (preProcessStringForSearch(item.label.toLowerCase()).includes(q)) return true
      for (const lang of activeLangs.value) {
        const text = item.data[lang]
        if (text && preProcessStringForSearch(text.toLowerCase()).includes(q)) return true
        const mtText = item.mt[lang]
        if (mtText && preProcessStringForSearch(mtText.toLowerCase()).includes(q)) return true
      }
      return false
    })
    if (matchingItems.length > 0) {
      result.push({ ...group, items: matchingItems })
    }
  }
  return result
})

const isParallel = computed(() => effectiveScenarioLayout.value === 'parallel')
const parallelTableMinWidth = computed(() => {
  const count = activeLangs.value.length
  return `calc(6.5rem + ${count} * 12rem)`
})
</script>

<template>
  <div v-if="filteredGroups.length === 0" class="voice-empty">
    <span class="pi pi-volume-off voice-empty-icon" aria-hidden="true" />
    <p class="voice-empty-text">
      {{ filterQuery.trim() ? $t('search-no-results') : $t('voice-no-data') }}
    </p>
  </div>

  <div v-else class="voice-groups">
    <section v-for="group in filteredGroups" :key="group.key" class="voice-group-card">
      <header class="voice-group-head">
        <div class="voice-group-title-wrap">
          <h3 class="voice-group-title">{{ group.title }}</h3>
          <span class="voice-group-count">{{ group.items.length }}</span>
        </div>
        <button
          v-if="group.explanation"
          type="button"
          class="voice-info-btn"
          :aria-label="i18n.t('char-voice-ui-detail-dialog-title')"
          v-tooltip.top="group.explanation"
          @click="showVoiceDetailDialog(group.explanation)"
        >
          <span class="pi pi-question-circle" aria-hidden="true" />
        </button>
      </header>

      <!-- PARALLEL LAYOUT -->
      <div v-if="isParallel" class="voice-table-wrap">
        <table class="voice-table">
          <colgroup>
            <col class="voice-col-meta" />
            <col v-for="lang in activeLangs" :key="lang" class="voice-col-lang" />
          </colgroup>
          <thead>
            <tr>
              <th scope="col" class="voice-th-meta">#</th>
              <th
                v-for="(lang, idx) in activeLangs"
                :key="lang"
                scope="col"
                class="voice-th-lang"
                :class="{ 'voice-th-primary': idx === 0 }"
              >
                <span class="voice-th-inner">
                  <span v-if="idx === 0" class="pi pi-star-fill voice-th-star" aria-hidden="true" />
                  <span class="voice-th-chip">{{ NexonLangShortLabel[lang] }}</span>
                  <span>{{ $t(NexonLangLabelKey[lang]) }}</span>
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in group.items" :key="item.key">
              <td class="voice-td-meta">
                <div class="voice-meta-stack">
                  <span class="voice-line-label">{{ item.label }}</span>
                  <span
                    v-for="(badge, bIdx) in item.badges || []"
                    :key="bIdx"
                    class="voice-badge"
                    :class="`voice-badge-${badge.tone || 'default'}`"
                  >
                    {{ badge.text }}
                  </span>
                  <button
                    v-if="item.conditionParam && item.conditionParam.DialogConditionDetail !== 'None'"
                    type="button"
                    class="voice-cond-btn"
                    :aria-label="i18n.t('char-voice-ui-detail-dialog-title-2')"
                    v-tooltip.top="i18n.t('char-voice-ui-detail-dialog-title-2')"
                    @click="showVoiceParamDetailDialog(item.conditionParam)"
                  >
                    <span class="pi pi-database" aria-hidden="true" />
                  </button>
                </div>
              </td>
              <td
                v-for="lang in activeLangs"
                :key="lang"
                class="voice-td-text"
              >
                <MultiLangText
                  :data="item.data"
                  :mt="item.mt"
                  :langs="[lang]"
                  :show-chips="false"
                  role-mode="primary"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- STACKED LAYOUT (default) -->
      <div v-else class="voice-items-list">
        <div v-for="item in group.items" :key="item.key" class="voice-item-row">
          <div class="voice-item-meta">
            <span class="voice-line-label">{{ item.label }}</span>
            <span
              v-for="(badge, bIdx) in item.badges || []"
              :key="bIdx"
              class="voice-badge"
              :class="`voice-badge-${badge.tone || 'default'}`"
            >
              {{ badge.text }}
            </span>
            <button
              v-if="item.conditionParam && item.conditionParam.DialogConditionDetail !== 'None'"
              type="button"
              class="voice-cond-btn"
              :aria-label="i18n.t('char-voice-ui-detail-dialog-title-2')"
              v-tooltip.top="i18n.t('char-voice-ui-detail-dialog-title-2')"
              @click="showVoiceParamDetailDialog(item.conditionParam)"
            >
              <span class="pi pi-database" aria-hidden="true" />
              <span>{{ $t('voice-condition-short') }}</span>
            </button>
          </div>
          <div class="voice-item-body">
            <MultiLangText :data="item.data" :mt="item.mt" />
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.voice-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 2.5rem 1rem;
  color: var(--text-muted);
  text-align: center;
}

.voice-empty-icon {
  font-size: 1.5rem;
  opacity: 0.6;
}

.voice-empty-text {
  margin: 0;
  font-size: 0.9rem;
}

.voice-groups {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.voice-group-card {
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background: var(--surface-card);
  overflow: hidden;
}

.voice-group-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.625rem 0.95rem;
  background: var(--surface-muted);
  border-bottom: 1px solid var(--border-color);
}

.voice-group-title-wrap {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.45rem;
  min-width: 0;
}

.voice-group-title {
  margin: 0;
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--text-strong);
}

.voice-group-count {
  display: inline-flex;
  align-items: center;
  padding: 0.04rem 0.45rem;
  border-radius: 999px;
  background: var(--surface-card);
  border: 1px solid var(--border-color);
  color: var(--text-muted);
  font-size: 0.72rem;
  font-weight: 600;
}

.voice-info-btn,
.voice-cond-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.2rem 0.45rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
  background: var(--surface-card);
  color: var(--text-muted);
  font-size: 0.75rem;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    color 0.15s ease;
}

.voice-info-btn:hover,
.voice-cond-btn:hover {
  border-color: var(--p-primary-500);
  color: var(--link-color);
}

/* Stacked items */
.voice-items-list {
  display: flex;
  flex-direction: column;
}

.voice-item-row {
  display: grid;
  grid-template-columns: 7.5rem minmax(0, 1fr);
  gap: 0.75rem;
  padding: 0.75rem 0.95rem;
  border-top: 1px solid var(--border-color);
}

.voice-item-row:first-child {
  border-top: 0;
}

.voice-item-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.35rem;
}

.voice-line-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--text-muted);
}

.voice-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.05rem 0.4rem;
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 600;
  background: var(--surface-muted);
  border: 1px solid var(--border-color);
  color: var(--text-muted);
  white-space: nowrap;
}

.voice-badge-primary {
  background: color-mix(in srgb, var(--p-primary-500) 12%, var(--surface-card));
  border-color: color-mix(in srgb, var(--p-primary-500) 40%, var(--border-color));
  color: var(--p-primary-600);
}

:root.p-dark .voice-badge-primary {
  color: var(--p-primary-300);
}

.voice-badge-warn {
  background: color-mix(in srgb, var(--accent-orange) 12%, var(--surface-card));
  border-color: color-mix(in srgb, var(--accent-orange) 35%, var(--border-color));
  color: var(--accent-orange);
}

.voice-badge-info {
  background: color-mix(in srgb, var(--accent-green) 12%, var(--surface-card));
  border-color: color-mix(in srgb, var(--accent-green) 35%, var(--border-color));
  color: var(--accent-green);
}

.voice-item-body {
  min-width: 0;
}

/* Parallel table */
.voice-table-wrap {
  width: 100%;
  overflow-x: auto;
}

.voice-table {
  width: 100%;
  min-width: v-bind(parallelTableMinWidth);
  table-layout: fixed;
  border-collapse: collapse;
}

.voice-col-meta {
  width: 6.5rem;
}

.voice-table thead th {
  background: color-mix(in srgb, var(--surface-muted) 65%, var(--surface-card));
  color: var(--text-muted);
  font-size: 0.8rem;
  font-weight: 600;
  text-align: left;
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid var(--border-color);
  border-right: 1px solid var(--border-color);
}

.voice-table thead th:last-child,
.voice-table tbody td:last-child {
  border-right: 0;
}

.voice-th-meta {
  width: 6.5rem;
}

.voice-th-lang {
  color: var(--text-strong) !important;
}

.voice-th-inner {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.voice-th-star {
  font-size: 0.7rem;
  color: var(--p-primary-500);
}

.voice-th-chip {
  padding: 0.05rem 0.35rem;
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 600;
  background: var(--ml-chip-bg);
  border: 1px solid var(--ml-chip-border);
  color: var(--ml-chip-text);
}

.voice-table tbody td {
  padding: 0.65rem 0.75rem;
  border-top: 1px solid var(--border-color);
  border-right: 1px solid var(--border-color);
  vertical-align: top;
}

.voice-table tbody tr:first-child td {
  border-top: 0;
}

.voice-meta-stack {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.3rem;
}

@media (max-width: 640px) {
  .voice-item-row {
    grid-template-columns: 1fr;
    gap: 0.4rem;
    padding: 0.65rem 0.75rem;
  }
  .voice-item-meta {
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
  }
}
</style>

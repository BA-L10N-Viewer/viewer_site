<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSetting } from '@/stores/setting'
import { useI18nTlControl } from '@/stores/i18nTlControl'
import {
  activeLangs,
  canUseParallelLayout
} from '@/tool/ConstantComputed'
import {
  autoTranslateLanguage,
  nexonDataLangOptions,
  NexonLangLabelKey,
  NexonLangShortLabel
} from '@/tool/Constant'
import type { NexonL10nDataLang } from '@/types/OutsourcedData'
import StoryI18nSetting from '@/components/setting/StoryI18nSetting.vue'

import PvButton from 'primevue/button'
import PvDialog from 'primevue/dialog'
import PvPopover from 'primevue/popover'
import PvSelect from 'primevue/select'
import PvSelectButton from 'primevue/selectbutton'

const props = defineProps({
  showLayoutToggle: {
    type: Boolean,
    default: false
  },
  showMt: {
    type: Boolean,
    default: true
  },
  /* disable the MT button when the page has nothing selectable to translate */
  mtDisabled: {
    type: Boolean,
    default: false
  }
})

const setting = useSetting()
const mtControl = useI18nTlControl()
const i18n = useI18n()

const addLangPopover = ref<InstanceType<typeof PvPopover> | null>(null)
const mtPopover = ref<InstanceType<typeof PvPopover> | null>(null)
const settingsDialogVisible = ref(false)

const dragFromIdx = ref<number | null>(null)
const dragOverIdx = ref<number | null>(null)

const isBusy = computed(() => mtControl.isBusy)

const mtPercent = computed(() => {
  const { completed, total } = mtControl.progress
  if (!total || total <= 0) return 0
  return Math.round((completed / total) * 100)
})

const hasAnyMt = computed(() =>
  activeLangs.value.some((lang) => mtControl.langStatus[lang] === 'done')
)

const isOpenAiUnconfigured = computed(
  () =>
    setting.auto_i18n_service === 'openai' &&
    (!setting.auto_i18n_openai_endpoint.trim() || !setting.auto_i18n_openai_model.trim())
)

const showLayoutControls = computed(
  () => props.showLayoutToggle && canUseParallelLayout.value && activeLangs.value.length > 1
)

function onDragStart(idx: number, event: DragEvent) {
  if (isBusy.value) {
    event.preventDefault()
    return
  }
  dragFromIdx.value = idx
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', String(idx))
  }
}

function onDragOver(idx: number, event: DragEvent) {
  if (dragFromIdx.value === null || isBusy.value) return
  event.preventDefault()
  dragOverIdx.value = idx
}

function onDrop(idx: number) {
  if (dragFromIdx.value !== null && !isBusy.value) {
    setting.moveLang(dragFromIdx.value, idx)
  }
  dragFromIdx.value = null
  dragOverIdx.value = null
}

function onDragEnd() {
  dragFromIdx.value = null
  dragOverIdx.value = null
}

function onChipClick(lang: NexonL10nDataLang, idx: number) {
  if (isBusy.value || idx === 0) return
  setting.setPrimaryLang(lang)
}

function onRemoveChip(lang: NexonL10nDataLang) {
  if (isBusy.value || activeLangs.value.length <= 1) return
  setting.removeLang(lang)
}

function toggleAddLangPopover(event: Event) {
  addLangPopover.value?.toggle(event)
}

function toggleMtPopover(event: Event) {
  mtPopover.value?.toggle(event)
}
</script>

<template>
  <div class="lang-toolbar" role="region" :aria-label="$t('comp-lang-toolbar-aria')">
    <div class="lang-toolbar-group lang-chips-group">
      <div
        v-for="(lang, idx) in activeLangs"
        :key="lang"
        class="lang-pill"
        :class="{
          'lang-pill-primary': idx === 0,
          'lang-pill-dragging': dragFromIdx === idx,
          'lang-pill-drop-target': dragOverIdx === idx && dragFromIdx !== idx,
          'lang-pill-disabled': isBusy
        }"
        :draggable="!isBusy"
        @dragstart="onDragStart(idx, $event)"
        @dragover="onDragOver(idx, $event)"
        @drop="onDrop(idx)"
        @dragend="onDragEnd"
      >
        <button
          type="button"
          class="lang-pill-main"
          :disabled="isBusy"
          :aria-pressed="idx === 0"
          v-tooltip.bottom="
            idx === 0
              ? `${$t(NexonLangLabelKey[lang])} · ${$t('comp-lang-toolbar-primary-tip')}`
              : `${$t(NexonLangLabelKey[lang])} · ${$t('comp-lang-toolbar-set-primary')}`
          "
          @click="onChipClick(lang, idx)"
        >
          <span
            v-if="idx === 0"
            class="pi pi-star-fill lang-pill-star"
            aria-hidden="true"
          />
          <span class="lang-pill-code">{{ NexonLangShortLabel[lang] }}</span>
          <span
            v-if="mtControl.langStatus[lang] === 'done'"
            class="lang-pill-mt-dot"
            :title="`MT·${setting.auto_i18n_lang.toUpperCase()}`"
          />
        </button>
        <button
          v-if="activeLangs.length > 1"
          type="button"
          class="lang-pill-remove"
          :disabled="isBusy"
          :aria-label="`${$t('comp-lang-toolbar-remove')} ${$t(NexonLangLabelKey[lang])}`"
          @click.stop="onRemoveChip(lang)"
        >
          <span class="pi pi-times" />
        </button>
      </div>

      <PvButton
        type="button"
        severity="secondary"
        outlined
        size="small"
        class="toolbar-btn toolbar-add-btn"
        :disabled="isBusy"
        :aria-label="$t('comp-lang-toolbar-add')"
        v-tooltip.bottom="$t('comp-lang-toolbar-add')"
        @click="toggleAddLangPopover"
      >
        <span class="pi pi-plus" />
        <span class="toolbar-btn-label">{{ $t('comp-lang-toolbar-langs') }}</span>
      </PvButton>
    </div>

    <div class="lang-toolbar-group lang-actions-group">
      <div
        v-if="showLayoutControls"
        class="layout-switch"
        role="group"
        :aria-label="$t('comp-story-layout-label')"
      >
        <button
          type="button"
          class="layout-switch-btn"
          :class="{ active: setting.story_layout === 'stacked' }"
          :aria-pressed="setting.story_layout === 'stacked'"
          :title="$t('comp-story-layout-stacked')"
          @click="setting.setStoryLayout('stacked')"
        >
          <span class="pi pi-bars" />
          <span class="layout-switch-label">{{ $t('comp-story-layout-stacked-short') }}</span>
        </button>
        <button
          type="button"
          class="layout-switch-btn"
          :class="{ active: setting.story_layout === 'parallel' }"
          :aria-pressed="setting.story_layout === 'parallel'"
          :title="$t('comp-story-layout-parallel')"
          @click="setting.setStoryLayout('parallel')"
        >
          <span class="pi pi-table" />
          <span class="layout-switch-label">{{ $t('comp-story-layout-parallel-short') }}</span>
        </button>
      </div>

      <PvButton
        v-if="showMt"
        type="button"
        :severity="isBusy ? 'warn' : hasAnyMt ? 'info' : 'secondary'"
        outlined
        size="small"
        class="toolbar-btn"
        :disabled="mtDisabled && !isBusy"
        :aria-label="$t('comp-lang-toolbar-mt')"
        v-tooltip.bottom="$t('comp-lang-toolbar-mt')"
        @click="toggleMtPopover"
      >
        <span :class="isBusy ? 'pi pi-spin pi-spinner' : 'pi pi-language'" />
        <span v-if="isBusy">{{ mtPercent }}%</span>
        <span v-else class="toolbar-btn-label">MT</span>
      </PvButton>

      <PvButton
        type="button"
        severity="secondary"
        outlined
        size="small"
        class="toolbar-btn toolbar-icon-only"
        :aria-label="$t('comp-story-i18n-h3')"
        v-tooltip.bottom="$t('comp-story-i18n-h3')"
        @click="settingsDialogVisible = true"
      >
        <span class="pi pi-sliders-h" />
      </PvButton>
    </div>

    <!-- Language Picker Popover -->
    <PvPopover ref="addLangPopover">
      <div class="lang-popover">
        <div class="lang-popover-header">
          <span class="lang-popover-title">{{ $t('comp-lang-toolbar-picker-title') }}</span>
          <span class="lang-popover-hint">{{ $t('comp-lang-toolbar-picker-hint') }}</span>
        </div>
        <div class="lang-popover-list">
          <button
            v-for="opt in nexonDataLangOptions"
            :key="opt.value"
            type="button"
            class="lang-option-item"
            :class="{
              'is-selected': activeLangs.includes(opt.value),
              'is-primary': activeLangs[0] === opt.value
            }"
            :disabled="isBusy || (activeLangs.length === 1 && activeLangs[0] === opt.value)"
            @click="setting.toggleLang(opt.value)"
          >
            <span class="lang-option-check">
              <span v-if="activeLangs[0] === opt.value" class="pi pi-star-fill" />
              <span v-else-if="activeLangs.includes(opt.value)" class="pi pi-check" />
            </span>
            <span class="lang-option-code">{{ opt.shortLabel }}</span>
            <span class="lang-option-name">{{ $t(opt.label) }}</span>
          </button>
        </div>
      </div>
    </PvPopover>

    <!-- Quick MT Popover -->
    <PvPopover v-if="showMt" ref="mtPopover">
      <div class="mt-popover">
        <div class="mt-popover-row">
          <span class="mt-popover-label">{{ $t('comp-story-i18n-select-2') }}</span>
          <PvSelect
            v-model="setting.auto_i18n_lang"
            :options="autoTranslateLanguage"
            :optionLabel="(item) => i18n.t(item.label)"
            optionValue="value"
            size="small"
            class="mt-popover-select"
            :disabled="isBusy"
          />
        </div>

        <div v-if="isOpenAiUnconfigured" class="mt-popover-warn">
          <span class="pi pi-exclamation-triangle" aria-hidden="true" />
          <span>{{ $t('comp-story-i18n-openai-unconfigured') }}</span>
          <button
            type="button"
            class="mt-popover-warn-link"
            @click="
              () => {
                mtPopover?.hide()
                settingsDialogVisible = true
              }
            "
          >
            {{ $t('navi-3') }}
          </button>
        </div>

        <div class="mt-popover-langs">
          <div v-for="lang in activeLangs" :key="lang" class="mt-lang-row">
            <span class="lang-option-code">{{ NexonLangShortLabel[lang] }}</span>
            <span class="mt-lang-name">{{ $t(NexonLangLabelKey[lang]) }}</span>
            <div class="mt-lang-btns">
              <PvButton
                type="button"
                severity="success"
                outlined
                size="small"
                :disabled="isBusy"
                v-tooltip.top="$t('comp-story-i18n-btn-auto-7')"
                @click="mtControl.requestTranslate(lang)"
              >
                <span class="pi pi-language" />
              </PvButton>
              <PvButton
                type="button"
                severity="danger"
                outlined
                size="small"
                :disabled="isBusy"
                v-tooltip.top="$t('comp-story-i18n-btn-auto-6-tooltip')"
                @click="mtControl.requestClear(lang)"
              >
                <span class="pi pi-trash" />
              </PvButton>
            </div>
          </div>
        </div>

        <PvSelectButton
          class="mt-mode-toggle"
          size="small"
          v-model="setting.auto_i18n_showauto"
          :option-label="(item) => i18n.t(item.label)"
          option-value="value"
          :allow-empty="false"
          :options="[
            { label: 'comp-story-i18n-btn-showboth', value: false },
            { label: 'comp-story-i18n-btn-showauto', value: true }
          ]"
        />
      </div>
    </PvPopover>

    <!-- Full L10N Settings Dialog -->
    <PvDialog
      v-model:visible="settingsDialogVisible"
      modal
      :header="$t('comp-story-i18n-h3')"
      :closable="true"
      :draggable="false"
      :dismissableMask="true"
      :style="{ width: '92%', maxWidth: '52rem' }"
    >
      <StoryI18nSetting :show_title="false" :show_ml="showMt" />
    </PvDialog>
  </div>
</template>

<style scoped>
.lang-toolbar {
  position: sticky;
  top: calc(var(--header-h) + 0.5rem);
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem 0.75rem;
  padding: 0.5rem 0.75rem;
  margin-bottom: 0.875rem;
  background: color-mix(in srgb, var(--surface-card) 92%, transparent);
  -webkit-backdrop-filter: saturate(150%) blur(10px);
  backdrop-filter: saturate(150%) blur(10px);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06);
}

:root.p-dark .lang-toolbar {
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.32);
}

.lang-toolbar-group {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.375rem;
}

.lang-pill {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--surface-muted);
  color: var(--text-color);
  font-size: 0.8125rem;
  font-weight: 600;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease,
    opacity 0.15s ease;
  cursor: grab;
}

.lang-pill:active {
  cursor: grabbing;
}

.lang-pill:hover:not(.lang-pill-disabled) {
  border-color: var(--p-primary-400);
}

.lang-pill-primary {
  background: color-mix(in srgb, var(--p-primary-500) 14%, var(--surface-card));
  border-color: color-mix(in srgb, var(--p-primary-500) 50%, var(--border-color));
  color: var(--p-primary-600);
}

:root.p-dark .lang-pill-primary {
  background: color-mix(in srgb, var(--p-primary-500) 22%, var(--surface-card));
  border-color: color-mix(in srgb, var(--p-primary-400) 55%, var(--border-color));
  color: var(--p-primary-300);
}

.lang-pill-dragging {
  opacity: 0.45;
}

.lang-pill-drop-target {
  box-shadow: -2px 0 0 0 var(--p-primary-500);
}

.lang-pill-disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.lang-pill-main {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.25rem 0.55rem;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: inherit;
}

.lang-pill-star {
  font-size: 0.7rem;
}

.lang-pill-mt-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: var(--p-primary-500);
}

.lang-pill-remove {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.25rem 0.45rem 0.25rem 0.1rem;
  border: 0;
  background: transparent;
  color: var(--text-muted);
  font-size: 0.6875rem;
  cursor: pointer;
}

.lang-pill-remove:hover:not(:disabled) {
  color: var(--accent-red);
}

.toolbar-btn {
  padding: 0.28rem 0.55rem;
  font-size: 0.8125rem;
  gap: 0.35rem;
}

.toolbar-icon-only {
  padding: 0.28rem 0.5rem;
}

.layout-switch {
  display: inline-flex;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  overflow: hidden;
  background: var(--surface-muted);
}

.layout-switch-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.28rem 0.6rem;
  border: 0;
  background: transparent;
  color: var(--text-muted);
  font-size: 0.8125rem;
  font-weight: 500;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.layout-switch-btn + .layout-switch-btn {
  border-left: 1px solid var(--border-color);
}

.layout-switch-btn.active {
  background: color-mix(in srgb, var(--p-primary-500) 14%, var(--surface-card));
  color: var(--p-primary-600);
  font-weight: 600;
}

:root.p-dark .layout-switch-btn.active {
  background: color-mix(in srgb, var(--p-primary-500) 22%, var(--surface-card));
  color: var(--p-primary-300);
}

/* Popovers */
.lang-popover {
  width: 19rem;
  max-width: calc(100vw - 2.5rem);
}

.lang-popover-header {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  margin-bottom: 0.5rem;
  padding-bottom: 0.45rem;
  border-bottom: 1px solid var(--border-color);
}

.lang-popover-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-strong);
}

.lang-popover-hint {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.lang-popover-list {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.lang-option-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  padding: 0.375rem 0.5rem;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--text-color);
  font-size: 0.8125rem;
  text-align: left;
  cursor: pointer;
}

.lang-option-item:hover:not(:disabled) {
  background: var(--surface-hover);
}

.lang-option-item.is-selected {
  background: color-mix(in srgb, var(--p-primary-500) 10%, transparent);
  border-color: color-mix(in srgb, var(--p-primary-500) 30%, transparent);
}

.lang-option-item:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.lang-option-check {
  width: 1rem;
  flex: none;
  display: inline-flex;
  justify-content: center;
  color: var(--p-primary-500);
  font-size: 0.75rem;
}

.lang-option-code {
  flex: none;
  min-width: 3rem;
  text-align: center;
  padding: 0.05rem 0.35rem;
  border-radius: 4px;
  background: var(--ml-chip-bg);
  border: 1px solid var(--ml-chip-border);
  color: var(--ml-chip-text);
  font-size: 0.7rem;
  font-weight: 600;
}

.lang-option-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mt-popover {
  width: 21rem;
  max-width: calc(100vw - 2.5rem);
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.mt-popover-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.mt-popover-label {
  font-size: 0.8125rem;
  color: var(--text-muted);
  white-space: nowrap;
}

.mt-popover-select {
  flex: 1;
  min-width: 0;
}

.mt-popover-warn {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.4rem 0.55rem;
  border-radius: var(--radius-sm);
  background: color-mix(in srgb, var(--accent-red) 10%, var(--surface-muted));
  border: 1px solid color-mix(in srgb, var(--accent-red) 30%, var(--border-color));
  font-size: 0.75rem;
  color: var(--text-strong);
}

.mt-popover-warn .pi {
  flex: none;
  color: var(--accent-red);
}

.mt-popover-warn-link {
  margin-left: auto;
  flex: none;
  border: 0;
  background: transparent;
  color: var(--p-primary-500);
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
  text-decoration: underline;
}

.mt-popover-langs {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding-top: 0.45rem;
  border-top: 1px solid var(--border-color);
}

.mt-lang-row {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.mt-lang-name {
  flex: 1;
  min-width: 0;
  font-size: 0.8125rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mt-lang-btns {
  display: inline-flex;
  gap: 0.25rem;
  flex: none;
}

.mt-mode-toggle {
  display: grid;
  grid-template-columns: 1fr 1fr;
  width: 100%;
}

.mt-mode-toggle :deep(.p-togglebutton) {
  justify-content: center;
  font-size: 0.75rem;
}

@media (max-width: 640px) {
  .lang-toolbar {
    top: calc(var(--header-h) + 0.25rem);
    padding: 0.4rem 0.55rem;
  }
  .toolbar-btn-label,
  .layout-switch-label {
    display: none;
  }
}
</style>

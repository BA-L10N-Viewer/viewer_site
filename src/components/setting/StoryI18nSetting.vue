<script setup lang="ts">
import { useSetting } from '@/stores/setting'
import {
  autoTranslateLanguage,
  MOBILE_WIDTH,
  nexonDataLangOptions,
  NexonLangLabelKey,
  NexonLangShortLabel,
  selectAutoTranslateService
} from '@/tool/Constant'
import { computed, ref } from 'vue'
import { useWindowSize } from '@vueuse/core'
import { useI18nTlControl } from '@/stores/i18nTlControl'
import { useI18n } from 'vue-i18n'
import { activeLangs } from '@/tool/ConstantComputed'
import type { NexonL10nDataLang } from '@/types/OutsourcedData'

import PvSelect from 'primevue/select'
import PvDivider from 'primevue/divider'
import PvButton from 'primevue/button'
import PvSelectButton from 'primevue/selectbutton'
import PvToggleSwitch from 'primevue/toggleswitch'

const screenWidth = useWindowSize().width
const isMobileWidth = computed(() => screenWidth.value <= MOBILE_WIDTH)

const setting = useSetting()
const i18n = useI18n()

defineProps({
  show_ml: {
    type: Boolean,
    default: true
  },
  show_title: {
    type: Boolean,
    default: false
  }
})

const ML_pinia = useI18nTlControl()

const isBusy = computed(() => ML_pinia.isBusy)
const busyCode = computed(() => {
  if (ML_pinia.activeAction === 'translate') return 1
  if (ML_pinia.activeAction === 'clear') return 2
  return 0
})

const progressPercentage = computed(() => {
  const { completed, total } = ML_pinia.progress
  if (!total || total <= 0) return 0
  return parseFloat(((completed / total) * 100).toFixed(2))
})

const availableToAdd = computed(() =>
  nexonDataLangOptions.filter((opt) => !activeLangs.value.includes(opt.value))
)

const langToAdd = ref<NexonL10nDataLang | null>(null)

function onAddLang(value: NexonL10nDataLang | null) {
  if (!value) return
  setting.addLang(value)
  langToAdd.value = null
}

const layoutOptions = [
  { label: 'comp-story-layout-stacked-short', icon: 'pi-bars', value: 'stacked' },
  { label: 'comp-story-layout-parallel-short', icon: 'pi-table', value: 'parallel' }
] as const

const scenarioModeOptions = [
  { label: 'comp-story-i18n-scenario-mode-0', value: 0 },
  { label: 'comp-story-i18n-scenario-mode-1', value: 1 }
] as const

const mtDisplayOptions = [
  { label: 'comp-story-i18n-mt-display-both', value: false },
  { label: 'comp-story-i18n-mt-display-only', value: true }
] as const
</script>

<template>
  <div class="i18n-setting">
    <h2 v-if="show_title" class="section-heading">{{ $t('comp-story-i18n-h3') }}</h2>

    <!-- 1. ACTIVE LANGUAGES (ORDERED) -->
    <section class="setting-group">
      <div class="group-header">
        <span class="group-title">{{ $t('comp-story-i18n-langs-heading') }}</span>
        <span class="group-hint">{{ $t('comp-story-i18n-langs-hint') }}</span>
      </div>

      <div class="setting-rows">
        <div
          v-for="(lang, idx) in activeLangs"
          :key="lang"
          class="lang-item-row"
          :class="{ 'lang-item-primary': idx === 0 }"
        >
          <div class="lang-item-info">
            <span v-if="idx === 0" class="lang-role-badge lang-role-primary">
              <span class="pi pi-star-fill" aria-hidden="true" />
              <span>{{ $t('comp-story-i18n-primary-badge') }}</span>
            </span>
            <span v-else class="lang-role-badge">#{{ idx + 1 }}</span>

            <span class="lang-short-chip">{{ NexonLangShortLabel[lang] }}</span>
            <span class="lang-full-name">{{ $t(NexonLangLabelKey[lang]) }}</span>
          </div>

          <div class="i18n-actions">
            <PvButton
              v-if="idx > 0"
              severity="secondary"
              outlined
              size="small"
              class="i18n-icon-btn"
              :disabled="isBusy"
              :aria-label="$t('comp-lang-toolbar-set-primary')"
              v-tooltip.top="$t('comp-lang-toolbar-set-primary')"
              @click="setting.setPrimaryLang(lang)"
            >
              <span class="pi pi-star" />
            </PvButton>
            <PvButton
              severity="secondary"
              outlined
              size="small"
              class="i18n-icon-btn"
              :disabled="isBusy || idx === 0"
              :aria-label="$t('comp-story-i18n-move-up')"
              v-tooltip.top="$t('comp-story-i18n-move-up')"
              @click="setting.moveLang(idx, idx - 1)"
            >
              <span class="pi pi-arrow-up" />
            </PvButton>
            <PvButton
              severity="secondary"
              outlined
              size="small"
              class="i18n-icon-btn"
              :disabled="isBusy || idx === activeLangs.length - 1"
              :aria-label="$t('comp-story-i18n-move-down')"
              v-tooltip.top="$t('comp-story-i18n-move-down')"
              @click="setting.moveLang(idx, idx + 1)"
            >
              <span class="pi pi-arrow-down" />
            </PvButton>

            <template v-if="show_ml">
              <PvButton
                severity="success"
                outlined
                size="small"
                class="i18n-action-btn"
                :disabled="isBusy"
                :aria-label="$t('comp-story-i18n-btn-auto-7')"
                v-tooltip.top="$t('comp-story-i18n-btn-auto-7')"
                @click="ML_pinia.requestTranslate(lang)"
              >
                <span class="pi pi-language" />
                <span v-if="!isMobileWidth">{{ $t('comp-story-i18n-btn-auto-7') }}</span>
              </PvButton>
              <PvButton
                severity="danger"
                outlined
                size="small"
                class="i18n-action-btn"
                :disabled="isBusy"
                :aria-label="$t('comp-story-i18n-btn-auto-6-tooltip')"
                v-tooltip.top="$t('comp-story-i18n-btn-auto-6-tooltip')"
                @click="ML_pinia.requestClear(lang)"
              >
                <span class="pi pi-trash" />
                <span v-if="!isMobileWidth">{{ $t('comp-story-i18n-btn-auto-6') }}</span>
              </PvButton>
            </template>

            <PvButton
              severity="secondary"
              outlined
              size="small"
              class="i18n-icon-btn"
              :disabled="isBusy || activeLangs.length <= 1"
              :aria-label="$t('comp-lang-toolbar-remove')"
              v-tooltip.top="$t('comp-lang-toolbar-remove')"
              @click="setting.removeLang(lang)"
            >
              <span class="pi pi-times" />
            </PvButton>
          </div>
        </div>
      </div>

      <div v-if="availableToAdd.length > 0" class="add-lang-row">
        <PvSelect
          v-model="langToAdd"
          :options="availableToAdd"
          :optionLabel="(item) => `${item.shortLabel} · ${i18n.t(item.label)}`"
          optionValue="value"
          :placeholder="$t('comp-story-i18n-add-placeholder')"
          :disabled="isBusy"
          class="add-lang-select"
          @update:model-value="onAddLang"
        />
      </div>
    </section>

    <PvDivider />

    <!-- 2. DISPLAY & READING OPTIONS -->
    <section class="setting-group">
      <div class="group-header">
        <span class="group-title">{{ $t('comp-story-i18n-group-display') }}</span>
      </div>

      <div class="mode-rows">
        <div class="mode-row">
          <span class="mode-label">{{ $t('comp-story-layout-label') }}</span>
          <PvSelectButton
            v-model="setting.story_layout"
            :options="[...layoutOptions]"
            option-value="value"
            :allow-empty="false"
            class="mode-select-btn"
          >
            <template #option="{ option }">
              <span :class="['pi', option.icon]" aria-hidden="true" />
              <span>{{ $t(option.label) }}</span>
            </template>
          </PvSelectButton>
        </div>

        <div class="mode-row-wrap">
          <div class="mode-row">
            <span class="mode-label">{{ $t('comp-story-i18n-scenario-mode-label') }}</span>
            <PvSelectButton
              v-model="setting.scenario_display_mode"
              :options="[...scenarioModeOptions]"
              :option-label="(i) => i18n.t(i.label)"
              option-value="value"
              :allow-empty="false"
              class="mode-select-btn"
            />
          </div>
          <p class="mode-tip">{{ $t('comp-setting-scenario-mode-tip') }}</p>
        </div>
      </div>

      <div class="switch-list">
        <label class="switch-row" for="opt-lang-chips">
          <span class="switch-text">
            <span class="switch-label">{{ $t('comp-story-i18n-opt-lang-chips') }}</span>
            <span class="switch-hint">{{ $t('comp-story-i18n-opt-lang-chips-hint') }}</span>
          </span>
          <PvToggleSwitch input-id="opt-lang-chips" v-model="setting.story_show_lang_chip" />
        </label>

        <label class="switch-row" for="opt-char-icon">
          <span class="switch-text">
            <span class="switch-label">{{ $t('comp-story-i18n-opt-char-icon') }}</span>
          </span>
          <PvToggleSwitch input-id="opt-char-icon" v-model="setting.ui_show_char_icon" />
        </label>

        <label class="switch-row" for="opt-zh-community">
          <span class="switch-text">
            <span class="switch-label">{{ $t('comp-story-i18n-opt-zh-community') }}</span>
            <span class="switch-hint">{{ $t('comp-story-i18n-opt-zh-community-hint') }}</span>
          </span>
          <PvToggleSwitch input-id="opt-zh-community" v-model="setting.show_lang_zh" />
        </label>

        <label class="switch-row" for="opt-story-desc">
          <span class="switch-text">
            <span class="switch-label">{{ $t('comp-story-i18n-opt-story-desc') }}</span>
          </span>
          <PvToggleSwitch input-id="opt-story-desc" v-model="setting.show_story_desc" />
        </label>
      </div>
    </section>

    <PvDivider />

    <!-- 3. MACHINE TRANSLATION -->
    <section class="setting-group">
      <div class="group-header">
        <span class="group-title">{{ $t('comp-story-i18n-group-mt') }}</span>
      </div>

      <div v-if="show_ml" class="ml-status">
        <span v-if="!isBusy" class="ml-status-ok">
          <span class="pi pi-check-circle" />
          {{ $t('comp-story-i18n-TL_ip-0') }}
        </span>
        <span v-else class="ml-status-busy">
          <span class="pi pi-spin pi-spinner" />
          <span>{{ $t(`comp-story-i18n-TL_ip-${busyCode}`) }}</span>
          <span v-if="ML_pinia.progress.total > 0">
            ({{ ML_pinia.progress.completed }}/{{ ML_pinia.progress.total }},
            <b>{{ progressPercentage }}%</b>)
          </span>
        </span>
      </div>

      <div class="setting-rows">
        <div class="i18n-row">
          <span class="i18n-label">{{ $t('comp-story-i18n-select-1') }}</span>
          <PvSelect
            v-model="setting.auto_i18n_service"
            :options="selectAutoTranslateService"
            :optionLabel="(i) => i18n.t(i.label)"
            optionValue="value"
            class="i18n-select"
            :disabled="isBusy"
          />
        </div>
        <div class="i18n-row">
          <span class="i18n-label">{{ $t('comp-story-i18n-select-2') }}</span>
          <PvSelect
            v-model="setting.auto_i18n_lang"
            :options="autoTranslateLanguage"
            :optionLabel="(i) => i18n.t(i.label)"
            optionValue="value"
            class="i18n-select"
            :disabled="isBusy"
          />
        </div>
        <div class="mode-row">
          <span class="mode-label">{{ $t('comp-story-i18n-mt-display-label') }}</span>
          <PvSelectButton
            v-model="setting.auto_i18n_showauto"
            :options="[...mtDisplayOptions]"
            :option-label="(i) => i18n.t(i.label)"
            option-value="value"
            :allow-empty="false"
            class="mode-select-btn"
          />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.section-heading {
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 0.75rem;
}

.setting-group {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.group-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.25rem 0.75rem;
}

.group-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-strong);
}

.group-hint {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.ml-status {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem 0.75rem;
  border-radius: var(--radius-sm);
  background: var(--surface-muted);
  font-size: 0.875rem;
  font-weight: 500;
}

.ml-status-ok {
  color: var(--accent-green);
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
}

.ml-status-busy {
  color: var(--accent-red);
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  flex-wrap: wrap;
}

.setting-rows {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.i18n-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.i18n-label {
  width: 7.5rem;
  flex: none;
  font-size: 0.875rem;
  color: var(--text-muted);
}

.i18n-select {
  flex: 1;
  min-width: 0;
}

.lang-item-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 0.45rem 0.625rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
  background: var(--surface-muted);
}

.lang-item-primary {
  border-color: color-mix(in srgb, var(--p-primary-500) 45%, var(--border-color));
  background: color-mix(in srgb, var(--p-primary-500) 8%, var(--surface-card));
}

.lang-item-info {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-width: 0;
  flex: 1;
}

.lang-role-badge {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  min-width: 2.2rem;
  justify-content: center;
  padding: 0.1rem 0.4rem;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 600;
  background: var(--surface-card);
  border: 1px solid var(--border-color);
  color: var(--text-muted);
}

.lang-role-primary {
  background: color-mix(in srgb, var(--p-primary-500) 16%, var(--surface-card));
  border-color: color-mix(in srgb, var(--p-primary-500) 45%, var(--border-color));
  color: var(--p-primary-600);
}

:root.p-dark .lang-role-primary {
  color: var(--p-primary-300);
}

.lang-short-chip {
  flex: none;
  padding: 0.05rem 0.35rem;
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 600;
  background: var(--ml-chip-bg);
  border: 1px solid var(--ml-chip-border);
  color: var(--ml-chip-text);
}

.lang-full-name {
  font-size: 0.875rem;
  color: var(--text-strong);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.i18n-actions {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  flex: none;
}

.i18n-action-btn {
  white-space: nowrap;
}

.i18n-icon-btn {
  padding: 0.35rem 0.45rem;
}

.add-lang-row {
  margin-top: 0.125rem;
}

.add-lang-select {
  width: 100%;
}

.mode-rows {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.mode-row-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.mode-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.mode-label {
  font-size: 0.875rem;
  color: var(--text-muted);
  flex: 1;
  min-width: 0;
}

.mode-select-btn {
  flex: none;
}

.mode-select-btn :deep(.p-togglebutton) {
  gap: 0.35rem;
  font-size: 0.8125rem;
  padding: 0.4rem 0.75rem;
}

.mode-tip {
  margin: 0;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.switch-list {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background: var(--surface-muted);
  overflow: hidden;
}

.switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.65rem 0.85rem;
  cursor: pointer;
  transition: background 0.12s ease;
}

.switch-row:hover {
  background: var(--surface-hover);
}

.switch-row + .switch-row {
  border-top: 1px solid var(--border-color);
}

.switch-text {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  min-width: 0;
  flex: 1;
}

.switch-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-strong);
  line-height: 1.35;
}

.switch-hint {
  font-size: 0.75rem;
  color: var(--text-muted);
  line-height: 1.35;
}

@media (max-width: 640px) {
  .i18n-row,
  .mode-row {
    flex-direction: column;
    align-items: stretch;
    gap: 0.35rem;
  }

  .i18n-label {
    width: 100%;
    font-size: 0.8125rem;
  }

  .mode-select-btn {
    display: grid;
    grid-template-columns: 1fr 1fr;
    width: 100%;
  }

  .mode-select-btn :deep(.p-togglebutton) {
    justify-content: center;
  }
}
</style>

<script setup lang="ts">
import { useSetting } from '@/stores/setting'
import {
  autoTranslateLanguage,
  MOBILE_WIDTH,
  nexonDataLangSelect,
  selectAutoTranslateService
} from '@/tool/Constant'
import { computed, ref, watch } from 'vue'
import { useWindowSize } from '@vueuse/core'
import { useI18nTlControl } from '@/stores/i18nTlControl'
import { useI18n } from 'vue-i18n'
import type { MlProgressInfo } from '@/types/MachineTranslation'

import PvSelect from 'primevue/select'
import PvDivider from 'primevue/divider'
import PvButton from 'primevue/button'
import PvSelectButton from 'primevue/selectbutton'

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

function ML_update(idx: number) {
  ML_pinia.setStatusTranslate(`i18n_l${idx}`)
  AUTO_TRANSLATE_IN_PROGRESS.value = 1
}

function ML_clear(idx: number) {
  ML_pinia.setStatusClear(`i18n_l${idx}`)
}

const AUTO_TRANSLATE_PROGRESS = ref<MlProgressInfo>(ML_pinia.progress)
const AUTO_TRANSLATE_PROGRESS_PERCENTAGE = computed(() => {
  const progress = AUTO_TRANSLATE_PROGRESS.value
  if (!progress.total) return 0
  const percentage = (progress.completed / progress.total) * 100
  return parseFloat(percentage.toFixed(2))
})

const AUTO_TRANSLATE_IN_PROGRESS = ref(
  AUTO_TRANSLATE_PROGRESS.value.completed != AUTO_TRANSLATE_PROGRESS.value.total ? 1 : 0
)

watch(
  () => [ML_pinia.i18n_l1, ML_pinia.i18n_l2, ML_pinia.i18n_l3, ML_pinia.i18n_l4, ML_pinia.i18n_l5],
  (newValue) => {
    if (newValue.some((v) => v.startsWith('t'))) {
      AUTO_TRANSLATE_IN_PROGRESS.value = 1
    } else if (newValue.some((v) => v.startsWith('c'))) {
      AUTO_TRANSLATE_IN_PROGRESS.value = 2
    } else {
      AUTO_TRANSLATE_IN_PROGRESS.value = 0
    }
  }
)

watch(
  ML_pinia.progress,
  (newValue) => {
    AUTO_TRANSLATE_PROGRESS.value = newValue
  },
  { immediate: true }
)

const langKeys = ['i18n_lang1', 'i18n_lang2', 'i18n_lang3', 'i18n_lang4', 'i18n_lang5'] as const
</script>

<template>
  <div class="i18n-setting">
    <h2 v-if="show_title" class="section-heading">{{ $t('comp-story-i18n-h3') }}</h2>

    <!-- MACHINE TRANSLATION STATUS -->
    <div v-if="show_ml" class="ml-status">
      <span v-if="!AUTO_TRANSLATE_IN_PROGRESS" class="ml-status-ok">
        <span class="pi pi-check-circle" />
        {{ $t('comp-story-i18n-TL_ip-0') }}
      </span>
      <span v-else class="ml-status-busy">
        <span class="pi pi-spin pi-spinner" />
        <span>{{ $t(`comp-story-i18n-TL_ip-${AUTO_TRANSLATE_IN_PROGRESS}`) }}</span>
        <span>
          ({{ AUTO_TRANSLATE_PROGRESS.completed }}/{{ AUTO_TRANSLATE_PROGRESS.total }},
          <b>{{ AUTO_TRANSLATE_PROGRESS_PERCENTAGE }}%</b>)
        </span>
      </span>
    </div>

    <!-- MACHINE TRANSLATION CONFIG -->
    <div class="setting-rows">
      <div class="i18n-row">
        <span class="i18n-label">{{ $t('comp-story-i18n-select-1') }}</span>
        <PvSelect
          v-model="setting.auto_i18n_service"
          :options="selectAutoTranslateService"
          :optionLabel="(i) => i18n.t(i.label)"
          optionValue="value"
          class="i18n-select"
          :disabled="Boolean(AUTO_TRANSLATE_IN_PROGRESS)"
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
          :disabled="Boolean(AUTO_TRANSLATE_IN_PROGRESS)"
        />
      </div>
    </div>

    <PvDivider />

    <!-- MACHINE TRANSLATION LANGS (1-5) -->
    <div class="setting-rows">
      <div v-for="(langKey, idx) in langKeys" :key="langKey" class="i18n-row">
        <span class="i18n-label">{{ $t(`comp-story-i18n-select-${idx + 3}`) }}</span>
        <PvSelect
          v-model="setting[langKey]"
          :options="nexonDataLangSelect"
          :optionLabel="(i) => i18n.t(i.label)"
          optionValue="value"
          :disabled="Boolean(AUTO_TRANSLATE_IN_PROGRESS)"
          class="i18n-select"
        />
        <div v-if="show_ml" class="i18n-actions">
          <PvButton
            severity="success"
            outlined
            size="small"
            class="i18n-action-btn"
            :disabled="Boolean(AUTO_TRANSLATE_IN_PROGRESS)"
            :aria-label="i18n.t(`comp-story-i18n-btn-auto-${idx + 1}`)"
            v-tooltip.top="i18n.t(`comp-story-i18n-btn-auto-${idx + 1}`)"
            @click="ML_update(idx + 1)"
          >
            <span class="pi pi-language" />
            <span v-if="!isMobileWidth">{{ $t('comp-story-i18n-btn-auto-7') }}</span>
          </PvButton>
          <PvButton
            severity="danger"
            outlined
            size="small"
            class="i18n-action-btn"
            :disabled="Boolean(AUTO_TRANSLATE_IN_PROGRESS)"
            :aria-label="i18n.t('comp-story-i18n-btn-auto-6-tooltip')"
            v-tooltip.top="i18n.t('comp-story-i18n-btn-auto-6-tooltip')"
            @click="ML_clear(idx + 1)"
          >
            <span class="pi pi-trash" />
            <span v-if="!isMobileWidth">{{ $t('comp-story-i18n-btn-auto-6') }}</span>
          </PvButton>
        </div>
      </div>
    </div>

    <PvDivider />

    <!-- SCENARIO/MOMOTALK DISPLAY TOGGLES -->
    <div class="toggle-stack">
      <PvSelectButton
        class="toggle-full"
        :option-label="(i) => i18n.t(i.label)"
        option-value="value"
        :allow-empty="false"
        :options="[
          { label: 'comp-story-i18n-btn-showboth', value: false },
          { label: 'comp-story-i18n-btn-showauto', value: true }
        ]"
        v-model="setting.auto_i18n_showauto"
      />
      <PvSelectButton
        class="toggle-full"
        :option-label="(i) => i18n.t(i.label)"
        option-value="value"
        :allow-empty="false"
        :options="[
          { label: 'comp-story-i18n-btn-autoviewmode', value: false },
          { label: 'comp-story-i18n-btn-forcemobile', value: true }
        ]"
        v-model="setting.ui_force_mobile"
      />
      <PvSelectButton
        class="toggle-full"
        :option-label="(i) => i18n.t(i.label)"
        option-value="value"
        :allow-empty="false"
        :options="[
          { label: 'comp-story-i18n-btn-hidecharicon', value: false },
          { label: 'comp-story-i18n-btn-showcharicon', value: true }
        ]"
        v-model="setting.ui_show_char_icon"
      />
      <PvSelectButton
        class="toggle-full"
        v-model="setting.show_lang_zh"
        :allow-empty="false"
        :option-label="(i) => i18n.t(i.label)"
        option-value="value"
        :options="[
          { label: 'comp-story-i18n-btn-showzh', value: true },
          { label: 'comp-story-i18n-btn-hidezh', value: false }
        ]"
      />
      <PvSelectButton
        class="toggle-full"
        v-model="setting.show_story_desc"
        :options="[
          { label: 'comp-story-i18n-btn-hidestorydesc', value: false },
          { label: 'comp-story-i18n-btn-showstorydesc', value: true }
        ]"
        :option-label="(i) => i18n.t(i.label)"
        option-value="value"
        :allow-empty="false"
      />
    </div>

    <PvDivider />

    <div class="toggle-stack">
      <PvSelectButton
        class="toggle-full"
        v-model="setting.scenario_display_mode"
        :option-label="(i) => i18n.t(i.label)"
        option-value="value"
        :options="[
          { label: 'comp-setting-scenario-mode-0', value: 0 },
          { label: 'comp-setting-scenario-mode-1', value: 1 }
        ]"
        :allow-empty="false"
      />
      <p class="mode-tip">{{ $t('comp-setting-scenario-mode-tip') }}</p>
    </div>
  </div>
</template>

<style scoped>
.section-heading {
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 0.75rem;
}

.ml-status {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem 0.75rem;
  margin-bottom: 0.875rem;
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
  gap: 0.625rem;
}
.i18n-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.i18n-label {
  width: 6.25rem;
  flex: none;
  font-size: 0.875rem;
  color: var(--text-muted);
}
.i18n-select {
  flex: 1;
  min-width: 0;
}
.i18n-actions {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  flex: none;
}
.i18n-action-btn {
  white-space: nowrap;
}

.toggle-stack {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.toggle-full {
  display: grid;
  grid-template-columns: 1fr 1fr;
  width: 100%;
}
.toggle-full :deep(.p-togglebutton) {
  justify-content: center;
  text-align: center;
  height: 100%;
}

.mode-tip {
  margin: 0.25rem 0 0;
  font-size: 0.8125rem;
  color: var(--text-muted);
}

@media (max-width: 640px) {
  .i18n-row {
    flex-wrap: wrap;
  }
  .i18n-label {
    width: 100%;
    font-size: 0.8125rem;
  }
  .toggle-full {
    grid-template-columns: 1fr;
  }
}
</style>

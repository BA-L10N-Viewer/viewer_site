<script setup lang="ts">
import { paginationScenarioControl, siteUiLangSelect } from '@/tool/Constant'
import { useSetting } from '@/stores/setting'

import PvInputText from 'primevue/inputtext'
import PvSelect from 'primevue/select'
import PvSelectButton from 'primevue/selectbutton'
import { useI18n } from 'vue-i18n'
import StoryI18nSetting from '@/components/setting/StoryI18nSetting.vue'

const setting = useSetting()
const { t } = useI18n()
const themeOptions = [
  { value: 'light', icon: 'pi-sun', label: 'ui-theme-light' },
  { value: 'dark', icon: 'pi-moon', label: 'ui-theme-dark' },
  { value: 'system', icon: 'pi-desktop', label: 'ui-theme-system' }
]
</script>

<template>
  <div class="setting">
    <section class="setting-section">
      <h2>{{ $t('view-setting-h2-1') }}</h2>

      <div class="field">
        <label for="username">{{ $t('view-setting-p-1') }}</label>
        <PvInputText id="username" type="text" v-model="setting.username" />
      </div>

      <div class="field">
        <label>{{ t('ui-theme-label') }}</label>
        <PvSelectButton
          v-model="setting.ui_theme"
          :options="themeOptions"
          optionValue="value"
          :allowEmpty="false"
          :aria-label="t('ui-theme-label')"
        >
          <template #option="{ option }">
            <span :class="['pi', option.icon]" />
            <span>{{ t(option.label) }}</span>
          </template>
        </PvSelectButton>
      </div>

      <div class="field">
        <label>{{ $t('view-setting-p-2') }}</label>
        <PvSelect
          v-model="setting.ui_lang"
          :options="siteUiLangSelect"
          optionLabel="label"
          optionValue="value"
          checkmark
          :highlightOnSelect="false"
        />
      </div>

      <div class="field">
        <label>{{ $t('view-setting-p-3') }}</label>
        <PvSelect
          v-model="setting.scenario_pagination_perPage"
          :options="paginationScenarioControl.perPage"
        />
      </div>
    </section>

    <section class="setting-section">
      <h2>{{ $t('view-setting-h2-2') }}</h2>
      <StoryI18nSetting :show_ml="false" />
    </section>
  </div>
</template>

<style scoped>
.setting-section + .setting-section {
  margin-top: 1.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--border-color);
}
.setting-section h2 {
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 1rem;
}
.field {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.375rem;
  margin-bottom: 1rem;
}
.field label {
  font-size: 0.875rem;
  color: var(--text-muted);
}
.field :deep(.p-select-button .p-togglebutton) {
  gap: 0.375rem;
}
</style>
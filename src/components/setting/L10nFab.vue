<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import PvButton from 'primevue/button'
import PvDialog from 'primevue/dialog'
import StoryI18nSetting from '@/components/setting/StoryI18nSetting.vue'

const i18n = useI18n()
const visible = ref(false)
</script>

<template>
  <Teleport to="body">
    <div class="l10n-fab-wrap">
      <PvButton
        severity="secondary"
        rounded
        class="l10n-fab-btn"
        :aria-label="i18n.t('comp-story-i18n-h3')"
        v-tooltip.left="i18n.t('comp-story-i18n-h3')"
        @click="visible = true"
      >
        <span class="pi pi-globe l10n-fab-icon" />
        <span>L10N</span>
      </PvButton>
    </div>

    <PvDialog
      v-model:visible="visible"
      modal
      :header="i18n.t('comp-story-i18n-h3')"
      :closable="true"
      :draggable="false"
      :dismissableMask="true"
      :style="{ width: '92%', maxWidth: '52rem' }"
    >
      <StoryI18nSetting :show_title="false" />
    </PvDialog>
  </Teleport>
</template>

<style scoped>
.l10n-fab-wrap {
  position: fixed;
  right: 1.25rem;
  bottom: 1.25rem;
  z-index: 900;
}
.l10n-fab-btn {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.18);
  border: 1px solid var(--border-color);
  background: var(--surface-card);
  color: var(--text-strong);
}
.l10n-fab-btn:hover {
  border-color: var(--p-primary-500);
}
.l10n-fab-icon {
  color: var(--p-primary-500);
}
</style>

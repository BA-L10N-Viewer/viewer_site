<script setup lang="ts">
import { onMounted, ref } from 'vue'
import ScenarioUi from '@/components/ScenarioUi.vue'
import L10nFab from '@/components/setting/L10nFab.vue'
import { useI18nTlControl } from '@/stores/i18nTlControl'

defineProps({
  storyId: Number
})

const isLoading = ref(true)

onMounted(async () => {
  isLoading.value = false
})

// --------------------- ML SERVICE ---------------------
const ML_pinia = useI18nTlControl()
ML_pinia.initAll()
// ------------------------------------------------------
</script>

<template>
  <div v-show="isLoading" class="loading-inline">
    <span class="pi pi-spin pi-spinner" /> Loading...
  </div>
  <div v-if="!isLoading">
    <L10nFab />
    <h1 class="view-h1">{{ $t('view-scenario-h1') }}</h1>
    <ScenarioUi />
  </div>
</template>

<style scoped></style>

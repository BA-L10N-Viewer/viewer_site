<script setup lang="ts">
import { useRoute } from 'vue-router'
import CharVoiceUi from '@/components/voice/CharVoiceUi.vue'
import L10nFab from '@/components/setting/L10nFab.vue'

const route = useRoute()
</script>

<template>
  <L10nFab />

  <h1 class="view-h1">{{ $t('char-voice-ui-h1') }}</h1>
  <CharVoiceUi :char-id="String(route.params.charId)" />
</template>

<style scoped></style>

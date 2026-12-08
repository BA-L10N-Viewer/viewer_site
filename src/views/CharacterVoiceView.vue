<script setup lang="ts">
import { useRoute } from 'vue-router'
import CharVoiceUi from '@/components/voice/CharVoiceUi.vue'

const route = useRoute()
</script>

<template>
  <h1 class="view-h1">{{ $t('char-voice-ui-h1') }}</h1>
  <CharVoiceUi :key="String(route.params.charId)" :char-id="String(route.params.charId)" />
</template>

<style scoped></style>

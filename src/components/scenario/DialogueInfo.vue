<script setup lang="ts">
import PvTag from 'primevue/tag'

defineProps({
  dialogueSelectionGroup: {
    type: Number,
    required: true
  },
  dialogueSelectionToGroup: {
    type: Number,
    required: true
  },
  dialogueAbsolutePos: {
    type: Number,
    default: 0
  }
})
</script>

<template>
  <div
    v-if="dialogueSelectionGroup !== 0 || dialogueSelectionToGroup !== -1"
    class="dialogue-info-bar"
  >
    <PvTag v-if="dialogueSelectionGroup !== 0" severity="secondary">
      <span lang="en" class="pv-tag">SeleGroup: {{ dialogueSelectionGroup }}</span>
    </PvTag>
    <PvTag v-if="dialogueSelectionToGroup !== -1" severity="secondary">
      <span lang="en" class="pv-tag">SeleToGroup: {{ dialogueSelectionToGroup }}</span>
    </PvTag>
  </div>
</template>

<style scoped>
.dialogue-info-bar {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin-top: 0.45rem;
}

.pv-tag {
  font-weight: 500;
  font-size: 0.75rem;
}
</style>

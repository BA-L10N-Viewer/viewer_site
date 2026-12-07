<script setup>
import { useI18n } from 'vue-i18n'

import PvTag from 'primevue/tag'
import PvButton from 'primevue/button'

const props = defineProps({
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

const router = useRouter()
const i18n = useI18n()

function gotoBlueArchiveIo() {
  const storyId = router.currentRoute.value.params.storyId
  if (storyId) {
    const storyIdNormalized = String(storyId)

    // 主线故事
    if (
      storyIdNormalized.length === 5 ||
      // 终篇
      (storyIdNormalized.length === 6 && storyIdNormalized.startsWith('10'))
    ) {
      window.open(
        `https://blue-archive.io/mainStory/${storyIdNormalized}?type=main&changeIndex=${props.dialogueAbsolutePos}`,
        '_blank'
      )
    } else if (
      (storyIdNormalized.length === 6 || storyIdNormalized.length === 7) &&
      (storyIdNormalized.startsWith('10') ||
        storyIdNormalized.startsWith('13') ||
        storyIdNormalized.startsWith('16') ||
        storyIdNormalized.startsWith('20') ||
        storyIdNormalized.startsWith('23') ||
        storyIdNormalized.startsWith('26'))
    ) {
      window.open(
        `https://blue-archive.io/archive/${storyIdNormalized.slice(0, 5)}/story/${storyIdNormalized.slice(5)}?changeIndex=${props.dialogueAbsolutePos}`
      )
    } else {
      alert(i18n.t('comp-scenario-dialogue-info-btn-baio-not-supported'))
    }
  }
}
</script>

<template>
  <div class="dialogue-info-bar">
    <PvTag severity="secondary" v-if="dialogueSelectionGroup !== 0">
      <span lang="en" class="pv-tag">SeleGroup: {{ dialogueSelectionGroup }}</span>
    </PvTag>
    <PvTag severity="secondary" v-if="dialogueSelectionToGroup !== -1">
      <span lang="en" class="pv-tag">SeleToGroup: {{ dialogueSelectionToGroup }}</span>
    </PvTag>

    <PvButton
      @click="gotoBlueArchiveIo"
      severity="secondary"
      outlined
      rounded
      size="small"
      class="baio-btn"
      :aria-label="i18n.t('comp-scenario-dialogue-info-btn-baio-popup')"
      v-tooltip.top="i18n.t('comp-scenario-dialogue-info-btn-baio-popup')"
    >
      <img src="/assets/images/icon/blue_archive_io.webp" alt="blue-archive.io" class="baio-icon" />
    </PvButton>
  </div>
</template>

<style scoped>
.dialogue-info-bar {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin-top: 0.5rem;
}

.baio-btn {
  padding: 0.25rem 0.45rem;
}

.baio-icon {
  height: 1em;
  width: auto;
  display: block;
}

.pv-tag {
  font-weight: 500;
  font-size: 0.75rem;
}
</style>

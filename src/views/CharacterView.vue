<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import CharacterProfileUi from '@/components/profile/CharacterProfileUi.vue'
import { AppPageCategoryToI18nCode, changeAppPageTitle } from '@/tool/AppTitleChanger'
import { useSetting } from '@/stores/setting'
import { DirectoryDataCommonFileIndexStu } from '@/tool/PreFetchedData'
import { allLangcodeOfSchaleDbBySiteUiLang } from '@/tool/Constant'
import type { SchaleDbL10nData } from '@/types/OutsourcedData'

const setting = useSetting()
const i18n = useI18n()
const route = useRoute()

const charId = computed(() => String(route.params.charId))
const stopTitleWatch = ref<() => void>(() => {})

onMounted(() => {
  stopTitleWatch.value = watch(
    () => [setting.ui_lang, charId.value] as const,
    ([uiLang, id]) => {
      const charData = DirectoryDataCommonFileIndexStu.value
      if (charData[id]) {
        changeAppPageTitle(
          i18n.t(AppPageCategoryToI18nCode['profile']),
          charData[id].Name as SchaleDbL10nData,
          allLangcodeOfSchaleDbBySiteUiLang[uiLang]
        )
      }
    },
    { immediate: true }
  )
})

onBeforeUnmount(() => {
  stopTitleWatch.value()
})
</script>

<template>
  <h1 class="view-h1">{{ $t('view-char-profile-h1') }}</h1>
  <CharacterProfileUi :char-id="charId" />
</template>

<style scoped></style>

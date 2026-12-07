<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import CharacterProfileUi from '@/components/profile/CharacterProfileUi.vue'
import L10nFab from '@/components/setting/L10nFab.vue'
import { AppPageCategoryToI18nCode, changeAppPageTitle } from '@/tool/AppTitleChanger'
import { useSetting } from '@/stores/setting'
import { DirectoryDataCommonFileIndexStu } from '@/tool/PreFetchedData'
import { allLangcodeOfSchaleDbBySiteUiLang } from '@/tool/Constant'
import type { SchaleDbL10nData } from '@/types/OutsourcedData'
import { useI18n } from 'vue-i18n'

const setting = useSetting()
const i18n = useI18n()
const route = useRoute()
const charId = String(route.params.charId)

const charData = DirectoryDataCommonFileIndexStu.value

onMounted(() => {
  watch(
    () => setting.ui_lang,
    (newValue) => {
      if (charData[charId]) {
        changeAppPageTitle(
          i18n.t(AppPageCategoryToI18nCode['profile']),
          charData[charId].Name as SchaleDbL10nData,
          allLangcodeOfSchaleDbBySiteUiLang[newValue]
        )
      }
    },
    { immediate: true }
  )
})
</script>

<template>
  <L10nFab />

  <div class="profile-content">
    <h1 class="view-h1">{{ $t('view-char-profile-h1') }}</h1>
    <CharacterProfileUi :char-id="charId" />
  </div>
</template>

<style scoped>
.profile-content {
  max-width: 56rem;
  margin: 0 auto;
}
</style>

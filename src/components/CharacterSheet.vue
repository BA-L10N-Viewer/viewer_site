<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { getStaticCdnBasepath } from '@/tool/HttpRequest'
import { useRoute } from 'vue-router'
import type { SchaleDbI18nDictData, StudentInfoDataSimple } from '@/types/OutsourcedData'
import { useWindowSize } from '@vueuse/core'
import { allLangcodeOfSchaleDbBySiteUiLang, CHAR_NPC_IMG_URL, MOBILE_WIDTH } from '@/tool/Constant'

import PvButton from 'primevue/button'
import NexonI18nDataOutput from '@/components/genetic/NexonI18nDataOutput.vue'
import { useSetting } from '@/stores/setting'
import {
  DirectoryDataCommonFileIndexMomoL2d,
  DirectoryDataCommonFileIndexNpc,
  DirectoryDataCommonFileIndexStu,
  DirectoryDataCommonSchaleFileLocalization
} from '@/tool/PreFetchedData'

const props = defineProps({
  charId: {
    type: [Number, String],
    required: true
  },
  isMmt: {
    type: Boolean,
    required: true
  }
})

const setting = useSetting()
const isLoading = ref(true)

let sdbStuInfoData: StudentInfoDataSimple = {} as unknown as StudentInfoDataSimple
let sdbLocalizationData: SchaleDbI18nDictData = {} as unknown as SchaleDbI18nDictData

const isMobile = computed(() => useWindowSize().width.value <= MOBILE_WIDTH)
const isNpc = computed(() => String(props.charId) in CHAR_NPC_IMG_URL)

const charImgUrl = computed(() =>
  isNpc.value
    ? CHAR_NPC_IMG_URL[String(props.charId)]
    : `${getStaticCdnBasepath('schaledb')}/images/student/collection/${String(props.charId)}.webp`
)
let indexL2dData: Record<string, number> = {} as unknown as Record<string, number>

const cssCharColor = computed(() => {
  const charId = String(props.charId)
  if (charId.startsWith('900') || charId.length !== 5) return 'var(--text-strong)'
  else if (charId.startsWith('1')) return 'var(--color-ba-stu-striker)'
  else return 'var(--color-ba-stu-special)'
})

onMounted(async () => {
  sdbStuInfoData = Object.assign(
    {},
    DirectoryDataCommonFileIndexStu.value,
    DirectoryDataCommonFileIndexNpc.value
  )
  indexL2dData = DirectoryDataCommonFileIndexMomoL2d.value
  sdbLocalizationData = DirectoryDataCommonSchaleFileLocalization.value

  isLoading.value = false
})
</script>

<template>
  <div v-if="isLoading" class="loading-inline">
    <span class="pi pi-spin pi-spinner" /> Loading...
  </div>
  <div v-else>
    <table class="datasheet" v-if="!isMobile">
      <tr>
        <td class="datasheet-title">{{ $t('comp-char-datasheet-item-1') }}</td>
        <td class="datasheet-title">{{ $t('comp-char-datasheet-item-2') }}</td>
        <td>
          <div v-if="!isNpc" class="l2d-cell">
            <span>{{ indexL2dData[String(charId)] }}</span>
            <PvButton
              v-if="indexL2dData[String(charId)]"
              as="RouterLink"
              :to="`/scenario/${indexL2dData[String(charId)]}`"
              severity="primary"
              outlined
              size="small"
              class="btn-l2d"
            >
              <span>{{ $t('comp-char-datasheet-enter-l2d') }}</span>
              <span class="pi pi-arrow-right" />
            </PvButton>
          </div>
        </td>
      </tr>
      <tr>
        <td class="avatar-cell" rowspan="3">
          <img :src="charImgUrl" class="sheet-avatar" alt="" />
          <div class="sheet-id" :style="{ color: cssCharColor }">{{ charId }}</div>
        </td>
        <td class="datasheet-title">
          <span>{{ $t('comp-char-datasheet-item-3') }}</span>
        </td>
        <td>
          <template v-if="!isNpc">
            <NexonI18nDataOutput
              :data="sdbStuInfoData[String(charId)]['FamilyName']"
              :data-lang="allLangcodeOfSchaleDbBySiteUiLang[setting.ui_lang]"
            />
            <br />
          </template>
          <NexonI18nDataOutput
            :data="sdbStuInfoData[String(charId)]['Name']"
            :data-lang="allLangcodeOfSchaleDbBySiteUiLang[setting.ui_lang]"
          />
        </td>
      </tr>
      <tr>
        <td class="datasheet-title">
          <span>{{ $t('comp-char-datasheet-item-4') }}</span>
        </td>
        <td>
          <template v-if="!isNpc">
            <NexonI18nDataOutput
              :data="sdbLocalizationData['School'][sdbStuInfoData[String(charId)]['School']]"
              :data-lang="allLangcodeOfSchaleDbBySiteUiLang[setting.ui_lang]"
            />
          </template>
        </td>
      </tr>
      <tr>
        <td class="datasheet-title">
          <span>{{ $t('comp-char-datasheet-item-5') }}</span>
        </td>
        <td>
          <template v-if="!isNpc">
            <NexonI18nDataOutput
              :data="sdbLocalizationData['Club'][sdbStuInfoData[String(charId)]['Club']]"
              :data-lang="allLangcodeOfSchaleDbBySiteUiLang[setting.ui_lang]"
            />
          </template>
        </td>
      </tr>
    </table>
    <table class="datasheet" v-else>
      <tr>
        <td class="datasheet-title">{{ $t('comp-char-datasheet-item-1') }}</td>
      </tr>
      <tr>
        <td class="avatar-cell">
          <img :src="charImgUrl" class="sheet-avatar" alt="" />
          <div class="sheet-id" :style="{ color: cssCharColor }">{{ charId }}</div>
        </td>
      </tr>
      <template v-if="!isNpc">
        <tr>
          <td class="datasheet-title">{{ $t('comp-char-datasheet-item-2') }}</td>
        </tr>
        <tr>
          <td>
            <div class="l2d-cell l2d-cell-center">
              <span>{{ indexL2dData[String(charId)] }}</span>
              <PvButton
                v-if="indexL2dData[String(charId)]"
                as="RouterLink"
                :to="`/scenario/${indexL2dData[String(charId)]}`"
                severity="primary"
                outlined
                size="small"
                class="btn-l2d"
              >
                <span>{{ $t('comp-char-datasheet-enter-l2d') }}</span>
                <span class="pi pi-arrow-right" />
              </PvButton>
            </div>
          </td>
        </tr>
      </template>
      <tr>
        <td class="datasheet-title">
          <span>{{ $t('comp-char-datasheet-item-3') }}</span>
        </td>
      </tr>
      <tr>
        <td>
          <template v-if="!isNpc">
            <NexonI18nDataOutput
              :data="sdbStuInfoData[String(charId)]['FamilyName']"
              :data-lang="allLangcodeOfSchaleDbBySiteUiLang[setting.ui_lang]"
            />
            <br />
          </template>
          <NexonI18nDataOutput
            :data="sdbStuInfoData[String(charId)]['Name']"
            :data-lang="allLangcodeOfSchaleDbBySiteUiLang[setting.ui_lang]"
          />
        </td>
      </tr>
      <template v-if="!isNpc">
        <tr>
          <td class="datasheet-title">
            <span>{{ $t('comp-char-datasheet-item-4') }}</span>
          </td>
        </tr>
        <tr>
          <td>
            <NexonI18nDataOutput
              :data="sdbLocalizationData['School'][sdbStuInfoData[String(charId)]['School']]"
              :data-lang="allLangcodeOfSchaleDbBySiteUiLang[setting.ui_lang]"
            />
          </td>
        </tr>
        <tr>
          <td class="datasheet-title">
            <span>{{ $t('comp-char-datasheet-item-5') }}</span>
          </td>
        </tr>
        <tr>
          <td>
            <NexonI18nDataOutput
              :data="sdbLocalizationData['Club'][sdbStuInfoData[String(charId)]['Club']]"
              :data-lang="allLangcodeOfSchaleDbBySiteUiLang[setting.ui_lang]"
            />
          </td>
        </tr>
      </template>
    </table>
  </div>
</template>

<style scoped>
.avatar-cell {
  text-align: center;
  width: 9rem;
}
.sheet-avatar {
  width: 7.5rem;
  border-radius: var(--radius-md);
  margin-bottom: 0.375rem;
  border: 1px solid var(--border-color);
  background: var(--surface-muted);
}
.sheet-id {
  font-weight: 700;
  font-size: 0.9375rem;
  font-variant-numeric: tabular-nums;
}
.l2d-cell {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem 0.75rem;
}
.l2d-cell-center {
  justify-content: center;
}
.btn-l2d {
  text-decoration: none;
}
</style>

<script setup lang="ts">
import { useSetting } from '@/stores/setting'
import { useI18n } from 'vue-i18n'
import type { SchaleDbL10nData, SchaleDbStuInfoFull } from '@/types/OutsourcedData'
import { SchaleDbL10nDataLang } from '@/types/OutsourcedData'
import { DirectoryDataCommonSchaleFileLocalization } from '@/tool/PreFetchedData'
import { getStaticCdnBasepath, httpGetJsonAsync } from '@/tool/HttpRequest'
import type { MlForCharProfile } from '@/types/MachineTranslation'
import { onMounted, ref, watch } from 'vue'
import { useI18nTlControl } from '@/stores/i18nTlControl'
import { AsyncTaskPool } from '@/tool/AsyncTaskPool'
import { getTranslation } from '@/tool/translate/MtDispatcher'
import { mtI18nLangStats } from '@/tool/ConstantComputed'
import { mtPiniaWatchCallback } from '@/tool/translate/MtUtils'
import CharProfileTable from '@/components/profile/CharProfileTable.vue'
import { clearCharProfileMt, initCharProfileMt, updateCharProfileMt } from '@/script/CharProfileMt'

const props = defineProps({
  charId: {
    type: [Number, String],
    required: true
  }
})

const setting = useSetting()

let charData: SchaleDbStuInfoFull = {} as unknown as SchaleDbStuInfoFull
const sdbL10nData = DirectoryDataCommonSchaleFileLocalization.value

async function loadAll() {
  await httpGetJsonAsync(charData, `/data/common/schale_stu/${props.charId}.json`)
}

// ----------------------------- MACHINE TRANSLATION
const charDataMt = ref<MlForCharProfile>({
  FamilyName: {} as unknown as SchaleDbL10nData,
  Name: {} as unknown as SchaleDbL10nData,
  WeaponName: {} as unknown as SchaleDbL10nData,
  WeaponDesc: {} as unknown as SchaleDbL10nData,
  School: {} as unknown as SchaleDbL10nData,
  Club: {} as unknown as SchaleDbL10nData,
  Profile: {} as unknown as SchaleDbL10nData,
  CharacterSSRNew: {} as unknown as SchaleDbL10nData,
  Hobby: {} as unknown as SchaleDbL10nData,
  StatusMessage: {} as unknown as SchaleDbL10nData
})
const mtControl = {
  inProgress: ref(false),
  piniaMt: useI18nTlControl()
}

function clearMtTranslation(baselang: SchaleDbL10nDataLang | 'null') {
  clearCharProfileMt(baselang, charDataMt)
}

async function updateMtTranslation(baselang: SchaleDbL10nDataLang | 'null') {
  await updateCharProfileMt(
    baselang,
    mtControl,
    setting.auto_i18n_lang,
    setting.auto_i18n_service,
    charData,
    charDataMt
  )
}

function initMtData() {
  initCharProfileMt(charDataMt)
}

watch(mtI18nLangStats, async (newValue) => {
  await mtPiniaWatchCallback(
    newValue,
    updateMtTranslation,
    clearMtTranslation,
    mtControl.piniaMt.setStatusToComplete
  )
})

// --------------------------------------------------

const isLoading = ref(true)
onMounted(async () => {
  await loadAll()
  initMtData()

  isLoading.value = false
})

function getDataByKey(key: keyof MlForCharProfile) {
  if (key === 'School' || key === 'Club') return sdbL10nData[key][charData[key]]
  else return charData[key]
}
</script>

<template>
  <div v-if="isLoading" class="loading-inline">
    <span class="pi pi-spin pi-spinner" /> Loading...
  </div>
  <div v-else class="profile-ui">
    <section class="profile-hero surface">
      <div class="profile-hero-visual">
        <img
          class="profile-portrait"
          :src="`${getStaticCdnBasepath('schaledb')}/images/student/portrait/${charId}.webp`"
          alt=""
        />
      </div>
      <div class="profile-hero-info">
        <img
          class="profile-icon"
          :src="`${getStaticCdnBasepath('schaledb')}/images/student/collection/${charId}.webp`"
          alt=""
        />
        <div class="profile-id-row">
          <span class="profile-id-label">ID</span>
          <strong class="profile-id-value">{{ charId }}</strong>
        </div>
        <div class="profile-quick-links">
          <RouterLink :to="`/character/voice/${charId}`" class="profile-link-pill">
            <span class="pi pi-volume-up" />
            <span>{{ $t('comp-char-profile-h2-0') }}</span>
          </RouterLink>
          <RouterLink :to="`/momotalk/${charId}`" class="profile-link-pill">
            <span class="pi pi-comments" />
            <span>{{ $t('char-search-tip2') }}</span>
          </RouterLink>
        </div>
      </div>
    </section>

    <section class="profile-section">
      <h2>{{ $t('comp-char-profile-h2-2') }}</h2>
      <h3>{{ $t('comp-char-profile-h3-2-1') }}</h3>
      <CharProfileTable :data-mt="charDataMt.FamilyName" :data="getDataByKey('FamilyName')" />
      <h3>{{ $t('comp-char-profile-h3-2-2') }}</h3>
      <CharProfileTable :data-mt="charDataMt.Name" :data="getDataByKey('Name')" />
    </section>

    <section class="profile-section">
      <h2>{{ $t('comp-char-profile-h2-3') }}</h2>
      <h3>{{ $t('comp-char-profile-h3-3-1') }}</h3>
      <CharProfileTable :data-mt="charDataMt.School" :data="getDataByKey('School')" />
      <h3>{{ $t('comp-char-profile-h3-3-2') }}</h3>
      <CharProfileTable :data-mt="charDataMt.Club" :data="getDataByKey('Club')" />
    </section>

    <section class="profile-section">
      <h2>{{ $t('comp-char-profile-h2-5') }}</h2>
      <h3>{{ $t('comp-char-profile-h3-5-1') }}</h3>
      <CharProfileTable :data-mt="charDataMt.Profile" :data="getDataByKey('Profile')" />
      <h3>{{ $t('comp-char-profile-h3-5-2') }}</h3>
      <CharProfileTable
        :data-mt="charDataMt.CharacterSSRNew"
        :data="getDataByKey('CharacterSSRNew')"
      />
      <h3>{{ $t('comp-char-profile-h3-5-3') }}</h3>
      <CharProfileTable :data-mt="charDataMt.StatusMessage" :data="getDataByKey('StatusMessage')" />
      <h3>{{ $t('comp-char-profile-h3-5-4') }}</h3>
      <CharProfileTable :data-mt="charDataMt.Hobby" :data="getDataByKey('Hobby')" />
    </section>

    <section class="profile-section">
      <h2>{{ $t('comp-char-profile-h2-4') }}</h2>
      <h3>{{ $t('comp-char-profile-h3-4-1') }}</h3>
      <CharProfileTable :data-mt="charDataMt.WeaponName" :data="getDataByKey('WeaponName')" />
      <h3>{{ $t('comp-char-profile-h3-4-2') }}</h3>
      <CharProfileTable :data-mt="charDataMt.WeaponDesc" :data="getDataByKey('WeaponDesc')" />
    </section>
  </div>
</template>

<style scoped>
.profile-ui {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.profile-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
  gap: 1.5rem;
  padding: 1.25rem;
  align-items: center;
}

.profile-hero-visual {
  display: flex;
  justify-content: center;
  background: var(--surface-muted);
  border-radius: var(--radius-md);
  padding: 0.75rem;
}

.profile-portrait {
  max-height: 22rem;
  max-width: 100%;
  object-fit: contain;
}

.profile-hero-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1rem;
}

.profile-icon {
  width: 6.5rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
  background: var(--surface-muted);
}

.profile-id-row {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 0.625rem;
  border-radius: var(--radius-sm);
  background: var(--surface-muted);
  border: 1px solid var(--border-color);
  font-size: 0.875rem;
}

.profile-id-label {
  color: var(--text-muted);
}

.profile-quick-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.profile-link-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.375rem 0.75rem;
  font-size: 0.875rem;
  border: 1px solid var(--border-color);
  border-radius: 999px;
  background: var(--surface-muted);
  color: var(--text-strong);
  transition: border-color 0.15s ease;
}

.profile-link-pill:hover {
  text-decoration: none;
  border-color: var(--p-primary-500);
  color: var(--link-color);
}

.profile-section h2 {
  font-size: 1.25rem;
  margin: 0 0 0.75rem;
  padding-bottom: 0.375rem;
  border-bottom: 1px solid var(--border-color);
}

.profile-section h3 {
  font-size: 0.9375rem;
  color: var(--text-muted);
  margin: 1rem 0 0.5rem;
}

@media screen and (max-width: 720px) {
  .profile-hero {
    grid-template-columns: 1fr;
  }
  .profile-hero-info {
    align-items: center;
    text-align: center;
  }
  .profile-quick-links {
    justify-content: center;
  }
}
</style>

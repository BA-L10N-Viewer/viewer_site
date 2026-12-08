<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSetting } from '@/stores/setting'
import { useI18nTlControl } from '@/stores/i18nTlControl'
import { activeLangs, primaryLang } from '@/tool/ConstantComputed'
import { getStaticCdnBasepath, httpGetAsync } from '@/tool/HttpRequest'
import { mtCommandWatchCallback } from '@/tool/translate/MtUtils'
import { isMissingL10nText } from '@/tool/StoryTool'
import {
  DirectoryDataCommonFileIndexMomoL2d,
  DirectoryDataCommonSchaleFileLocalization
} from '@/tool/PreFetchedData'
import { clearCharProfileMt, initCharProfileMt, updateCharProfileMt } from '@/script/CharProfileMt'
import LangToolbar from '@/components/setting/LangToolbar.vue'
import MultiLangText from '@/components/genetic/MultiLangText.vue'
import CharProfileSection, {
  type ProfileFieldItem
} from '@/components/profile/CharProfileSection.vue'
import type { SiteUiLang } from '@/tool/Constant'
import type { MlForCharProfile } from '@/types/MachineTranslation'
import type {
  NexonL10nDataLang,
  SchaleDbL10nData,
  SchaleDbL10nDataLang,
  SchaleDbStuInfoFull
} from '@/types/OutsourcedData'

const props = defineProps({
  charId: {
    type: [Number, String],
    required: true
  }
})

const setting = useSetting()
const i18n = useI18n()

const charData = ref<SchaleDbStuInfoFull | null>(null)
const isLoading = ref(true)
const loadError = ref(false)

const sdbL10nData = DirectoryDataCommonSchaleFileLocalization.value

const UI_LANG_FALLBACK: Record<SiteUiLang, SchaleDbL10nDataLang[]> = {
  en: ['g_en', 'j_ja'],
  zh_CN: ['c_cn', 'g_tw_cn', 'c_zh', 'g_en'],
  zh_TW: ['g_tw', 'c_cn_tw', 'c_zh_tw', 'g_en']
}

// ----------------------------- MACHINE TRANSLATION
const charDataMt = ref<MlForCharProfile>({
  FamilyName: {} as SchaleDbL10nData,
  Name: {} as SchaleDbL10nData,
  WeaponName: {} as SchaleDbL10nData,
  WeaponDesc: {} as SchaleDbL10nData,
  School: {} as SchaleDbL10nData,
  Club: {} as SchaleDbL10nData,
  Profile: {} as SchaleDbL10nData,
  CharacterSSRNew: {} as SchaleDbL10nData,
  Hobby: {} as SchaleDbL10nData,
  StatusMessage: {} as SchaleDbL10nData
})

const mtControl = {
  inProgress: ref(false),
  piniaMt: useI18nTlControl()
}

function clearMtTranslation(baselang: NexonL10nDataLang) {
  clearCharProfileMt(baselang, charDataMt)
}

async function updateMtTranslation(baselang: NexonL10nDataLang) {
  if (!charData.value) return
  await updateCharProfileMt(
    baselang,
    mtControl,
    setting.auto_i18n_lang,
    setting.auto_i18n_service,
    charData.value,
    charDataMt
  )
}

watch(
  () => mtControl.piniaMt.command,
  async (cmd) => {
    await mtCommandWatchCallback(
      cmd,
      updateMtTranslation,
      clearMtTranslation,
      mtControl.piniaMt.markComplete
    )
  }
)

// ----------------------------- DATA LOADING
async function loadCharacter(id: string | number) {
  isLoading.value = true
  loadError.value = false
  mtControl.piniaMt.initAll()
  initCharProfileMt(charDataMt)

  try {
    const raw = await httpGetAsync(`/data/common/schale_stu/${id}.json`)
    charData.value = JSON.parse(raw) as SchaleDbStuInfoFull
  } catch {
    charData.value = null
    loadError.value = true
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  loadCharacter(props.charId)
})

watch(
  () => props.charId,
  (newId) => {
    loadCharacter(newId)
  }
)

// ----------------------------- COMPUTED VIEW MODELS
const displayLangs = computed<SchaleDbL10nDataLang[]>(() => {
  const langs: SchaleDbL10nDataLang[] = [...activeLangs.value]
  if (setting.show_lang_zh) {
    const extra: SchaleDbL10nDataLang = setting.ui_lang === 'zh_TW' ? 'c_zh_tw' : 'c_zh'
    if (!langs.includes(extra)) langs.push(extra)
  }
  return langs
})

const l2dScenarioId = computed(() => DirectoryDataCommonFileIndexMomoL2d.value[String(props.charId)])

const idAccentColor = computed(() => {
  const id = String(props.charId)
  if (id.startsWith('900') || id.length !== 5) return 'var(--text-strong)'
  return id.startsWith('1') ? 'var(--color-ba-stu-striker)' : 'var(--color-ba-stu-special)'
})

function pickBestLabel(dict: Partial<Record<SchaleDbL10nDataLang, string>> | undefined): string {
  if (!dict) return ''
  const preferred: SchaleDbL10nDataLang[] = [
    primaryLang.value,
    ...(UI_LANG_FALLBACK[setting.ui_lang] ?? ['g_en'])
  ]
  for (const lang of preferred) {
    const val = dict[lang]
    if (val && !isMissingL10nText(val)) return val
  }
  return ''
}

function getDataByKey(key: keyof MlForCharProfile): Partial<Record<SchaleDbL10nDataLang, string>> {
  const data = charData.value
  if (!data) return {}
  if (key === 'School' || key === 'Club') {
    return sdbL10nData[key]?.[data[key]] ?? {}
  }
  return data[key] ?? {}
}

const schoolBadge = computed(() => pickBestLabel(getDataByKey('School')) || charData.value?.School || '')
const clubBadge = computed(() => pickBestLabel(getDataByKey('Club')) || charData.value?.Club || '')

interface ProfileSectionBlock {
  key: string
  title: string
  icon: string
  fields: ProfileFieldItem[]
}

const profileSections = computed<ProfileSectionBlock[]>(() => {
  if (!charData.value) return []
  return [
    {
      key: 'name',
      title: i18n.t('comp-char-profile-h2-2'),
      icon: 'pi-id-card',
      fields: [
        {
          key: 'FamilyName',
          label: i18n.t('comp-char-profile-h3-2-1'),
          data: getDataByKey('FamilyName'),
          mt: charDataMt.value.FamilyName
        },
        {
          key: 'Name',
          label: i18n.t('comp-char-profile-h3-2-2'),
          data: getDataByKey('Name'),
          mt: charDataMt.value.Name
        }
      ]
    },
    {
      key: 'affiliation',
      title: i18n.t('comp-char-profile-h2-3'),
      icon: 'pi-building',
      fields: [
        {
          key: 'School',
          label: i18n.t('comp-char-profile-h3-3-1'),
          data: getDataByKey('School'),
          mt: charDataMt.value.School
        },
        {
          key: 'Club',
          label: i18n.t('comp-char-profile-h3-3-2'),
          data: getDataByKey('Club'),
          mt: charDataMt.value.Club
        }
      ]
    },
    {
      key: 'profile',
      title: i18n.t('comp-char-profile-h2-5'),
      icon: 'pi-book',
      fields: [
        {
          key: 'Profile',
          label: i18n.t('comp-char-profile-h3-5-1'),
          data: getDataByKey('Profile'),
          mt: charDataMt.value.Profile
        },
        {
          key: 'CharacterSSRNew',
          label: i18n.t('comp-char-profile-h3-5-2'),
          data: getDataByKey('CharacterSSRNew'),
          mt: charDataMt.value.CharacterSSRNew
        },
        {
          key: 'StatusMessage',
          label: i18n.t('comp-char-profile-h3-5-3'),
          data: getDataByKey('StatusMessage'),
          mt: charDataMt.value.StatusMessage
        },
        {
          key: 'Hobby',
          label: i18n.t('comp-char-profile-h3-5-4'),
          data: getDataByKey('Hobby'),
          mt: charDataMt.value.Hobby
        }
      ]
    },
    {
      key: 'weapon',
      title: i18n.t('comp-char-profile-h2-4'),
      icon: 'pi-shield',
      fields: [
        {
          key: 'WeaponName',
          label: i18n.t('comp-char-profile-h3-4-1'),
          data: getDataByKey('WeaponName'),
          mt: charDataMt.value.WeaponName
        },
        {
          key: 'WeaponDesc',
          label: i18n.t('comp-char-profile-h3-4-2'),
          data: getDataByKey('WeaponDesc'),
          mt: charDataMt.value.WeaponDesc
        }
      ]
    }
  ]
})
</script>

<template>
  <div v-if="isLoading" class="loading-inline">
    <span class="pi pi-spin pi-spinner" /> Loading...
  </div>
  <div v-else-if="loadError || !charData" class="surface profile-error">
    <span class="pi pi-exclamation-triangle" />
    <span>{{ $t('profile-load-error', { id: charId }) }}</span>
  </div>
  <div v-else class="profile-ui">
    <aside class="profile-hero surface">
      <div class="profile-hero-visual">
        <img
          class="profile-portrait"
          :src="`${getStaticCdnBasepath('schaledb')}/images/student/portrait/${charId}.webp`"
          alt=""
        />
      </div>

      <div class="profile-hero-info">
        <div class="profile-identity">
          <img
            class="profile-icon"
            :src="`${getStaticCdnBasepath('schaledb')}/images/student/collection/${charId}.webp`"
            alt=""
          />
          <div class="profile-identity-meta">
            <div class="profile-badges">
              <span class="profile-id-pill" :style="{ color: idAccentColor }">#{{ charId }}</span>
              <span v-if="schoolBadge" class="profile-meta-pill">{{ schoolBadge }}</span>
              <span v-if="clubBadge" class="profile-meta-pill">{{ clubBadge }}</span>
            </div>
            <div class="profile-hero-name">
              <MultiLangText
                :data="charData.Name"
                :mt="charDataMt.Name"
                :langs="displayLangs"
                :show-chips="false"
                :deduplicate="true"
                :hide-missing-refs="true"
                :compact="true"
              />
            </div>
          </div>
        </div>

        <div class="profile-quick-links">
          <RouterLink :to="`/momotalk/${charId}`" class="profile-link-pill">
            <span class="pi pi-comments" />
            <span>{{ $t('char-search-tip2') }}</span>
          </RouterLink>
          <RouterLink :to="`/character/voice/${charId}`" class="profile-link-pill">
            <span class="pi pi-volume-up" />
            <span>{{ $t('comp-char-profile-h2-0') }}</span>
          </RouterLink>
          <RouterLink
            v-if="l2dScenarioId"
            :to="`/scenario/${l2dScenarioId}`"
            class="profile-link-pill profile-link-primary"
          >
            <span class="pi pi-sparkles" />
            <span>{{ $t('comp-char-datasheet-enter-l2d') }}</span>
            <span class="pi pi-arrow-right profile-link-arrow" />
          </RouterLink>
        </div>
      </div>
    </aside>

    <div class="profile-main">
      <LangToolbar :show-layout-toggle="true" :show-mt="true" />

      <div class="profile-sections">
        <CharProfileSection
          v-for="section in profileSections"
          :key="section.key"
          :title="section.title"
          :icon="section.icon"
          :fields="section.fields"
          :langs="displayLangs"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.profile-ui {
  display: grid;
  grid-template-columns: minmax(16rem, 20rem) minmax(0, 1fr);
  gap: 1rem;
  align-items: start;
}

.profile-main {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-width: 0;
}

.profile-error {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 2rem;
  color: var(--accent-red);
}

.profile-hero {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem;
  position: sticky;
  top: var(--app-header-height, 3.5rem);
  max-height: calc(100vh - var(--app-header-height, 3.5rem) - 1rem);
  overflow-y: auto;
}

.profile-hero-visual {
  display: flex;
  justify-content: center;
  align-items: center;
  background: var(--surface-muted);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 0.75rem;
}

.profile-portrait {
  max-height: 19rem;
  max-width: 100%;
  object-fit: contain;
}

.profile-hero-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1.125rem;
  min-width: 0;
}

.profile-identity {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  min-width: 0;
  width: 100%;
}

.profile-icon {
  width: 5.25rem;
  height: 5.25rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
  background: var(--surface-muted);
  object-fit: cover;
  flex: none;
}

.profile-identity-meta {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  min-width: 0;
  flex: 1;
}

.profile-badges {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.profile-id-pill,
.profile-meta-pill {
  display: inline-flex;
  align-items: center;
  padding: 0.1rem 0.5rem;
  border-radius: 5px;
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1.45;
  background: var(--surface-muted);
  border: 1px solid var(--border-color);
  color: var(--text-muted);
}

.profile-id-pill {
  font-variant-numeric: tabular-nums;
}

.profile-hero-name :deep(.ml-primary) {
  font-size: 1.35rem;
  font-weight: 700;
  line-height: 1.35;
  color: var(--text-strong);
}

.profile-hero-name :deep(.ml-ref) {
  font-size: 0.875rem;
  line-height: 1.4;
}

.profile-quick-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.profile-link-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.375rem 0.8rem;
  font-size: 0.85rem;
  font-weight: 500;
  border: 1px solid var(--border-color);
  border-radius: 999px;
  background: var(--surface-muted);
  color: var(--text-strong);
  transition:
    border-color 0.15s ease,
    color 0.15s ease,
    background-color 0.15s ease;
}

.profile-link-pill:hover {
  text-decoration: none;
  border-color: var(--p-primary-500);
  color: var(--link-color);
}

.profile-link-primary {
  background: color-mix(in srgb, var(--p-primary-500) 12%, var(--surface-card));
  border-color: color-mix(in srgb, var(--p-primary-500) 45%, var(--border-color));
  color: var(--p-primary-600);
}

:root.p-dark .profile-link-primary {
  background: color-mix(in srgb, var(--p-primary-500) 20%, var(--surface-card));
  color: var(--p-primary-300);
}

.profile-link-arrow {
  font-size: 0.75rem;
}

.profile-sections {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

@media screen and (max-width: 900px) {
  .profile-ui {
    grid-template-columns: 1fr;
  }
  .profile-hero {
    position: static;
    max-height: none;
    overflow: visible;
  }
}

@media screen and (max-width: 720px) {
  .profile-portrait {
    max-height: 15rem;
  }
  .profile-identity {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  .profile-badges {
    justify-content: center;
  }
  .profile-hero-info {
    align-items: center;
  }
  .profile-hero-name :deep(.ml-line) {
    justify-content: center;
    text-align: center;
  }
  .profile-quick-links {
    justify-content: center;
  }
}
</style>

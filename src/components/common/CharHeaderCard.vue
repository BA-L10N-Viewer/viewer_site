<script setup lang="ts">
import { computed } from 'vue'
import { useSetting } from '@/stores/setting'
import { getStaticCdnBasepath } from '@/tool/HttpRequest'
import { allLangcodeOfSchaleDbBySiteUiLang, CHAR_NPC_IMG_URL } from '@/tool/Constant'
import {
  DirectoryDataCommonFileIndexMomoL2d,
  DirectoryDataCommonFileIndexNpc,
  DirectoryDataCommonFileIndexStu,
  DirectoryDataCommonSchaleFileLocalization
} from '@/tool/PreFetchedData'
import MultiLangText from '@/components/genetic/MultiLangText.vue'
import { activeLangs, primaryLang } from '@/tool/ConstantComputed'
import { isMissingL10nText } from '@/tool/StoryTool'
import type { SchaleDbL10nDataLang } from '@/types/OutsourcedData'

const props = defineProps({
  charId: { type: [Number, String], required: true },
  /** Which page is currently shown; that link is highlighted. */
  current: { type: String as () => 'profile' | 'momotalk' | 'voice', default: 'profile' }
})

const setting = useSetting()
const id = computed(() => String(props.charId))
const isNpc = computed(() => id.value in CHAR_NPC_IMG_URL)

const info = computed(() => {
  const all = Object.assign(
    {},
    DirectoryDataCommonFileIndexStu.value,
    DirectoryDataCommonFileIndexNpc.value
  ) as Record<string, any>
  return all[id.value]
})
const loc = computed(() => DirectoryDataCommonSchaleFileLocalization.value as Record<string, any>)
const l2dScenarioId = computed(() => DirectoryDataCommonFileIndexMomoL2d.value[id.value])
const dataLang = computed(() => allLangcodeOfSchaleDbBySiteUiLang[setting.ui_lang])

const displayLangs = computed<SchaleDbL10nDataLang[]>(() => {
  const langs: SchaleDbL10nDataLang[] = [...activeLangs.value]
  if (setting.show_lang_zh) {
    const extra: SchaleDbL10nDataLang = setting.ui_lang === 'zh_TW' ? 'c_zh_tw' : 'c_zh'
    if (!langs.includes(extra)) langs.push(extra)
  }
  return langs
})

function bestLabel(dict: Partial<Record<SchaleDbL10nDataLang, string>> | undefined): string {
  if (!dict) return ''
  const order = [primaryLang.value, dataLang.value, 'g_en'] as SchaleDbL10nDataLang[]
  for (const l of order) {
    const v = dict[l]
    if (v && !isMissingL10nText(v)) return v
  }
  return ''
}

/** Family name + given name merged per language (Japanese style: no space for CJK). */
const fullName = computed(() => {
  const out: Partial<Record<SchaleDbL10nDataLang, string>> = {}
  const fam = (info.value?.FamilyName ?? {}) as Record<string, string>
  const nm = (info.value?.Name ?? {}) as Record<string, string>
  for (const l of displayLangs.value) {
    const a = isNpc.value ? '' : fam[l] || ''
    const b = nm[l] || ''
    out[l] = a && b ? (/[\u3000-\u9fff\uac00-\ud7af]/.test(a + b) ? a + b : a + ' ' + b) : a || b
  }
  return out
})
const schoolText = computed(() => (isNpc.value ? '' : bestLabel(loc.value.School?.[info.value?.School])))
const clubText = computed(() => (isNpc.value ? '' : bestLabel(loc.value.Club?.[info.value?.Club])))

const imgUrl = computed(() =>
  isNpc.value
    ? CHAR_NPC_IMG_URL[id.value]
    : `${getStaticCdnBasepath('schaledb')}/images/student/collection/${id.value}.webp`
)

const accent = computed(() => {
  if (id.value.startsWith('900') || id.value.length !== 5) return 'var(--text-strong)'
  return id.value.startsWith('1') ? 'var(--color-ba-stu-striker)' : 'var(--color-ba-stu-special)'
})

const links = computed(() => [
  { key: 'profile', to: `/character/${id.value}`, icon: 'pi-id-card', label: 'view-char-profile-h1' },
  { key: 'momotalk', to: `/momotalk/${id.value}`, icon: 'pi-comments', label: 'char-search-tip2' },
  { key: 'voice', to: `/character/voice/${id.value}`, icon: 'pi-volume-up', label: 'comp-char-profile-h2-0' }
])
</script>

<template>
  <section v-if="info" class="surface char-header-card">
    <img :src="imgUrl" class="chc-avatar" alt="" />
    <div class="chc-main">
      <div class="chc-badges">
        <span class="chc-pill chc-id" :style="{ color: accent }">#{{ charId }}</span>
        <span v-if="schoolText" class="chc-pill">{{ schoolText }}</span>
        <span v-if="clubText" class="chc-pill">{{ clubText }}</span>
      </div>
      <div class="chc-name">
        <MultiLangText
          :data="fullName"
          :langs="displayLangs"
          :show-chips="false"
          :deduplicate="true"
          :hide-missing-refs="true"
          :compact="true"
        />
      </div>
      <div class="chc-links">
        <template v-for="l in links" :key="l.key">
          <RouterLink
            v-if="!(isNpc && l.key === 'profile')"
            :to="l.to"
            class="chc-link"
            :class="{ active: l.key === current }"
          >
            <span class="pi" :class="l.icon" />
            <span>{{ $t(l.label) }}</span>
          </RouterLink>
        </template>
        <RouterLink
          v-if="!isNpc && l2dScenarioId"
          :to="`/scenario/${l2dScenarioId}`"
          class="chc-link chc-link-primary"
        >
          <span class="pi pi-sparkles" />
          <span>{{ $t('comp-char-datasheet-enter-l2d') }}</span>
          <span class="pi pi-arrow-right" />
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.char-header-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.875rem 1rem;
  margin-bottom: 1rem;
}
.chc-avatar {
  width: 5rem;
  height: 5rem;
  flex: none;
  object-fit: cover;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
  background: var(--surface-muted);
}
.chc-main {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  min-width: 0;
  flex: 1;
}
.chc-badges,
.chc-links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
}
.chc-name :deep(.ml-primary) {
  font-size: 1.3rem;
  font-weight: 700;
  line-height: 1.35;
  color: var(--text-strong);
}
.chc-name :deep(.ml-ref) {
  font-size: 0.85rem;
  line-height: 1.4;
}
.chc-name {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-strong);
  line-height: 1.35;
}
.chc-pill {
  display: inline-flex;
  padding: 0.1rem 0.5rem;
  border-radius: 5px;
  font-size: 0.75rem;
  font-weight: 600;
  background: var(--surface-muted);
  border: 1px solid var(--border-color);
  color: var(--text-muted);
}
.chc-id {
  font-variant-numeric: tabular-nums;
}
.chc-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.3rem 0.75rem;
  font-size: 0.82rem;
  font-weight: 500;
  border: 1px solid var(--border-color);
  border-radius: 999px;
  background: var(--surface-muted);
  color: var(--text-strong);
  transition:
    border-color 0.15s ease,
    color 0.15s ease;
}
.chc-link:hover {
  text-decoration: none;
  border-color: var(--p-primary-500);
  color: var(--link-color);
}
.chc-link.active {
  border-color: var(--p-primary-500);
  background: color-mix(in srgb, var(--p-primary-500) 14%, var(--surface-card));
  color: var(--p-primary-600);
  pointer-events: none;
}
:root.p-dark .chc-link.active {
  color: var(--p-primary-300);
}
.chc-link-primary {
  border-color: color-mix(in srgb, var(--p-primary-500) 45%, var(--border-color));
  color: var(--p-primary-600);
}
@media (max-width: 640px) {
  .char-header-card {
    flex-direction: column;
    text-align: center;
  }
  .chc-badges,
  .chc-links {
    justify-content: center;
  }
  .chc-name :deep(.ml-line) {
    justify-content: center;
    text-align: center;
  }
  .chc-main {
    align-items: center;
    width: 100%;
  }
}
</style>

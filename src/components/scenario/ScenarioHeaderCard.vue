<script setup lang="ts">
import { computed, ref, type PropType } from 'vue'
import type { ScenarioDataStatusType, ScenarioParentData } from '@/tool/components/Scenario'
import type { NexonL10nData, SchaleDbL10nDataLang } from '@/types/OutsourcedData'
import { getStaticCdnBasepath } from '@/tool/HttpRequest'
import { useSetting } from '@/stores/setting'
import { activeLangs } from '@/tool/ConstantComputed'
import { isMissingL10nText, replaceStoryLineUsernameBlank } from '@/tool/StoryTool'
import MultiLangText from '@/components/genetic/MultiLangText.vue'
import ScenarioIsAfterBattleBadge from '@/components/genetic/ScenarioIsAfterBattleBadge.vue'

const setting = useSetting()

const props = defineProps({
  scenarioId: { type: [Number, String], required: true },
  dataStatus: { type: Array as PropType<ScenarioDataStatusType[]>, required: true },
  parentData: { type: Object as PropType<ScenarioParentData>, required: true },
  scenarioName: { type: Object as PropType<NexonL10nData>, required: true },
  scenarioDesc: { type: Object as PropType<NexonL10nData>, required: true },
  scenarioNameMt: { type: Object as PropType<NexonL10nData>, required: true },
  scenarioDescMt: { type: Object as PropType<NexonL10nData>, required: true }
})

const scenarioType = computed(() =>
  props.parentData?.Type === 'main' ? props.parentData?.Data.Category : props.parentData?.Type
)

const hasDesc = computed(() =>
  activeLangs.value.some(
    (lang) =>
      !isMissingL10nText(props.scenarioDesc?.[lang]) ||
      !isMissingL10nText(props.scenarioDescMt?.[lang])
  )
)

const bondDisplayLangs = computed<SchaleDbL10nDataLang[]>(() => {
  const langs: SchaleDbL10nDataLang[] = [...activeLangs.value]
  if (setting.show_lang_zh) {
    const extra: SchaleDbL10nDataLang = setting.ui_lang === 'zh_TW' ? 'c_zh_tw' : 'c_zh'
    if (!langs.includes(extra)) langs.push(extra)
  }
  return langs
})

const showDetails = ref(false)
</script>

<template>
  <section class="surface scenario-header-card">
    <div class="sh-top-bar">
      <div class="sh-badges">
        <span class="sh-pill sh-id">#{{ scenarioId }}</span>
        <span class="sh-pill">{{ $t(`comp-scenario-datasheet-type-${scenarioType}`) }}</span>
        <ScenarioIsAfterBattleBadge :story-id="scenarioId" />
      </div>
      <button
        type="button"
        class="sh-toggle"
        :aria-expanded="showDetails"
        @click="showDetails = !showDetails"
      >
        <span class="pi" :class="showDetails ? 'pi-chevron-up' : 'pi-chevron-down'" />
        <span>{{ $t('scenario-details-toggle') }}</span>
      </button>
    </div>

    <div class="sh-title">
      <MultiLangText :data="scenarioName" :mt="scenarioNameMt" :hide-missing-refs="true" />
    </div>

    <div v-if="hasDesc" class="sh-desc">
      <MultiLangText
        :data="scenarioDesc"
        :mt="scenarioDescMt"
        :transform="replaceStoryLineUsernameBlank"
        :hide-missing-refs="true"
        :hide-if-all-missing="true"
      />
    </div>

    <dl v-if="showDetails" class="sh-details">
      <div class="sh-row">
        <dt>{{ $t('comp-scenario-datasheet-item-1') }}</dt>
        <dd class="sh-inline-dd">
          <span class="sh-mono">{{ scenarioId }}</span>
          <ScenarioIsAfterBattleBadge :story-id="scenarioId" />
        </dd>
      </div>

      <div class="sh-row">
        <dt>{{ $t('comp-scenario-datasheet-item-2') }}</dt>
        <dd>{{ $t(`comp-scenario-datasheet-type-${scenarioType}`) }}</dd>
      </div>

      <div class="sh-row">
        <dt>{{ $t('comp-scenario-datasheet-item-5') }}</dt>
        <dd class="sh-status-list">
          <span
            v-for="(status, idx) in dataStatus"
            :key="idx"
            class="sh-status-chip"
            :class="`sh-status-${status}`"
          >
            <span class="sh-status-dot" aria-hidden="true" />
            <span class="sh-status-server">{{
              $t(`comp-scenario-datasheet-status-title-${idx}`)
            }}</span>
            <span class="sh-status-val">{{
              $t(`comp-scenario-datasheet-status-${status}`)
            }}</span>
          </span>
        </dd>
      </div>

      <div class="sh-row">
        <dt>{{ $t('comp-scenario-datasheet-item-6') }}</dt>
        <dd class="sh-parent-dd">
          <template v-if="scenarioType === 'bond' && parentData.Type === 'bond'">
            <RouterLink :to="`/momotalk/${String(scenarioId).slice(0, 5)}`" class="sh-bond">
              <img
                :src="`${getStaticCdnBasepath('schaledb')}/images/student/collection/${String(scenarioId).slice(0, 5)}.webp`"
                class="sh-bond-img"
                alt=""
              />
              <div class="sh-bond-name">
                <MultiLangText
                  :data="parentData.Data.CharName"
                  :langs="bondDisplayLangs"
                  :show-chips="false"
                  :deduplicate="true"
                  :hide-missing-refs="true"
                  :compact="true"
                />
              </div>
            </RouterLink>
          </template>

          <template v-else-if="scenarioType === 'event' && parentData.Type === 'event'">
            <div class="sh-event-parent">
              <span class="sh-pill sh-id">#{{ parentData.Data.EventId }}</span>
              <MultiLangText
                :data="parentData.Data.EventName"
                :hide-missing-refs="true"
                :compact="true"
              />
            </div>
          </template>

          <template v-else-if="parentData.Type === 'main'">
            <div class="sh-main-parent">
              <div v-if="parentData.Data.VolumeName" class="sh-parent-item">
                <span class="sh-parent-label">{{
                  $t('comp-scenario-datasheet-parent-main-volume')
                }}</span>
                <MultiLangText
                  :data="parentData.Data.VolumeName"
                  :hide-missing-refs="true"
                  :compact="true"
                />
              </div>
              <div class="sh-parent-item">
                <span class="sh-parent-label">{{
                  $t('comp-scenario-datasheet-parent-main-chapter')
                }}</span>
                <MultiLangText
                  :data="parentData.Data.ChapterName"
                  :hide-missing-refs="true"
                  :compact="true"
                />
              </div>
            </div>
          </template>
        </dd>
      </div>
    </dl>
  </section>
</template>

<style scoped>
.scenario-header-card {
  padding: 1rem 1.25rem;
  margin-bottom: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.sh-top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.sh-badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
}

.sh-pill {
  display: inline-flex;
  align-items: center;
  padding: 0.12rem 0.5rem;
  border-radius: 5px;
  font-size: 0.75rem;
  font-weight: 600;
  background: var(--surface-muted);
  border: 1px solid var(--border-color);
  color: var(--text-muted);
}

.sh-id,
.sh-mono {
  font-variant-numeric: tabular-nums;
}

.sh-title :deep(.ml-primary) {
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.4;
  color: var(--text-strong);
}

.sh-title :deep(.ml-ref) {
  font-size: 0.9rem;
  line-height: 1.45;
}

.sh-desc {
  padding-top: 0.65rem;
  border-top: 1px solid var(--border-color);
  font-size: 0.9rem;
}

.sh-desc :deep(.ml-primary) {
  color: var(--text-color);
  line-height: 1.6;
}

.sh-desc :deep(.ml-ref) {
  font-size: 0.85rem;
  line-height: 1.5;
}

.sh-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.25rem 0.65rem;
  border: 1px solid var(--border-color);
  border-radius: 999px;
  background: var(--surface-muted);
  color: var(--text-muted);
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    color 0.15s ease;
}

.sh-toggle:hover {
  color: var(--text-strong);
  border-color: var(--p-primary-500);
}

.sh-details {
  margin: 0.25rem 0 0;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background: var(--surface-muted);
  overflow: hidden;
}

.sh-row {
  display: grid;
  grid-template-columns: 10.5rem minmax(0, 1fr);
  gap: 0.5rem 1rem;
  padding: 0.65rem 0.9rem;
  align-items: baseline;
}

.sh-row + .sh-row {
  border-top: 1px solid var(--border-color);
}

.sh-row dt {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-muted);
}

.sh-row dd {
  margin: 0;
  font-size: 0.875rem;
  color: var(--text-strong);
  min-width: 0;
}

.sh-inline-dd {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
}

.sh-status-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.sh-status-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.18rem 0.55rem;
  border-radius: 6px;
  font-size: 0.78rem;
  background: var(--surface-card);
  border: 1px solid var(--border-color);
  white-space: nowrap;
}

.sh-status-dot {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 999px;
  background: var(--text-muted);
  flex: none;
}

.sh-status-released .sh-status-dot {
  background: var(--accent-green);
}

.sh-status-unreleased .sh-status-dot {
  background: var(--accent-orange);
}

.sh-status-server {
  font-weight: 600;
  color: var(--text-strong);
}

.sh-status-val {
  color: var(--text-muted);
}

.sh-status-released .sh-status-val {
  color: var(--accent-green);
}

.sh-parent-dd {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.sh-event-parent {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.35rem;
}

.sh-main-parent {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.sh-parent-item {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.sh-parent-label {
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.sh-parent-dd :deep(.ml-primary) {
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 1.45;
  color: var(--text-strong);
}

.sh-parent-dd :deep(.ml-ref) {
  font-size: 0.8rem;
  line-height: 1.4;
}

.sh-bond {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.35rem 0.6rem 0.35rem 0.35rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
  background: var(--surface-card);
  width: fit-content;
  max-width: 100%;
  transition: border-color 0.15s ease;
}

.sh-bond:hover {
  text-decoration: none;
  border-color: var(--p-primary-500);
}

.sh-bond-img {
  width: 2.75rem;
  height: 2.75rem;
  flex: none;
  border-radius: var(--radius-sm);
  object-fit: cover;
  border: 1px solid var(--border-color);
}

.sh-bond-name {
  min-width: 0;
}

@media (max-width: 640px) {
  .scenario-header-card {
    padding: 0.875rem 1rem;
  }

  .sh-row {
    grid-template-columns: 1fr;
    gap: 0.25rem;
    padding: 0.6rem 0.75rem;
  }
}
</style>

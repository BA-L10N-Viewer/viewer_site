<script setup lang="ts">
import { computed, type PropType } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSetting } from '@/stores/setting'
import { activeLangs } from '@/tool/ConstantComputed'
import { AllLangLabelKey, AllLangShortLabel, NexonLangMap, toBcp47Lang } from '@/tool/Constant'
import { isMissingL10nText } from '@/tool/StoryTool'
import type { SchaleDbL10nDataLang } from '@/types/OutsourcedData'

const props = defineProps({
  data: {
    type: Object as PropType<Partial<Record<SchaleDbL10nDataLang, string>>>,
    required: true
  },
  mt: {
    type: Object as PropType<Partial<Record<SchaleDbL10nDataLang, string>>>,
    default: () => ({})
  },
  langs: {
    type: Array as PropType<SchaleDbL10nDataLang[]>,
    default: undefined
  },
  transform: {
    type: Function as PropType<(raw: string, lang: SchaleDbL10nDataLang) => string>,
    default: undefined
  },
  mtTransform: {
    type: Function as PropType<(raw: string, lang: SchaleDbL10nDataLang) => string>,
    default: undefined
  },
  showChips: {
    type: Boolean,
    default: true
  },
  showPrimaryChip: {
    type: Boolean,
    default: false
  },
  roleMode: {
    type: String as PropType<'auto' | 'primary' | 'reference'>,
    default: 'auto'
  },
  primaryColor: {
    type: String,
    default: ''
  },
  align: {
    type: String as PropType<'left' | 'right' | 'center'>,
    default: 'left'
  },
  inverted: {
    type: Boolean,
    default: false
  },
  dividerAfterPrimary: {
    type: Boolean,
    default: false
  },
  hideIfAllMissing: {
    type: Boolean,
    default: false
  },
  deduplicate: {
    type: Boolean,
    default: false
  },
  hideMissingRefs: {
    type: Boolean,
    default: false
  },
  compact: {
    type: Boolean,
    default: false
  }
})

const setting = useSetting()
const i18n = useI18n()

const hasCustomColor = computed(
  () => Boolean(props.primaryColor) && props.primaryColor !== 'var(--dialogue-text-default)'
)

const mtChipLabel = computed(() => `MT·${setting.auto_i18n_lang.toUpperCase()}`)

interface RenderedEntry {
  lang: SchaleDbL10nDataLang
  uiLang: string
  shortLabel: string
  fullLabel: string
  isPrimary: boolean
  isMissing: boolean
  html: string
  mtHtml: string
  hasMt: boolean
  showOriginal: boolean
  showChip: boolean
}

const entries = computed<RenderedEntry[]>(() => {
  const targetLangs = props.langs ?? activeLangs.value
  const mtOnly = setting.auto_i18n_showauto
  const seenTexts = new Set<string>()
  const list: RenderedEntry[] = []

  for (let i = 0; i < targetLangs.length; i++) {
    const lang = targetLangs[i]
    const rawOriginal = props.data?.[lang] ?? ''
    const rawMt = props.mt?.[lang] ?? ''

    const transformedOriginal = props.transform ? props.transform(rawOriginal, lang) : rawOriginal
    const isMissing = isMissingL10nText(transformedOriginal)

    const trimmedMt = rawMt.trim()
    const hasMt = trimmedMt !== '' && !isMissingL10nText(trimmedMt)
    const mtFn = props.mtTransform ?? props.transform
    const mtHtml = hasMt ? (mtFn ? mtFn(rawMt, lang) : rawMt) : ''

    const isPrimary =
      props.roleMode === 'primary' ? true : props.roleMode === 'reference' ? false : i === 0

    if (props.hideMissingRefs && !isPrimary && isMissing && !hasMt) {
      continue
    }

    if (props.deduplicate && !isMissing && !hasMt) {
      const normalized = transformedOriginal.trim()
      if (seenTexts.has(normalized)) continue
      seenTexts.add(normalized)
    }

    const showOriginal = !mtOnly || !hasMt
    const showChip =
      props.showChips &&
      setting.story_show_lang_chip &&
      (isPrimary ? props.showPrimaryChip : true)

    list.push({
      lang,
      uiLang: NexonLangMap[lang] ?? '',
      shortLabel: AllLangShortLabel[lang] ?? lang,
      fullLabel: i18n.t(AllLangLabelKey[lang] ?? 'i18n-nexon-null'),
      isPrimary,
      isMissing,
      html: isMissing ? '' : transformedOriginal,
      mtHtml,
      hasMt,
      showOriginal,
      showChip
    })
  }

  return list
})

const shouldRender = computed(() => {
  if (!props.hideIfAllMissing) return entries.value.length > 0
  return entries.value.some((e) => !e.isMissing || e.hasMt)
})

const customColorStyle = computed<Record<string, string> | undefined>(() => {
  if (props.inverted || !hasCustomColor.value) return undefined
  return { color: props.primaryColor }
})
</script>

<template>
  <div
    v-if="shouldRender"
    class="ml-stack"
    :class="[
      `ml-align-${align}`,
      {
        'ml-inverted': inverted,
        'ml-compact': compact,
        'ml-custom-color': hasCustomColor
      }
    ]"
  >
    <template v-for="(entry, idx) in entries" :key="entry.lang">
      <div
        v-if="dividerAfterPrimary && idx === 1"
        class="ml-primary-divider"
        aria-hidden="true"
      />
      <div class="ml-entry" :class="entry.isPrimary ? 'ml-entry-primary' : 'ml-entry-ref'">
        <div
          v-if="entry.showOriginal"
          class="ml-line"
          :class="entry.isPrimary ? 'ml-primary' : 'ml-ref'"
          :style="customColorStyle"
        >
          <span
            v-if="entry.showChip"
            class="ml-chip"
            :title="entry.fullLabel"
          >{{ entry.shortLabel }}</span>
          <span
            v-if="!entry.isMissing"
            class="ml-text"
            :lang="entry.uiLang"
            v-html="entry.html"
          />
          <span
            v-else
            class="ml-missing"
            v-tooltip.top="$t('comp-lang-missing')"
            :aria-label="$t('comp-lang-missing')"
          >—</span>
        </div>

        <div v-if="entry.hasMt" class="ml-mt-line">
          <span
            class="ml-mt-text"
            :lang="toBcp47Lang(setting.auto_i18n_lang)"
            :style="!entry.showOriginal ? customColorStyle : undefined"
            v-html="entry.mtHtml"
          /><span class="ml-mt-tags">
            <span
              v-if="!entry.showOriginal && entry.showChip"
              class="ml-chip"
              :title="entry.fullLabel"
            >{{ entry.shortLabel }}</span>
            <span class="ml-chip ml-chip-mt">{{ mtChipLabel }}</span>
          </span>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.ml-stack {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.ml-compact {
  gap: 0.15rem;
}

.ml-entry {
  display: flex;
  flex-direction: column;
  gap: 0.22rem;
}

.ml-primary-divider {
  border-top: 1px solid var(--ml-divider);
  margin: 0.2rem 0 0.15rem;
}

.ml-line {
  display: flex;
  align-items: baseline;
  gap: 0.45rem;
  min-width: 0;
  word-break: break-word;
}

.ml-align-right .ml-line,
.ml-align-right .ml-mt-line {
  justify-content: flex-end;
  text-align: right;
}

.ml-align-center .ml-line,
.ml-align-center .ml-mt-line {
  justify-content: center;
  text-align: center;
}

.ml-primary {
  font-size: 1em;
  line-height: 1.65;
  color: var(--ml-primary-text);
}

.ml-ref {
  font-size: 0.875em;
  line-height: 1.55;
  color: var(--ml-ref-text);
}

.ml-custom-color .ml-ref {
  opacity: 0.72;
}

.ml-inverted .ml-primary {
  color: inherit;
}

.ml-inverted .ml-ref {
  color: inherit;
  opacity: 0.78;
}

.ml-text {
  min-width: 0;
}

.ml-missing {
  color: var(--ml-missing-text);
  font-style: italic;
  user-select: none;
  cursor: help;
}

.ml-inverted .ml-missing {
  color: inherit;
  opacity: 0.5;
}

.ml-chip {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.05rem 0.35rem;
  border-radius: 4px;
  font-family: var(--font-sans);
  font-size: 0.6875rem;
  font-weight: 600;
  line-height: 1.45;
  letter-spacing: 0.02em;
  background: var(--ml-chip-bg);
  border: 1px solid var(--ml-chip-border);
  color: var(--ml-chip-text);
  user-select: none;
  white-space: nowrap;
}

.ml-inverted .ml-chip {
  background: rgba(255, 255, 255, 0.14);
  border-color: rgba(255, 255, 255, 0.28);
  color: inherit;
}

.ml-mt-line {
  display: block;
  padding: 0.2rem 0.5rem;
  border-left: 2px dashed var(--ml-mt-border);
  border-radius: 0 4px 4px 0;
  background: var(--ml-mt-bg);
  font-size: 0.875em;
  line-height: 1.55;
  color: var(--text-color);
  word-break: break-word;
}

.ml-align-right .ml-mt-line {
  border-left: 0;
  border-right: 2px dashed var(--ml-mt-border);
  border-radius: 4px 0 0 4px;
}

.ml-inverted .ml-mt-line {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.45);
  color: inherit;
}

.ml-mt-tags {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  margin-left: 0.4rem;
  vertical-align: 0.08em;
  white-space: nowrap;
}

.ml-chip-mt {
  background: var(--ml-mt-chip-bg);
  border-color: var(--ml-mt-border);
  color: var(--ml-mt-chip-text);
}

.ml-inverted .ml-chip-mt {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.4);
  color: inherit;
}

.ml-mt-text {
  min-width: 0;
}
</style>

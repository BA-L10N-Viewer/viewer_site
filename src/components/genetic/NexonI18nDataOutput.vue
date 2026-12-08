<script setup lang="ts">
import { computed, type PropType } from 'vue'
import { activeLangs } from '@/tool/ConstantComputed'
import type { NexonL10nData, SchaleDbL10nData } from '@/types/OutsourcedData'
import { NexonLangMap, toBcp47Lang } from '@/tool/Constant'
import { isMissingL10nText } from '@/tool/StoryTool'
import DialogueTranslated from '@/components/DialogueTranslated.vue'
import { useSetting } from '@/stores/setting'

const setting = useSetting()

const props = defineProps({
  data: {
    type: Object as PropType<NexonL10nData | SchaleDbL10nData>,
    required: true
  },
  dataMt: {
    type: Object as PropType<NexonL10nData | SchaleDbL10nData>,
    default: () => ({
      j_ja: '',
      j_ko: '',
      g_ja: '',
      g_ko: '',
      g_en: '',
      g_th: '',
      g_tw: '',
      g_tw_cn: '',
      c_cn: '',
      c_cn_tw: '',
      c_zh: '',
      c_zh_tw: ''
    })
  },
  dataLang: {
    type: Array as PropType<string[] | null>,
    default: null
  },
  htmlElementName: {
    type: String as PropType<'span' | 'li'>,
    default: 'span'
  },
  linesForTextLineClamp: {
    type: Number,
    default: 4
  },
  enableTextLineClamp: {
    type: Boolean,
    default: false
  }
})

const effectiveLangs = computed<string[]>(() => {
  const candidates = !props.dataLang
    ? activeLangs.value
    : props.dataLang.filter((lang) => Object.keys(props.data).includes(lang))

  const nonEmpty = candidates.filter(
    (lang) => !isMissingL10nText(getOriginal(lang)) || !isMissingL10nText(getMt(lang))
  )
  return nonEmpty.length > 0 ? nonEmpty : candidates
})

function getOriginal(lang: string): string {
  return (props.data as Record<string, string>)[lang] ?? ''
}

function getMt(lang: string): string {
  return (props.dataMt as Record<string, string>)[lang] ?? ''
}
</script>

<template>
  <template v-if="data">
    <template v-if="htmlElementName === 'span'">
      <template v-for="(lang, idx) in effectiveLangs" :key="lang">
        <span :lang="NexonLangMap[lang] ?? ''" :class="{ 'clamped-text': enableTextLineClamp }">
          <DialogueTranslated
            display-mode="square_basket"
            :content-original="getOriginal(lang)"
            :content-original-lang="NexonLangMap[lang] ?? ''"
            :content-translated="getMt(lang)"
          />
        </span>
        <span v-if="idx + 1 < effectiveLangs.length">&nbsp;/&nbsp;</span>
      </template>
    </template>

    <template v-if="htmlElementName === 'li'">
      <template v-for="lang in effectiveLangs" :key="lang">
        <li :lang="NexonLangMap[lang] ?? ''">
          <span>
            <DialogueTranslated
              display-mode="square_basket"
              :content-original="getOriginal(lang)"
              :content-original-lang="NexonLangMap[lang] ?? ''"
              :content-translated="setting.auto_i18n_showauto ? getMt(lang) : ''"
            />
          </span>
          <ul
            v-show="getMt(lang) !== '' && !setting.auto_i18n_showauto"
            class="datasheet-data-ul"
          >
            <li :lang="toBcp47Lang(setting.auto_i18n_lang)">
              <span v-html="getMt(lang)" />
            </li>
          </ul>
        </li>
      </template>
    </template>
  </template>
</template>

<style scoped>
span {
  display: inline-block;
}

li span {
  display: revert;
}

.clamped-text {
  display: -webkit-box;
  line-clamp: v-bind(linesForTextLineClamp);
  -webkit-line-clamp: v-bind(linesForTextLineClamp);
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.datasheet-data-ul {
  margin: 0;
  padding: 0 0 0 1em;
}
</style>

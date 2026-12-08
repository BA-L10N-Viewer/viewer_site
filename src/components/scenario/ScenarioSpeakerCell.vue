<script setup lang="ts">
import { computed, defineAsyncComponent, inject, type PropType, type Ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useDialog } from 'primevue'
import DialogueIcon from '@/components/DialogueIcon.vue'
import MultiLangText from '@/components/genetic/MultiLangText.vue'
import { useSetting } from '@/stores/setting'
import { activeLangs } from '@/tool/ConstantComputed'
import { NexonLangMap, NexonLangShortLabel, toBcp47Lang } from '@/tool/Constant'
import {
  getNexonL10nData,
  getScenarioCharacterSmallPortraitPath,
  isMissingL10nText
} from '@/tool/StoryTool'
import { mapDialogueTextColor } from '@/tool/Theme'
import { symbolForScenarioMtData } from '@/tool/translate/MtUtils'
import type { MlForScenario } from '@/types/MachineTranslation'
import type { NexonL10nData, NexonL10nDataLang } from '@/types/OutsourcedData'

const props = defineProps({
  dialogueCharacter: {
    type: Object as PropType<NexonL10nData>,
    required: true
  },
  dialogueCharacterNickname: {
    type: Object as PropType<NexonL10nData>,
    required: true
  },
  dialogueCharacterImage: {
    type: String,
    required: true
  },
  dialogueTextColor: {
    type: String,
    required: true
  },
  entryPos: {
    type: Number,
    required: true
  }
})

const ML_table: Ref<MlForScenario> = inject(symbolForScenarioMtData)!
const setting = useSetting()
const i18n = useI18n()

const hasSpeaker = computed(() =>
  activeLangs.value.some((lang) => !isMissingL10nText(getNexonL10nData(props.dialogueCharacter, lang)))
)

const mtNameByLang = computed<Partial<Record<NexonL10nDataLang, string>>>(() => {
  const result: Partial<Record<NexonL10nDataLang, string>> = {}
  const key = String(props.entryPos)
  for (const lang of activeLangs.value) {
    const val = ML_table.value[lang]?.get(key)?.name
    if (val) result[lang] = val
  }
  return result
})

const nicknameTooltipHtml = computed(() => {
  const parts: string[] = []
  const key = String(props.entryPos)
  const multi = activeLangs.value.length > 1

  for (const lang of activeLangs.value) {
    const raw = getNexonL10nData(props.dialogueCharacterNickname, lang)
    const mt = ML_table.value[lang]?.get(key)?.nickname || ''
    const hasRaw = !isMissingL10nText(raw)
    const hasMt = mt.trim() !== ''
    if (!hasRaw && !hasMt) continue

    const uiLang = NexonLangMap[lang] ?? ''
    const prefix =
      multi && setting.story_show_lang_chip
        ? `<strong style="opacity:0.7;margin-right:4px;">${NexonLangShortLabel[lang]}</strong>`
        : ''

    const mtLang = toBcp47Lang(setting.auto_i18n_lang)
    if (setting.auto_i18n_showauto && hasMt) {
      parts.push(`${prefix}<span lang="${mtLang}">${mt}</span>`)
    } else if (hasRaw && hasMt) {
      parts.push(
        `${prefix}<span lang="${uiLang}">${raw}</span> / <span lang="${mtLang}">${mt}</span>`
      )
    } else if (hasRaw) {
      parts.push(`${prefix}<span lang="${uiLang}">${raw}</span>`)
    }
  }

  return parts.join('<br />')
})

const componentDialogCharacterDetail = defineAsyncComponent(
  () => import('./ScenarioDialogueCharacterDialog.vue')
)
const pvDialog = useDialog()

function showCharacterDetailDialog() {
  const langs = activeLangs.value
  const key = String(props.entryPos)
  pvDialog.open(componentDialogCharacterDetail, {
    props: {
      header: i18n.t('comp-scenario-character-dialog-title'),
      modal: true,
      closable: true,
      dismissableMask: true,
      draggable: false,
      style: {
        width: '50vw'
      },
      breakpoints: {
        '800px': '92vw'
      }
    },
    data: {
      langs,
      characterName: langs.map((lang) => getNexonL10nData(props.dialogueCharacter, lang)),
      characterNickname: langs.map((lang) =>
        getNexonL10nData(props.dialogueCharacterNickname, lang)
      ),
      characterNameTranslated: langs.map((lang) => ML_table.value[lang]?.get(key)?.name || ''),
      characterNicknameTranslated: langs.map(
        (lang) => ML_table.value[lang]?.get(key)?.nickname || ''
      )
    }
  })
}
</script>

<template>
  <td class="scenario-speaker scenario-dialogue">
    <div
      v-if="hasSpeaker"
      class="speaker-trigger"
      role="button"
      tabindex="0"
      v-tooltip.hover.right="
        nicknameTooltipHtml
          ? {
              value: nicknameTooltipHtml,
              escape: false,
              autoHide: false,
              pt: { root: { style: { maxWidth: '22em' } } }
            }
          : undefined
      "
      @click="showCharacterDetailDialog()"
      @keydown.enter.prevent="showCharacterDetailDialog()"
    >
      <DialogueIcon :icon-url="getScenarioCharacterSmallPortraitPath(dialogueCharacterImage)" />
      <MultiLangText
        :data="dialogueCharacter"
        :mt="mtNameByLang"
        :show-chips="false"
        :deduplicate="true"
        :hide-missing-refs="true"
        :compact="true"
        :primary-color="mapDialogueTextColor(dialogueTextColor)"
        align="center"
      />
    </div>
  </td>
</template>

<style scoped>
td.scenario-speaker {
  vertical-align: middle;
}

.speaker-trigger {
  cursor: pointer;
  padding: 0.25rem;
  border-radius: var(--radius-sm);
  transition: background-color 0.15s ease;
}

.speaker-trigger:hover {
  background: var(--surface-hover);
}
</style>

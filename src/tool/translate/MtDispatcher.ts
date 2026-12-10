import { GoogleTranslateInstance } from '@/tool/translate/GoogleTranslate'
import { OpenAiTranslateInstance } from '@/tool/translate/OpenAiTranslate'
import {
  buildMtCacheKey,
  evictMtCacheEntry,
  getMtCacheEntry,
  setMtCacheEntry
} from '@/tool/translate/MtCache'
import { useSetting } from '@/stores/setting'
import type { Nullable } from '@/types/CommonType'

export type MtServiceName = 'google' | 'openai'

async function translateViaService(
  mtServiceName: MtServiceName,
  text: string,
  outputLang: string,
  inputLang: string
): Promise<string> {
  if (mtServiceName === 'google') {
    const resp = await GoogleTranslateInstance.translate(text, outputLang, inputLang)
    return GoogleTranslateInstance.concatTranslation(resp)
  } else if (mtServiceName === 'openai') {
    const setting = useSetting()
    return await OpenAiTranslateInstance.translate(text, outputLang, inputLang, {
      endpoint: setting.auto_i18n_openai_endpoint,
      apiKey: setting.auto_i18n_openai_api_key,
      model: setting.auto_i18n_openai_model,
      apiType: setting.auto_i18n_openai_api_type,
      reasoningEffort: setting.auto_i18n_openai_reasoning_effort
    })
  } else throw new Error('Invalid service name')
}

export async function getTranslation(
  mtServiceName: MtServiceName,
  inputText: string | Nullable,
  outputLang: string,
  inputLang: string = 'auto'
) {
  if (inputText === null || inputText === undefined) return ''
  const text = String(inputText)
  if (!text.trim()) return ''

  const key = buildMtCacheKey(mtServiceName, inputLang, outputLang, text)
  let pending = getMtCacheEntry(key)
  if (!pending) {
    pending = translateViaService(mtServiceName, text, outputLang, inputLang)
    setMtCacheEntry(key, pending)
    // Failed translations resolve to '' (and Google's blank-response path
    // yields the literal 'null' sentinel) — evict so a later request retries.
    pending
      .then((result) => {
        if (!result || result === 'null') evictMtCacheEntry(key)
      })
      .catch(() => evictMtCacheEntry(key))
  }
  return pending
}

export async function getDialogueMtTranslation(
  mtServiceName: MtServiceName,
  oriNameText: string | Nullable,
  oriNicknameText: string | Nullable,
  oriDialogueText: string | Nullable,
  outputLang: string = 'auto'
) {
  let textName: string, textNickname: string, textDialogue: string

  if (oriNameText) {
    textName = await getTranslation(mtServiceName, oriNameText, outputLang)
  } else {
    textName = ''
  }
  if (oriNicknameText) {
    textNickname = await getTranslation(mtServiceName, oriNicknameText, outputLang)
  } else {
    textNickname = ''
  }
  if (oriDialogueText) {
    textDialogue = await getTranslation(mtServiceName, oriDialogueText, outputLang)
  } else {
    textDialogue = ''
  }

  return { name: textName, nickname: textNickname, dialogue: textDialogue }
}

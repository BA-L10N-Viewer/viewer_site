import { GoogleTranslateInstance } from '@/tool/translate/GoogleTranslate'
import { OpenAiTranslateInstance } from '@/tool/translate/OpenAiTranslate'
import { useSetting } from '@/stores/setting'
import type { Nullable } from '@/types/CommonType'

export type MtServiceName = 'google' | 'openai'

export async function getTranslation(
  mtServiceName: MtServiceName,
  inputText: string | Nullable,
  outputLang: string,
  inputLang: string = 'auto'
) {
  if (mtServiceName === 'google') {
    const resp = await GoogleTranslateInstance.translate(inputText, outputLang, inputLang)
    return GoogleTranslateInstance.concatTranslation(resp)
  } else if (mtServiceName === 'openai') {
    const setting = useSetting()
    return await OpenAiTranslateInstance.translate(inputText, outputLang, inputLang, {
      endpoint: setting.auto_i18n_openai_endpoint,
      apiKey: setting.auto_i18n_openai_api_key,
      model: setting.auto_i18n_openai_model,
      apiType: setting.auto_i18n_openai_api_type,
      reasoningEffort: setting.auto_i18n_openai_reasoning_effort
    })
  } else throw new Error('Invalid service name')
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

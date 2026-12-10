import type { NexonL10nDataLang } from '@/types/OutsourcedData'
import type { MtCommand, MtTaskAction } from '@/stores/i18nTlControl'
import { clearMtTranslationCache } from '@/tool/translate/MtCache'
import { MAX_RETRY_DEPTH } from '@/tool/HttpRequest'
import type { InjectionKey, Ref } from 'vue'
import type { MlForMomotalk, MlForScenario } from '@/types/MachineTranslation'

export async function mtCommandWatchCallback(
  command: MtCommand | null,
  funcUpdate: (lang: NexonL10nDataLang) => Promise<void>,
  funcClear: (lang: NexonL10nDataLang) => void,
  markComplete: (lang: NexonL10nDataLang, action?: MtTaskAction) => void
) {
  if (!command) return
  try {
    if (command.action === 'translate') {
      await funcUpdate(command.lang)
    } else if (command.action === 'clear') {
      clearMtTranslationCache()
      funcClear(command.lang)
    }
  } finally {
    markComplete(command.lang, command.action)
  }
}

export abstract class BaseMtService<ResponseType> {
  constructor(
    public baseurl: string,
    public timeout: number = 5000
  ) {}

  public abstract getUrl(
    inputLang: string,
    inputText: string,
    outputLang: string,
    withBaseurl: boolean
  ): string

  public abstract translate(
    inputText: string,
    outputLang: string,
    inputLang: string
  ): Promise<ResponseType>

  public abstract concatTranslation(response: ResponseType): string
}

export async function requestApi<ResponseType>(
  url: string,
  timeout: number,
  blankData: ResponseType,
  depth: number = MAX_RETRY_DEPTH
): Promise<ResponseType> {
  if (depth > MAX_RETRY_DEPTH) {
    return blankData
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeout)

  try {
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      return (await requestApi(url, timeout, blankData, depth + 1)) as ResponseType
    } else {
      return (await response.json()) as ResponseType
    }
  } catch (e) {
    console.error(`ML Service (${url}): ${e}`)
    return (await requestApi(url, timeout, blankData, depth + 1)) as ResponseType
  }
}

export const symbolForMomotalkMtData = Symbol('mt_data_for_momotalk') as InjectionKey<
  Ref<MlForMomotalk>
>
export const symbolForMomotalkEntryPos = Symbol('mmt_entry_pos') as InjectionKey<number>
export const symbolForMomotalkEntryDialoguePos = Symbol(
  'mmt_entry_dialogue_pos'
) as InjectionKey<number>
export const symbolForScenarioMtData = Symbol('mt_data_for_scenario') as InjectionKey<
  Ref<MlForScenario>
>
export const symbolForMtProgressBool = Symbol('mt_progress_boolean') as InjectionKey<Ref<boolean>>

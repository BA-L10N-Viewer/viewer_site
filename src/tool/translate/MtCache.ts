/* Translation memo cache shared by MtDispatcher (read/write) and MtUtils
 * (wipe on 'clear'). Kept in a dependency-free module so that importing it
 * from MtUtils does not create a require cycle through the service classes
 * (MtUtils -> MtDispatcher -> GoogleTranslate -> MtUtils). */
import { useSetting } from '@/stores/setting'
import type { MtServiceName } from '@/tool/translate/MtDispatcher'

/* Promise-sharing memo: dedupes repeated strings (speaker names, nicknames,
 * repeated lines) and collapses concurrent identical requests into one API call. */
const mtCache = new Map<string, Promise<string>>()

export function buildMtCacheKey(
  service: MtServiceName,
  inputLang: string,
  outputLang: string,
  text: string
) {
  // Include the model so switching OpenAI/Anthropic models automatically
  // bypasses stale entries; Google has no model segment.
  const model = service === 'openai' ? useSetting().auto_i18n_openai_model : ''
  return `${service}|${model}|${inputLang}|${outputLang}|${text}`
}

export function getMtCacheEntry(key: string) {
  return mtCache.get(key)
}

export function setMtCacheEntry(key: string, pending: Promise<string>) {
  mtCache.set(key, pending)
}

export function evictMtCacheEntry(key: string) {
  mtCache.delete(key)
}

export function clearMtTranslationCache() {
  mtCache.clear()
}

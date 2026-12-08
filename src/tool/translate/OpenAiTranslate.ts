import type { Nullable } from '@/types/CommonType'

export type LlmApiType = 'openai' | 'anthropic'
export type LlmReasoningEffort = 'omit' | 'low' | 'high'
export type OpenAiVendor = 'openrouter' | 'dashscope' | 'standard'

export type OpenAiConfig = {
  endpoint: string
  apiKey: string
  model: string
  apiType?: LlmApiType
  reasoningEffort?: LlmReasoningEffort
}

export type OpenAiConnectionTestResult = {
  ok: boolean
  latencyMs: number
  resolvedUrl?: string
  message: string
}

type OpenAiChatCompletionChoice = {
  message?: {
    content?: string | Array<{ type?: string; text?: string }> | null
  }
}

type OpenAiChatCompletionResponse = {
  choices?: OpenAiChatCompletionChoice[]
  error?: {
    message?: string
  }
  message?: string
}

type AnthropicContentBlock = {
  type?: string
  text?: string
}

type AnthropicMessagesResponse = {
  content?: AnthropicContentBlock[]
  error?: {
    message?: string
  }
  message?: string
}

const LANG_NAME_MAP: Record<string, string> = {
  en: 'English',
  ja: 'Japanese',
  ko: 'Korean',
  th: 'Thai',
  'zh-CN': 'Simplified Chinese (zh-CN)',
  'zh-TW': 'Traditional Chinese (zh-TW)',
  fr: 'French',
  de: 'German',
  it: 'Italian',
  ru: 'Russian',
  pt: 'Portuguese',
  vi: 'Vietnamese',
  'pt-PT': 'European Portuguese (pt-PT)'
}

const DEFAULT_TIMEOUT_MS = 30000
const TEST_TIMEOUT_MS = 15000
const MAX_RETRIES = 2
const ANTHROPIC_API_VERSION = '2023-06-01'
const ANTHROPIC_TRANSLATE_MAX_TOKENS = 4096
const ANTHROPIC_TEST_MAX_TOKENS = 1024

export function normalizeEndpointUrl(rawEndpoint: string, apiType: LlmApiType = 'openai'): string {
  const trimmed = rawEndpoint.trim()
  if (!trimmed) {
    throw new Error('API endpoint is empty')
  }

  const url = new URL(trimmed)
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('API endpoint must use http:// or https://')
  }

  const cleanPath = url.pathname.replace(/\/+$/, '')

  if (apiType === 'anthropic') {
    if (/\/messages$/i.test(cleanPath)) {
      url.pathname = cleanPath
    } else if (cleanPath === '' || cleanPath === '/') {
      url.pathname = '/v1/messages'
    } else {
      url.pathname = `${cleanPath}/messages`
    }
  } else {
    if (/\/chat\/completions$/i.test(cleanPath)) {
      url.pathname = cleanPath
    } else if (cleanPath === '' || cleanPath === '/') {
      url.pathname = '/v1/chat/completions'
    } else {
      url.pathname = `${cleanPath}/chat/completions`
    }
  }

  return url.toString()
}

export function normalizeChatCompletionsUrl(rawEndpoint: string): string {
  return normalizeEndpointUrl(rawEndpoint, 'openai')
}

export function detectApiTypeFromUrl(rawEndpoint: string): LlmApiType | null {
  const trimmed = rawEndpoint.trim()
  if (!trimmed) return null

  try {
    const url = new URL(trimmed)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null

    const hostname = url.hostname.toLowerCase()
    const cleanPath = url.pathname.replace(/\/+$/, '').toLowerCase()

    if (
      hostname === 'anthropic.com' ||
      hostname.endsWith('.anthropic.com') ||
      /\/messages$/i.test(cleanPath) ||
      /(^|\/)anthropic(\/|$)/i.test(cleanPath)
    ) {
      return 'anthropic'
    }

    return 'openai'
  } catch {
    return null
  }
}

export function detectOpenAiVendor(resolvedUrl: string): OpenAiVendor {
  try {
    const hostname = new URL(resolvedUrl).hostname.toLowerCase()
    if (hostname === 'openrouter.ai' || hostname.endsWith('.openrouter.ai')) {
      return 'openrouter'
    }
    if (hostname.includes('dashscope') && hostname.endsWith('.aliyuncs.com')) {
      return 'dashscope'
    }
  } catch {
    // Fall through to standard
  }
  return 'standard'
}

function buildHeaders(apiKey: string, apiType: LlmApiType): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  }
  const trimmedKey = apiKey.trim()

  if (apiType === 'anthropic') {
    headers['anthropic-version'] = ANTHROPIC_API_VERSION
    headers['anthropic-dangerous-direct-browser-access'] = 'true'
    if (trimmedKey) {
      headers['x-api-key'] = trimmedKey
    }
  } else if (trimmedKey) {
    headers['Authorization'] = `Bearer ${trimmedKey}`
  }

  return headers
}

function applyOpenAiReasoningEffort(
  payload: Record<string, unknown>,
  vendor: OpenAiVendor,
  effort: LlmReasoningEffort
) {
  if (effort === 'omit') return

  switch (vendor) {
    case 'openrouter':
      payload.reasoning = { effort }
      break
    case 'dashscope':
      payload.enable_thinking = true
      payload.thinking_budget = effort === 'high' ? 8192 : 1024
      break
    default:
      payload.reasoning_effort = effort
      break
  }
}

function buildRequestBody(options: {
  apiType: LlmApiType
  resolvedUrl: string
  model: string
  systemPrompt?: string
  userContent: string
  effort: LlmReasoningEffort
  anthropicMaxTokens: number
}): string {
  const { apiType, resolvedUrl, model, systemPrompt, userContent, effort, anthropicMaxTokens } =
    options

  if (apiType === 'anthropic') {
    const payload: Record<string, unknown> = {
      model,
      max_tokens: anthropicMaxTokens,
      messages: [{ role: 'user', content: userContent }]
    }
    if (systemPrompt) {
      payload.system = systemPrompt
    }
    if (effort !== 'omit') {
      payload.thinking = { type: 'adaptive' }
      payload.output_config = { effort }
    }
    return JSON.stringify(payload)
  }

  const messages: Array<{ role: 'system' | 'user'; content: string }> = []
  if (systemPrompt) {
    messages.push({ role: 'system', content: systemPrompt })
  }
  messages.push({ role: 'user', content: userContent })

  const payload: Record<string, unknown> = {
    model,
    messages
  }

  const vendor = detectOpenAiVendor(resolvedUrl)
  applyOpenAiReasoningEffort(payload, vendor, effort)

  return JSON.stringify(payload)
}

function stripInlineThinkTags(text: string): string {
  return text.replace(/<think>[\s\S]*?<\/think>\s*/gi, '').trim()
}

function extractOpenAiContent(data: OpenAiChatCompletionResponse): string {
  const content = data.choices?.[0]?.message?.content
  if (typeof content === 'string') {
    return stripInlineThinkTags(content)
  }
  if (Array.isArray(content)) {
    const joined = content
      .map((part) => (typeof part?.text === 'string' ? part.text : ''))
      .join('')
    return stripInlineThinkTags(joined)
  }
  return ''
}

function extractAnthropicContent(data: AnthropicMessagesResponse): string {
  if (!Array.isArray(data.content)) return ''
  return data.content
    .filter((block) => block?.type === 'text' && typeof block.text === 'string')
    .map((block) => block.text as string)
    .join('')
    .trim()
}

function extractErrorMessage(data: unknown, fallback: string): string {
  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>
    if (obj.error && typeof obj.error === 'object') {
      const errMsg = (obj.error as Record<string, unknown>).message
      if (typeof errMsg === 'string' && errMsg.trim()) return errMsg.trim()
    }
    if (typeof obj.message === 'string' && obj.message.trim()) {
      return obj.message.trim()
    }
  }
  return fallback
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

class MtOpenAiTranslate {
  async translate(
    inputText: string | Nullable,
    outputLang: string,
    inputLang: string = 'auto',
    config: OpenAiConfig
  ): Promise<string> {
    if (inputText === null || inputText === undefined) return ''
    const text = String(inputText)
    if (!text.trim()) return ''

    const apiType: LlmApiType = config.apiType === 'anthropic' ? 'anthropic' : 'openai'
    const effort: LlmReasoningEffort = config.reasoningEffort ?? 'low'
    const model = config.model.trim()
    if (!config.endpoint.trim() || !model) {
      console.error('LLM ML Service: endpoint or model is not configured.')
      return ''
    }

    let url: string
    try {
      url = normalizeEndpointUrl(config.endpoint, apiType)
    } catch (e) {
      console.error(`LLM ML Service: invalid endpoint (${e})`)
      return ''
    }

    const targetLangName = LANG_NAME_MAP[outputLang] ?? outputLang
    const sourceClause =
      inputLang && inputLang !== 'auto'
        ? ` from ${LANG_NAME_MAP[inputLang] ?? inputLang}`
        : ''

    const systemPrompt =
      `You are a translator for the game Blue Archive. Translate the user's text${sourceClause} into ${targetLangName}. ` +
      'Preserve any inline formatting, line breaks, or tags if present. ' +
      'Output only the translated text without explanations, quotes, or extra commentary.'

    const body = buildRequestBody({
      apiType,
      resolvedUrl: url,
      model,
      systemPrompt,
      userContent: text,
      effort,
      anthropicMaxTokens: ANTHROPIC_TRANSLATE_MAX_TOKENS
    })

    const headers = buildHeaders(config.apiKey, apiType)

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS)

      try {
        const response = await fetch(url, {
          method: 'POST',
          headers,
          body,
          signal: controller.signal
        })

        clearTimeout(timeoutId)

        if (!response.ok) {
          const isRetryable = response.status === 429 || response.status >= 500
          if (isRetryable && attempt < MAX_RETRIES) {
            await sleep(600 * (attempt + 1))
            continue
          }
          const errText = await response.text().catch(() => '')
          console.error(
            `LLM ML Service (${url}) HTTP ${response.status}: ${errText.slice(0, 200)}`
          )
          return ''
        }

        const data = await response.json()
        return apiType === 'anthropic'
          ? extractAnthropicContent(data as AnthropicMessagesResponse)
          : extractOpenAiContent(data as OpenAiChatCompletionResponse)
      } catch (e) {
        clearTimeout(timeoutId)
        if (attempt < MAX_RETRIES) {
          await sleep(600 * (attempt + 1))
          continue
        }
        console.error(`LLM ML Service (${url}): ${e}`)
        return ''
      }
    }

    return ''
  }

  async testConnection(config: OpenAiConfig): Promise<OpenAiConnectionTestResult> {
    const start = performance.now()
    const apiType: LlmApiType = config.apiType === 'anthropic' ? 'anthropic' : 'openai'
    const effort: LlmReasoningEffort = config.reasoningEffort ?? 'low'
    const model = config.model.trim()

    let url: string
    try {
      url = normalizeEndpointUrl(config.endpoint, apiType)
    } catch (e) {
      return {
        ok: false,
        latencyMs: Math.round(performance.now() - start),
        message: e instanceof Error ? e.message : String(e)
      }
    }

    if (!model) {
      return {
        ok: false,
        latencyMs: Math.round(performance.now() - start),
        resolvedUrl: url,
        message: 'Model name is empty'
      }
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), TEST_TIMEOUT_MS)

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: buildHeaders(config.apiKey, apiType),
        body: buildRequestBody({
          apiType,
          resolvedUrl: url,
          model,
          userContent: 'Reply with OK.',
          effort,
          anthropicMaxTokens: ANTHROPIC_TEST_MAX_TOKENS
        }),
        signal: controller.signal
      })

      clearTimeout(timeoutId)
      const latencyMs = Math.round(performance.now() - start)

      const rawText = await response.text()
      let parsed: unknown = null
      try {
        parsed = JSON.parse(rawText)
      } catch {
        // Non-JSON response
      }

      if (!response.ok) {
        const fallback = `HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ''}`
        return {
          ok: false,
          latencyMs,
          resolvedUrl: url,
          message: extractErrorMessage(parsed, rawText.slice(0, 200) || fallback)
        }
      }

      if (apiType === 'anthropic') {
        const anthropicData = parsed as AnthropicMessagesResponse | null
        if (!anthropicData || !Array.isArray(anthropicData.content)) {
          return {
            ok: false,
            latencyMs,
            resolvedUrl: url,
            message: 'Unexpected response format (missing content array)'
          }
        }
        const reply = extractAnthropicContent(anthropicData)
        return {
          ok: true,
          latencyMs,
          resolvedUrl: url,
          message: reply || 'OK'
        }
      }

      const openAiData = parsed as OpenAiChatCompletionResponse | null
      if (!openAiData || !Array.isArray(openAiData.choices)) {
        return {
          ok: false,
          latencyMs,
          resolvedUrl: url,
          message: 'Unexpected response format (missing choices array)'
        }
      }

      const reply = extractOpenAiContent(openAiData)
      return {
        ok: true,
        latencyMs,
        resolvedUrl: url,
        message: reply || 'OK'
      }
    } catch (e) {
      clearTimeout(timeoutId)
      const latencyMs = Math.round(performance.now() - start)
      const msg =
        e instanceof DOMException && e.name === 'AbortError'
          ? `Request timed out after ${TEST_TIMEOUT_MS / 1000}s`
          : e instanceof Error
            ? e.message
            : String(e)
      return {
        ok: false,
        latencyMs,
        resolvedUrl: url,
        message: msg
      }
    }
  }
}

export const OpenAiTranslateInstance = new MtOpenAiTranslate()

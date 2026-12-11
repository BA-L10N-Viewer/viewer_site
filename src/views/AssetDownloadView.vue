<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import PvButton from 'primevue/button'
import { useSetting } from '@/stores/setting'
import type { SiteUiLang } from '@/tool/Constant'
import { AppPageCategoryToI18nCode, changeAppPageTitle } from '@/tool/AppTitleChanger'
import { httpGetAsync } from '@/tool/HttpRequest'
import { formatDate } from '@/tool/Utils'

interface PageContent {
  pageTitle: string
  pageSubtitle: string
  directCardTitle: string
  directCardDesc: string
  loadingText: string
  errorText: string
  retryBtn: string
  metaUpdatedLabel: string
  metaTimestampLabel: string
  metaFilenameLabel: string
  downloadBtn: string
  copyBtn: string
  copiedBtn: string
  cacheTip: string
  stepsCardTitle: string
  stepsCardDesc: string
  step1Prefix: string
  step1Suffix: string
  step2Prefix: string
  step2Code: string
  step2Suffix: string
  step3Prefix: string
  step3Placeholder: string
  currentValueLabel: string
  copyStepsForAiBtn: string
  copiedStepsForAiBtn: string
  aiAgentPrompt: string
}

const CONTENT_BY_LANG: Record<SiteUiLang, PageContent> = {
  en: {
    pageTitle: 'Asset Download',
    pageSubtitle: 'Download the latest packaged JSON data archive used by BA L10N Viewer.',
    directCardTitle: 'Direct Download',
    directCardDesc:
      'Automatically fetches the latest data timestamp and generates the direct download link for the full JSON data package (.7z).',
    loadingText: 'Fetching latest data version...',
    errorText: 'Failed to load MODIFIED.txt. Please retry or follow the manual steps below.',
    retryBtn: 'Retry',
    metaUpdatedLabel: 'Data Updated',
    metaTimestampLabel: 'Timestamp (floored)',
    metaFilenameLabel: 'Archive URL',
    downloadBtn: 'Download Archive (.7z)',
    copyBtn: 'Copy URL',
    copiedBtn: 'Copied',
    cacheTip:
      "Tip: If you can't download the .7z file just yet, it might indicate a cache issue; in that case, wait for at least 3 minutes before retrying.",
    stepsCardTitle: 'Detailed Download Steps',
    stepsCardDesc:
      'If you want to download manually or automate downloads in a script, infer the archive URL with the following steps:',
    step1Prefix: 'Fetch ',
    step1Suffix: ' to get the last modified timestamp.',
    step2Prefix: 'Apply ',
    step2Code: 'Math.floor()',
    step2Suffix: ' to the timestamp (round down to an integer).',
    step3Prefix: 'Join the URL: ',
    step3Placeholder: '{step2_value}',
    currentValueLabel: 'Current value',
    copyStepsForAiBtn: 'Copy Steps for AI Agents',
    copiedStepsForAiBtn: 'Copied',
    aiAgentPrompt: [
      'Download the latest BA L10N Viewer JSON data archive by following these steps:',
      '1. Fetch https://ba-l10n-r2.cnfast.top/data/MODIFIED.txt to get the last modified Unix timestamp.',
      '2. Apply Math.floor() to the timestamp (round down to an integer).',
      '3. Construct the download URL: https://ba-l10n-r2.cnfast.top/data/ALL_DATA_JSON_{step2_value}.7z and download the .7z archive.',
      "Note: If you can't download the .7z file just yet, it might indicate a cache issue; in that case, wait for at least 3 minutes before retrying."
    ].join('\n')
  },
  zh_CN: {
    pageTitle: '资源下载',
    pageSubtitle: '下载 BA L10N Viewer 使用的最新完整 JSON 数据包。',
    directCardTitle: '直接下载',
    directCardDesc:
      '自动获取最新数据时间戳并生成完整 JSON 数据压缩包（.7z）的直链下载链接。',
    loadingText: '正在获取最新数据版本……',
    errorText: '获取 MODIFIED.txt 失败，请重试或参考下方手动步骤获取下载链接。',
    retryBtn: '重试',
    metaUpdatedLabel: '数据更新时间',
    metaTimestampLabel: '时间戳（向下取整）',
    metaFilenameLabel: '下载地址',
    downloadBtn: '下载数据包 (.7z)',
    copyBtn: '复制链接',
    copiedBtn: '已复制',
    cacheTip:
      '提示：如果暂时无法下载 .7z 文件，可能是缓存尚未刷新所致；请等待至少 3 分钟后再重试。',
    stepsCardTitle: '详细下载步骤',
    stepsCardDesc: '如需手动获取或通过脚本自动下载，可按以下步骤拼接数据包地址：',
    step1Prefix: '访问 ',
    step1Suffix: ' 获取最后修改时间戳。',
    step2Prefix: '对时间戳执行 ',
    step2Code: 'Math.floor()',
    step2Suffix: ' 向下取整。',
    step3Prefix: '拼接 URL：',
    step3Placeholder: '{第二步的值}',
    currentValueLabel: '当前值',
    copyStepsForAiBtn: '复制步骤给 AI Agent',
    copiedStepsForAiBtn: '已复制',
    aiAgentPrompt: [
      '请按以下步骤下载最新的 BA L10N Viewer JSON 数据包：',
      '1. 访问 https://ba-l10n-r2.cnfast.top/data/MODIFIED.txt 获取最后修改时间戳。',
      '2. 对时间戳执行 Math.floor() 向下取整为整数。',
      '3. 拼接下载 URL：https://ba-l10n-r2.cnfast.top/data/ALL_DATA_JSON_{第二步的值}.7z 并下载该 .7z 压缩包。',
      '提示：如果暂时无法下载 .7z 文件，可能是缓存问题所致；请等待至少 3 分钟后再重试。'
    ].join('\n')
  },
  zh_TW: {
    pageTitle: '資源下載',
    pageSubtitle: '下載 BA L10N Viewer 使用的最新完整 JSON 資料包。',
    directCardTitle: '直接下載',
    directCardDesc:
      '自動取得最新資料時間戳並產生完整 JSON 資料壓縮檔（.7z）的直連下載連結。',
    loadingText: '正在取得最新資料版本……',
    errorText: '取得 MODIFIED.txt 失敗，請重試或參考下方手動步驟取得下載連結。',
    retryBtn: '重試',
    metaUpdatedLabel: '資料更新時間',
    metaTimestampLabel: '時間戳（無條件捨去）',
    metaFilenameLabel: '下載位址',
    downloadBtn: '下載資料包 (.7z)',
    copyBtn: '複製連結',
    copiedBtn: '已複製',
    cacheTip:
      '提示：如果暫時無法下載 .7z 檔案，可能是快取尚未重新整理所致；請等待至少 3 分鐘後再重試。',
    stepsCardTitle: '詳細下載步驟',
    stepsCardDesc: '如需手動取得或透過腳本自動下載，可依下列步驟組合資料包網址：',
    step1Prefix: '造訪 ',
    step1Suffix: ' 取得最後修改時間戳。',
    step2Prefix: '對時間戳執行 ',
    step2Code: 'Math.floor()',
    step2Suffix: ' 無條件捨去為整數。',
    step3Prefix: '組合 URL：',
    step3Placeholder: '{第二步的值}',
    currentValueLabel: '目前值',
    copyStepsForAiBtn: '複製步驟給 AI Agent',
    copiedStepsForAiBtn: '已複製',
    aiAgentPrompt: [
      '請依下列步驟下載最新的 BA L10N Viewer JSON 資料包：',
      '1. 造訪 https://ba-l10n-r2.cnfast.top/data/MODIFIED.txt 取得最後修改時間戳。',
      '2. 對時間戳執行 Math.floor() 無條件捨去為整數。',
      '3. 組合下載 URL：https://ba-l10n-r2.cnfast.top/data/ALL_DATA_JSON_{第二步的值}.7z 並下載該 .7z 壓縮檔。',
      '提示：如果暫時無法下載 .7z 檔案，可能是快取問題所致；請等待至少 3 分鐘後再重試。'
    ].join('\n')
  }
}

const MODIFIED_URL = 'https://ba-l10n-r2.cnfast.top/data/MODIFIED.txt'
const ARCHIVE_URL_PREFIX = 'https://ba-l10n-r2.cnfast.top/data/ALL_DATA_JSON_'
const ARCHIVE_URL_SUFFIX = '.7z'

const setting = useSetting()
const i18n = useI18n()

const content = ref<PageContent>(CONTENT_BY_LANG[setting.ui_lang] ?? CONTENT_BY_LANG.en)

const isLoading = ref(true)
const hasError = ref(false)
const rawTimestampText = ref('')
const flooredTimestamp = ref<number | null>(null)
const copied = ref(false)
let copiedTimer: ReturnType<typeof setTimeout> | null = null
const copiedSteps = ref(false)
let copiedStepsTimer: ReturnType<typeof setTimeout> | null = null

const downloadUrl = computed(() =>
  flooredTimestamp.value !== null
    ? `${ARCHIVE_URL_PREFIX}${flooredTimestamp.value}${ARCHIVE_URL_SUFFIX}`
    : ''
)

const browserTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''

function formatUtcOffset(date: Date): string {
  const offsetMinutes = -date.getTimezoneOffset()
  const sign = offsetMinutes >= 0 ? '+' : '-'
  const absMinutes = Math.abs(offsetMinutes)
  const hours = String(Math.floor(absMinutes / 60)).padStart(2, '0')
  const minutes = String(absMinutes % 60).padStart(2, '0')
  return `UTC${sign}${hours}:${minutes}`
}

const formattedUpdateTime = computed(() => {
  const num = Number(rawTimestampText.value)
  if (!rawTimestampText.value || !Number.isFinite(num) || num <= 0) return '—'
  const date = new Date(num * 1000)
  const localStr = formatDate(date, 'local')
  const offset = formatUtcOffset(date)
  return browserTimeZone ? `${localStr} (${browserTimeZone}, ${offset})` : `${localStr} (${offset})`
})

async function fetchLatestTimestamp() {
  isLoading.value = true
  hasError.value = false
  try {
    const text = (await httpGetAsync('/data/MODIFIED.txt')).trim()
    const num = Number(text)
    if (text && Number.isFinite(num) && num > 0) {
      rawTimestampText.value = text
      flooredTimestamp.value = Math.floor(num)
    } else {
      hasError.value = true
    }
  } catch {
    hasError.value = true
  } finally {
    isLoading.value = false
  }
}

async function copyDownloadUrl() {
  if (!downloadUrl.value) return
  try {
    await navigator.clipboard.writeText(downloadUrl.value)
    copied.value = true
    if (copiedTimer) clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    // Clipboard API may be unavailable in non-secure contexts
  }
}

async function copyStepsForAi() {
  try {
    await navigator.clipboard.writeText(content.value.aiAgentPrompt)
    copiedSteps.value = true
    if (copiedStepsTimer) clearTimeout(copiedStepsTimer)
    copiedStepsTimer = setTimeout(() => {
      copiedSteps.value = false
    }, 2000)
  } catch {
    // Clipboard API may be unavailable in non-secure contexts
  }
}

onMounted(() => {
  watch(
    () => setting.ui_lang,
    (newLang) => {
      content.value = CONTENT_BY_LANG[newLang] ?? CONTENT_BY_LANG.en
      changeAppPageTitle(i18n.t(AppPageCategoryToI18nCode['asset_download']))
    },
    { immediate: true }
  )
  fetchLatestTimestamp()
})
</script>

<template>
  <div class="asset-download-page">
    <header class="page-header">
      <h1 class="page-title">{{ content.pageTitle }}</h1>
      <p class="page-subtitle">{{ content.pageSubtitle }}</p>
    </header>

    <div class="card-stack">
      <!-- Card 1: Direct Download -->
      <section class="surface download-card">
        <div class="card-heading">
          <span class="pi pi-download card-icon" aria-hidden="true" />
          <h2 class="card-title">{{ content.directCardTitle }}</h2>
        </div>
        <p class="card-desc">{{ content.directCardDesc }}</p>

        <div v-if="isLoading" class="status-row">
          <span class="pi pi-spin pi-spinner" aria-hidden="true" />
          <span>{{ content.loadingText }}</span>
        </div>

        <div v-else-if="hasError" class="error-box">
          <p class="error-text">
            <span class="pi pi-exclamation-triangle" aria-hidden="true" />
            <span>{{ content.errorText }}</span>
          </p>
          <PvButton
            :label="content.retryBtn"
            icon="pi pi-refresh"
            severity="secondary"
            outlined
            size="small"
            @click="fetchLatestTimestamp"
          />
        </div>

        <div v-else class="direct-ready">
          <dl class="meta-grid">
            <div class="meta-item">
              <dt>{{ content.metaUpdatedLabel }}</dt>
              <dd>{{ formattedUpdateTime }}</dd>
            </div>
            <div class="meta-item">
              <dt>{{ content.metaTimestampLabel }}</dt>
              <dd>
                <code class="inline-code">{{ flooredTimestamp }}</code>
              </dd>
            </div>
            <div class="meta-item meta-item-full">
              <dt>{{ content.metaFilenameLabel }}</dt>
              <dd>
                <code class="url-code">{{ downloadUrl }}</code>
              </dd>
            </div>
          </dl>

          <div class="action-row">
            <a
              :href="downloadUrl"
              target="_blank"
              rel="noopener"
              class="download-btn-link"
            >
              <PvButton :label="content.downloadBtn" icon="pi pi-download" />
            </a>
            <PvButton
              :label="copied ? content.copiedBtn : content.copyBtn"
              :icon="copied ? 'pi pi-check' : 'pi pi-copy'"
              severity="secondary"
              outlined
              @click="copyDownloadUrl"
            />
          </div>

          <p class="cache-tip">
            <span class="pi pi-info-circle cache-tip-icon" aria-hidden="true" />
            <span>{{ content.cacheTip }}</span>
          </p>
        </div>
      </section>

      <!-- Card 2: Detailed Download Steps -->
      <section class="surface download-card">
        <div class="card-heading">
          <span class="pi pi-list card-icon" aria-hidden="true" />
          <h2 class="card-title">{{ content.stepsCardTitle }}</h2>
        </div>
        <p class="card-desc">{{ content.stepsCardDesc }}</p>

        <ol class="step-list">
          <li class="step-item">
            <div class="step-text">
              {{ content.step1Prefix
              }}<a :href="MODIFIED_URL" target="_blank" rel="noopener" class="break-url">{{
                MODIFIED_URL
              }}</a
              >{{ content.step1Suffix }}
            </div>
            <div v-if="rawTimestampText" class="step-example">
              <span class="step-example-label">{{ content.currentValueLabel }}:</span>
              <code class="inline-code">{{ rawTimestampText }}</code>
            </div>
          </li>

          <li class="step-item">
            <div class="step-text">
              {{ content.step2Prefix }}<code class="inline-code">{{ content.step2Code }}</code
              >{{ content.step2Suffix }}
            </div>
            <div v-if="flooredTimestamp !== null" class="step-example">
              <span class="step-example-label">{{ content.currentValueLabel }}:</span>
              <code class="inline-code">{{ flooredTimestamp }}</code>
            </div>
          </li>

          <li class="step-item">
            <div class="step-text">
              {{ content.step3Prefix
              }}<code class="inline-code break-url"
                >{{ ARCHIVE_URL_PREFIX }}{{ content.step3Placeholder }}{{ ARCHIVE_URL_SUFFIX }}</code
              >
            </div>
            <div v-if="downloadUrl" class="step-example">
              <span class="step-example-label">{{ content.currentValueLabel }}:</span>
              <a :href="downloadUrl" target="_blank" rel="noopener" class="break-url">
                <code class="inline-code">{{ downloadUrl }}</code>
              </a>
            </div>
          </li>
        </ol>

        <div class="action-row steps-action-row">
          <PvButton
            :label="copiedSteps ? content.copiedStepsForAiBtn : content.copyStepsForAiBtn"
            :icon="copiedSteps ? 'pi pi-check' : 'pi pi-copy'"
            severity="secondary"
            outlined
            @click="copyStepsForAi"
          />
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.asset-download-page {
  width: 100%;
  max-width: 64rem;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 1.25rem;
}

.card-stack {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
}

.download-card {
  width: 100%;
  padding: 1.5rem;
}

.card-heading {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  margin-bottom: 0.5rem;
}

.card-icon {
  font-size: 1.15rem;
  color: var(--p-primary-500);
}

.card-title {
  font-size: 1.125rem;
  font-weight: 600;
  margin: 0;
}

.card-desc {
  color: var(--text-muted);
  font-size: 0.9375rem;
  line-height: 1.6;
  margin: 0 0 1.25rem;
}

.status-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--text-muted);
  font-size: 0.9375rem;
  padding: 0.75rem 0;
}

.error-box {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.875rem 1rem;
  border-radius: var(--radius-md);
  background: var(--surface-muted);
  border: 1px solid var(--border-color);
}

.error-text {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  color: var(--accent-red);
  font-size: 0.9375rem;
}

.direct-ready {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.meta-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem 1rem;
  margin: 0;
  padding: 1rem;
  background: var(--surface-muted);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
}

.meta-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 0;
}

.meta-item-full {
  grid-column: 1 / -1;
}

.meta-item dt {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--text-muted);
}

.meta-item dd {
  margin: 0;
  font-size: 0.9375rem;
  color: var(--text-strong);
  word-break: break-all;
}

.action-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
}

.steps-action-row {
  margin-top: 1.25rem;
}

.download-btn-link:hover {
  text-decoration: none;
}

.cache-tip {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  margin: 0;
  color: var(--text-muted);
  font-size: 0.875rem;
  line-height: 1.55;
}

.cache-tip-icon {
  margin-top: 0.2rem;
  flex: none;
  color: var(--p-primary-500);
}

.inline-code,
.url-code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.875rem;
  padding: 0.125rem 0.375rem;
  border-radius: var(--radius-sm);
  background: var(--surface-muted);
  border: 1px solid var(--border-color);
  color: var(--text-strong);
}

.url-code {
  display: inline-block;
  background: var(--surface-card);
  word-break: break-all;
}

.step-list {
  list-style: decimal;
  padding-left: 1.5rem;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
}

.step-item {
  line-height: 1.65;
  font-size: 0.9375rem;
  color: var(--text-color);
}

.step-text {
  word-break: break-word;
}

.step-example {
  margin-top: 0.375rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.875rem;
}

.step-example-label {
  color: var(--text-muted);
}

.break-url {
  word-break: break-all;
}

@media (max-width: 640px) {
  .download-card {
    padding: 1.125rem;
  }

  .meta-grid {
    grid-template-columns: 1fr;
  }
}
</style>

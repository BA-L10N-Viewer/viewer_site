<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { formatDate } from '@/tool/Utils'
import { getStaticCdnBasepath, httpGetAsync } from '@/tool/HttpRequest'

const router = useRouter()

const dataUpdateTime = ref<number | null>(null)
const dataUpdateRawTimestamp = ref('')
const siteUpdatedTime = ref<number | null>(null)
const siteCommitHash = ref('')

defineProps({
  verbose: {
    type: Boolean,
    required: true
  }
})

const dataUpdateTimeString = computed(() =>
  dataUpdateTime.value && Number.isFinite(dataUpdateTime.value)
    ? formatDate(new Date(dataUpdateTime.value), 'local')
    : '—'
)
const siteUpdatedTimeString = computed(() =>
  siteUpdatedTime.value && Number.isFinite(siteUpdatedTime.value)
    ? formatDate(new Date(siteUpdatedTime.value), 'local')
    : '—'
)

onMounted(async () => {
  await Promise.allSettled([
    (async () => {
      const text = (await httpGetAsync(`/data/MODIFIED.txt`)).trim()
      const num = Number(text)
      if (text && Number.isFinite(num) && num > 0) {
        dataUpdateRawTimestamp.value = text
        dataUpdateTime.value = num * 1000
      }
    })(),
    (async () => {
      const ghCommit = JSON.parse(
        await httpGetAsync(
          `${getStaticCdnBasepath('ghapi')}/repos/BA-L10N-Viewer/viewer_site/commits/master`
        )
      )
      const ts = new Date(ghCommit['commit']['author']['date']).getTime()
      if (Number.isFinite(ts) && ts > 0) {
        siteUpdatedTime.value = ts
      }
      siteCommitHash.value = ghCommit['sha'] || ''
    })()
  ])
})
</script>

<template>
  <template v-if="verbose">
    <p>
      {{ $t('comp-data-version-data') }} - {{ dataUpdateTimeString }}
      <template v-if="dataUpdateRawTimestamp">
        (<span @dblclick="router.push('/asset_download')">{{ dataUpdateRawTimestamp }}</span
        >)
      </template>
    </p>
    <p>
      {{ $t('comp-data-version-site') }} - {{ siteUpdatedTimeString }}
      <template v-if="siteCommitHash">
        [<a
          :href="`https://github.com/BA-L10N-Viewer/viewer_site/commit/${siteCommitHash}`"
          target="_blank"
          rel="noopener"
          >{{ siteCommitHash.slice(0, 8) }}</a
        >]
      </template>
    </p>
  </template>
  <template v-else>
    <span
      >{{ $t('comp-data-version-info') }} - {{ dataUpdateTimeString.slice(0, 10) }} /
      {{ siteUpdatedTimeString.slice(0, 10) }}</span
    >
  </template>
</template>

<style scoped></style>

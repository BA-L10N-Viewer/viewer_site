<script setup lang="ts">
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { useSetting } from '@/stores/setting'
import { ref, watch } from 'vue'
import { menubarValue } from '@/tool/Constant'
import { useTheme } from '@/tool/Theme'

import { isFetching } from '@/tool/PreFetchedData'

import { useI18n } from 'vue-i18n'

import DynamicDialog from 'primevue/dynamicdialog'
import PvMenubar from 'primevue/menubar'
import PvButton from 'primevue/button'
import PvDialog from 'primevue/dialog'
import PvProgressBar from 'primevue/progressbar'
import SettingDialog from '@/components/setting/SettingDialog.vue'
import DataVersionDisplay from '@/components/DataVersionDisplay.vue'

const showForceLoad = ref(false)
const isForceLoad = ref(false)
setTimeout(() => {
  showForceLoad.value = true
}, 15000)

const setting = useSetting()
const route = useRoute()
const i18n = useI18n()

const theme = useTheme()
theme.apply()

const dialogSettingVisible = ref(false)
const currentYear = new Date().getFullYear()

const HTML_LANG: Record<string, string> = { en: 'en', zh_CN: 'zh-CN', zh_TW: 'zh-TW' }

watch(
  () => setting.ui_lang,
  (newValue) => {
    const htmlLang = HTML_LANG[newValue] ?? 'en'
    document.getElementsByTagName('body')[0].lang = htmlLang
    document.documentElement.lang = htmlLang
    i18n.locale.value = newValue
  },
  { immediate: true }
)

function isMenuGroupActive(item: any): boolean {
  if (!item?.items) return false
  return item.items.some((child: any) => child.route && route.path === child.route)
}
</script>

<template>
  <DynamicDialog />
  <template v-if="!isFetching || isForceLoad">
    <a href="#actual-body" class="skip-link">{{ i18n.t('nav-skip') }}</a>
    <Teleport to="body">
      <PvDialog
        v-model:visible="dialogSettingVisible"
        modal
        :header="i18n.t('navi-3')"
        :closable="true"
        :draggable="false"
        :dismissableMask="true"
        :style="{ width: '92%', maxWidth: '52rem' }"
      >
        <SettingDialog />
      </PvDialog>
    </Teleport>
    <Teleport to="body">
      <PvMenubar :model="menubarValue" class="app-header">
        <template #start>
          <RouterLink to="/" class="app-logo-link" aria-label="BALV">
            <img
              src="/assets/images/logo.png"
              id="app-top-navi-logo"
              class="brand-logo"
              alt="BALV"
            />
          </RouterLink>
        </template>
        <template #item="{ item, props, hasSubmenu }">
          <RouterLink
            v-if="item.route"
            v-slot="{ href, navigate, isExactActive }"
            :to="item.route"
            custom
          >
            <a
              :href="href"
              v-bind="props.action"
              :class="{ 'nav-active': isExactActive }"
              :aria-current="isExactActive ? 'page' : undefined"
              @click="navigate"
            >
              <span :class="item.icon" />
              <span>{{ $t(item.label as string) }}</span>
            </a>
          </RouterLink>
          <a
            v-else
            :href="item.url"
            :target="item.target"
            v-bind="props.action"
            :class="{ 'nav-active': isMenuGroupActive(item) }"
          >
            <span :class="item.icon" />
            <span>{{ $t(item.label as string) }}</span>
            <span v-if="hasSubmenu" class="pi pi-fw pi-angle-down" />
          </a>
        </template>
        <template #end>
          <div class="flex items-center gap-1">
            <PvButton
              text
              rounded
              severity="secondary"
              :aria-label="`${i18n.t('ui-theme-toggle')}: ${i18n.t('ui-theme-' + setting.ui_theme)}`"
              v-tooltip.bottom="
                `${i18n.t('ui-theme-label')}: ${i18n.t('ui-theme-' + setting.ui_theme)}`
              "
              @click="theme.cycle()"
            >
              <span :class="['pi', theme.icon.value]" />
            </PvButton>
            <PvButton
              text
              rounded
              severity="secondary"
              :aria-label="i18n.t('navi-3')"
              v-tooltip.bottom="i18n.t('navi-3')"
              @click="dialogSettingVisible = true"
            >
              <span class="pi pi-cog" />
            </PvButton>
          </div>
        </template>
      </PvMenubar>
    </Teleport>

    <div id="actual-body">
      <main>
        <span style="display: none">{{ ($i18n.locale = setting.ui_lang) }}</span>
        <RouterView v-slot="{ Component }">
          <Transition name="route" mode="out-in">
            <component :is="Component" />
          </Transition>
        </RouterView>
      </main>

      <footer class="app-footer">
        <div class="app-footer-row">
          <span>Copyright &copy; BALV 2024–{{ currentYear }} All rights reserved.</span>
          <span class="app-footer-sep">·</span>
          <span>
            {{ i18n.t('footer-disclaimer') }}
            <RouterLink to="/about">{{ i18n.t('footer-details') }}</RouterLink>
          </span>
        </div>
        <div class="app-footer-row">
          <span>
            Powered by
            <a href="https://python.org" target="_blank" rel="noopener">Python</a> and
            <a href="https://vuejs.org/" target="_blank" rel="noopener">Vue.js</a>, with CDN from
            <a href="https://aws.amazon.com/cloudfront/" target="_blank" rel="noopener"
              >AWS CloudFront</a
            >.
          </span>
          <span class="app-footer-sep">·</span>
          <DataVersionDisplay :verbose="false" />
        </div>
      </footer>
    </div>
  </template>
  <template v-else>
    <div class="loading-screen" role="status" aria-live="polite">
      <img src="/assets/images/logo.png" alt="BALV" class="loading-logo brand-logo" />
      <h1 class="loading-title">
        <span lang="en">Pre-Fetching data...</span>
        <span class="loading-title-zh" lang="zh-CN">预加载数据中……</span>
      </h1>
      <PvProgressBar mode="indeterminate" style="height: 4px; width: min(320px, 80vw)" />
      <p class="loading-sub">{{ i18n.t('loading-sub') }}</p>
      <PvButton v-if="showForceLoad" severity="secondary" outlined @click="isForceLoad = true">
        {{ $t('home-pre-fetch-button') }}
      </PvButton>
    </div>
  </template>
</template>

<style scoped>
.skip-link {
  position: fixed;
  left: 8px;
  top: -48px;
  z-index: 2000;
  padding: 8px 12px;
  background: var(--surface-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
}
.skip-link:focus {
  top: 8px;
}

.app-footer {
  margin-top: 3rem;
  padding: 1.5rem 0 2.5rem;
  border-top: 1px solid var(--border-color);
  color: var(--text-muted);
  font-size: 0.8125rem;
  line-height: 1.7;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.app-footer-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.5rem;
}
.app-footer-sep {
  opacity: 0.5;
}

.loading-screen {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 1rem;
  text-align: center;
}
.loading-logo {
  height: 64px;
  max-width: 80vw;
  object-fit: contain;
}
.loading-title {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0;
}
.loading-title-zh {
  font-size: 1rem;
  font-weight: 500;
  color: var(--text-muted);
}
.loading-sub {
  color: var(--text-muted);
  font-size: 0.875rem;
  margin: 0;
}
</style>

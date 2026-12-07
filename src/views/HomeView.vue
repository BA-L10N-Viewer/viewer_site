<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { AppPageCategoryToI18nCode, changeAppPageTitle } from '@/tool/AppTitleChanger'
import { useSetting } from '@/stores/setting'
import PvButton from 'primevue/button'

const setting = useSetting()
const { t } = useI18n()

const showCdnNotice = ref(true)

const features = [
  { to: '/search', icon: 'pi-book', title: 'navi-1-1', desc: 'home-feat-story-d' },
  { to: '/search/character', icon: 'pi-users', title: 'navi-1-2', desc: 'home-feat-char-d' },
  { to: '/faq', icon: 'pi-question-circle', title: 'navi-4', desc: 'home-p-2-1' },
  { to: '/about', icon: 'pi-info-circle', title: 'navi-2-1', desc: 'home-hero-sub' }
]

onMounted(() => {
  watch(
    () => setting.ui_lang,
    () => {
      changeAppPageTitle(t(AppPageCategoryToI18nCode['home']))
    },
    { immediate: true }
  )
})
</script>

<template>
  <div class="home">
    <section class="hero">
      <img src="/assets/images/logo.png" alt="BA L10N Viewer" class="hero-logo brand-logo" />
      <p class="hero-sub">{{ t('home-hero-sub') }}</p>
      <div class="hero-cta">
        <RouterLink to="/search">
          <PvButton :label="t('home-cta-search')" icon="pi pi-search" />
        </RouterLink>
        <RouterLink to="/search/character">
          <PvButton
            :label="t('home-cta-characters')"
            icon="pi pi-user"
            severity="secondary"
            outlined
          />
        </RouterLink>
      </div>
    </section>

    <aside v-if="showCdnNotice" class="notice surface" role="note">
      <span class="pi pi-globe notice-icon" aria-hidden="true" />
      <div class="notice-body">
        <strong>AWS CDN Info · {{ t('home-cdn-title') }}</strong>
        <p class="notice-line" lang="en">
          For <b>users in China Mainland</b>, visit the AWS-accelerated site at
          <a href="https://ba-l10n-aws.cnfast.top/">https://ba-l10n-aws.cnfast.top/</a> for a better
          experience.
        </p>
        <p class="notice-line" lang="zh-CN">
          <b>中国大陆地区用户</b>可访问本站的 AWS 加速版（<a href="https://ba-l10n-aws.cnfast.top/"
            >https://ba-l10n-aws.cnfast.top/</a
          >）以获得更好体验。
        </p>
      </div>
      <PvButton
        icon="pi pi-times"
        text
        rounded
        severity="secondary"
        size="small"
        :aria-label="t('home-dismiss')"
        @click="showCdnNotice = false"
      />
    </aside>

    <section class="feature-grid">
      <RouterLink v-for="f in features" :key="f.to" :to="f.to" class="feature surface">
        <span :class="['pi', f.icon, 'feature-icon']" aria-hidden="true" />
        <h2 class="feature-title">{{ t(f.title) }}</h2>
        <p class="feature-desc" v-html="t(f.desc)"></p>
      </RouterLink>
    </section>

    <section class="about-grid">
      <article class="surface prose-block">
        <h2>{{ t('home-h1-1') }}</h2>
        <p v-html="t('home-p-1-1')"></p>
        <p v-html="t('home-p-1-2')"></p>
        <p v-html="t('home-p-1-3')"></p>
      </article>
      <article class="surface prose-block">
        <h2>{{ t('home-h1-2') }}</h2>
        <p v-html="t('home-p-2-1')"></p>
        <p v-html="t('home-p-2-2')"></p>
        <p v-html="t('home-p-2-3')"></p>
      </article>
    </section>
  </div>
</template>

<style scoped>
.home {
  max-width: 64rem;
  margin: 0 auto;
}
.hero {
  text-align: center;
  padding: 2.5rem 0 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.hero-logo {
  height: clamp(3rem, 8vw, 4.25rem);
  max-width: 90vw;
  object-fit: contain;
  margin-bottom: 0.5rem;
}
.hero-sub {
  color: var(--text-muted);
  font-size: 1.0625rem;
  max-width: 38rem;
  margin: 0.75rem auto 1.5rem;
  line-height: 1.6;
}
.hero-cta {
  display: flex;
  gap: 0.75rem;
  justify-content: center;
  flex-wrap: wrap;
}
.hero-cta a:hover {
  text-decoration: none;
}

.notice {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.875rem 1rem;
  margin-bottom: 1.5rem;
  font-size: 0.875rem;
}
.notice-icon {
  color: var(--p-primary-500);
  margin-top: 0.2rem;
  flex: none;
}
.notice-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.notice-line {
  margin: 0;
  color: var(--text-muted);
  line-height: 1.55;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: 0.875rem;
  margin-bottom: 1.5rem;
}
.feature {
  padding: 1.25rem;
  color: inherit;
  transition:
    border-color 0.15s ease,
    transform 0.15s ease;
}
.feature:hover {
  text-decoration: none;
  border-color: var(--p-primary-500);
  transform: translateY(-2px);
}
.feature-icon {
  font-size: 1.2rem;
  color: var(--p-primary-500);
}
.feature-title {
  font-size: 1rem;
  font-weight: 600;
  margin: 0.75rem 0 0.25rem;
}
.feature-desc {
  color: var(--text-muted);
  font-size: 0.875rem;
  line-height: 1.55;
  margin: 0;
}

.about-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 0.875rem;
}
.prose-block {
  padding: 1.25rem 1.5rem;
  line-height: 1.7;
}
.prose-block h2 {
  font-size: 1.0625rem;
  margin: 0 0 0.5rem;
}
.prose-block p {
  margin: 0.5rem 0;
  font-size: 0.9375rem;
}
@media (max-width: 800px) {
  .about-grid {
    grid-template-columns: 1fr;
  }
  .hero {
    padding-top: 1.5rem;
  }
}
</style>

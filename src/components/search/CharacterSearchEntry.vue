<script setup lang="ts">
import { useSetting } from '@/stores/setting'
import { allLangcodeOfSchaleDbBySiteUiLang, CHAR_NPC_IMG_URL } from '@/tool/Constant'

import { computed, type PropType } from 'vue'
import { type SchaleDbL10nData } from '@/types/OutsourcedData'
import { getStaticCdnBasepath } from '@/tool/HttpRequest'

import PvTag from 'primevue/tag'
import NexonI18nDataOutput from '@/components/genetic/NexonI18nDataOutput.vue'

defineProps({
  char_id: {
    type: Number,
    required: true
  },
  family_name: {
    type: Object as PropType<SchaleDbL10nData>,
    required: true
  },
  name: {
    type: Object as PropType<SchaleDbL10nData>,
    required: true
  }
})

function getImgUrlById(charId: string | number) {
  const temp = String(charId)

  if (temp in CHAR_NPC_IMG_URL) return CHAR_NPC_IMG_URL[temp]
  else return `${getStaticCdnBasepath('schaledb')}/images/student/collection/${temp}.webp`
}
function isNpc(charId: string | number) {
  return String(charId) in CHAR_NPC_IMG_URL
}

const setting = useSetting()
const schaleDbLang = computed(() => allLangcodeOfSchaleDbBySiteUiLang[setting.ui_lang])
</script>

<template>
  <li class="char-card surface">
    <div class="char-head">
      <img
        class="icon-stu"
        :src="getImgUrlById(char_id)"
        loading="lazy"
        decoding="async"
        alt=""
      />
      <div class="char-meta">
        <span class="char-name">
          <NexonI18nDataOutput :data="name" :data-lang="schaleDbLang" />
        </span>
        <PvTag severity="secondary" class="char-id">{{ char_id }}</PvTag>
      </div>
    </div>
    <div class="char-actions">
      <template v-if="!isNpc(char_id)">
        <RouterLink :to="`/momotalk/${char_id}`" class="char-action">
          <span class="pi pi-comments" />
          <span>{{ $t('char-search-tip2') }}</span>
        </RouterLink>
        <RouterLink :to="`/character/${char_id}`" class="char-action">
          <span class="pi pi-id-card" />
          <span>{{ $t('char-search-tip3') }}</span>
        </RouterLink>
      </template>
      <RouterLink :to="`/character/voice/${char_id}`" class="char-action">
        <span class="pi pi-volume-up" />
        <span>{{ $t('char-search-tip4') }}</span>
      </RouterLink>
    </div>
  </li>
</template>

<style scoped>
.char-card {
  list-style: none;
  padding: 0.875rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  transition: border-color 0.15s ease;
}
.char-card:hover {
  border-color: var(--p-primary-500);
}
.char-head {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.icon-stu {
  width: 3.25rem;
  height: 3.25rem;
  border-radius: var(--radius-md);
  object-fit: cover;
  background: var(--surface-muted);
  border: 1px solid var(--border-color);
  flex: none;
}
.char-meta {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  align-items: flex-start;
  min-width: 0;
}
.char-name {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--text-strong);
  overflow-wrap: anywhere;
  line-height: 1.4;
}
.char-id {
  font-size: 0.75rem;
}
.char-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
}
.char-action {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.25rem 0.625rem;
  font-size: 0.8125rem;
  border: 1px solid var(--border-color);
  border-radius: 999px;
  color: var(--text-color);
  background: var(--surface-muted);
  transition:
    border-color 0.15s ease,
    color 0.15s ease;
}
.char-action:hover {
  text-decoration: none;
  border-color: var(--p-primary-500);
  color: var(--link-color);
}
</style>

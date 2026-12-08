<script setup lang="ts">
import { computed, type PropType } from 'vue'
import { CHAR_NPC_IMG_URL } from '@/tool/Constant'
import { type SchaleDbL10nData } from '@/types/OutsourcedData'
import { getStaticCdnBasepath } from '@/tool/HttpRequest'
import MultiLangText from '@/components/genetic/MultiLangText.vue'

const props = defineProps({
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
  },
  school: {
    type: String,
    default: ''
  },
  schoolLabel: {
    type: String,
    default: ''
  }
})

const isNpc = computed(() => String(props.char_id) in CHAR_NPC_IMG_URL)

const imgUrl = computed(() => {
  const id = String(props.char_id)
  if (id in CHAR_NPC_IMG_URL) return CHAR_NPC_IMG_URL[id]
  return `${getStaticCdnBasepath('schaledb')}/images/student/collection/${id}.webp`
})
</script>

<template>
  <li class="char-card surface">
    <div class="char-head">
      <img class="icon-stu" :src="imgUrl" loading="lazy" decoding="async" alt="" />
      <div class="char-meta">
        <div class="char-badges">
          <span class="char-id-pill">#{{ char_id }}</span>
          <span v-if="schoolLabel" class="char-school-pill">{{ schoolLabel }}</span>
        </div>
        <div class="char-name">
          <MultiLangText
            :data="name"
            :deduplicate="true"
            :hide-missing-refs="true"
            :compact="true"
          />
        </div>
      </div>
    </div>

    <div class="char-actions">
      <template v-if="!isNpc">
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
  justify-content: space-between;
  gap: 0.75rem;
  transition:
    border-color 0.15s ease,
    transform 0.15s ease;
}

.char-card:hover {
  border-color: var(--p-primary-500);
}

.char-head {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
}

.icon-stu {
  width: 3.5rem;
  height: 3.5rem;
  border-radius: var(--radius-md);
  object-fit: cover;
  background: var(--surface-muted);
  border: 1px solid var(--border-color);
  flex: none;
}

.char-meta {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  min-width: 0;
  flex: 1;
}

.char-badges {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.3rem;
}

.char-id-pill,
.char-school-pill {
  display: inline-flex;
  align-items: center;
  padding: 0.05rem 0.4rem;
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 600;
  line-height: 1.45;
  background: var(--surface-muted);
  border: 1px solid var(--border-color);
  color: var(--text-muted);
}

.char-name :deep(.ml-primary) {
  font-size: 0.95rem;
  font-weight: 600;
  line-height: 1.35;
  color: var(--text-strong);
}

.char-name :deep(.ml-ref) {
  font-size: 0.8rem;
  line-height: 1.35;
}

.char-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  padding-top: 0.5rem;
  border-top: 1px solid var(--border-color);
}

.char-action {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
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

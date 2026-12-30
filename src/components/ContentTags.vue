<script setup lang="ts">
import { computed } from 'vue';
import type { Tag } from '@/types/types';
import adultIcon from '@/assets/tags/adult.svg';
import newYearIcon from '@/assets/tags/new-year.svg';
import videoIcon from '@/assets/tags/video.svg';

const props = defineProps<{ tags: Tag[]; episode?: boolean }>();

const items = computed(() => [
  { id: 'adult', label: props.episode ? 'Есть вопросы 18+' : 'Вопрос 18+', icon: adultIcon },
  { id: 'new-year', label: 'Новогодний выпуск', icon: newYearIcon },
  { id: 'video', label: 'Нужно посмотреть видео', icon: videoIcon },
].filter(item => props.tags.some(tag => tag === item.id)));
</script>

<template>
  <span v-if="items.length" class="content-tags">
    <v-tooltip
      v-for="item in items"
      :key="item.id"
      :text="item.label"
      location="top"
    >
      <template #activator="{ props: activator }">
        <span class="content-tag" v-bind="activator">
          <img :src="item.icon" alt="" width="30" height="26">
          <span class="tag-label">{{ item.label }}</span>
        </span>
      </template>
    </v-tooltip>
  </span>
</template>

<style scoped>
.content-tags {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.content-tag {
  display: inline-flex;
}

.tag-label {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
</style>

<script setup lang="ts">
import { computed } from 'vue';
import ContentTags from '@/components/ContentTags.vue';
import newYearIcon from '@/assets/tags/new-year.svg';

const props = defineProps<{ id: string; title: string; questionCount: number; adult: boolean }>();

const designs: Record<string, { theme: string; icon: string }> = {
  'new-year': { theme: 'holiday', icon: '' },
  'movie-and-series': { theme: 'cinema', icon: 'mdi-movie-open-outline' },
  'strange-records': { theme: 'records', icon: 'mdi-trophy-outline' },
  sport: { theme: 'sport', icon: 'mdi-stadium-outline' },
  authors: { theme: 'author', icon: 'mdi-feather' },
};

const design = computed(() => designs[props.id] ?? { theme: 'plain', icon: '' });
</script>

<template>
  <RouterLink
    :to="{ name: 'collection', params: { id } }"
    :class="'collection-card--' + design.theme"
    class="collection-card"
  >
    <img
      v-if="design.theme === 'holiday'"
      :src="newYearIcon"
      alt=""
      width="30"
      height="26"
    >
    <v-icon v-else-if="design.icon" :icon="design.icon" class="collection-icon" aria-hidden="true" />
    <span class="collection-title">{{ title }}</span>
    <span class="collection-count">Вопросов: {{ questionCount }}</span>
    <ContentTags v-if="adult" :tags="['adult']" class="collection-tags" episode />
  </RouterLink>
</template>

<style scoped>
.collection-card {
  --card-ink: rgb(var(--v-theme-on-surface));
  --card-accent: rgb(var(--v-theme-primary-lighten-1));
  --card-edge: rgba(var(--v-theme-primary), .45);
  --card-fill: linear-gradient(145deg, rgb(var(--v-theme-surface)), rgb(var(--v-theme-background)));
  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-height: 138px;
  padding: 20px 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  border: 1px solid var(--card-edge);
  border-radius: 3px;
  background: var(--card-fill);
  color: var(--card-ink);
  text-align: center;
  text-decoration: none;
  transition: border-color .2s ease, transform .2s ease;
}

.collection-card:hover,
.collection-card:focus-visible {
  border-color: var(--card-accent);
  transform: translateY(-2px);
}

.collection-title {
  font: 700 1.25rem var(--font-display);
  color: var(--card-accent);
  overflow-wrap: anywhere;
}

.collection-count { font-size: .9rem; }
.collection-icon { color: var(--card-accent); }
.collection-tags { position: absolute; top: 8px; right: 8px; }

.collection-card::before,
.collection-card::after {
  position: absolute;
  z-index: -1;
  pointer-events: none;
}

.collection-card--holiday {
  --card-ink: #e2cfaa;
  --card-accent: #f4d59e;
  --card-edge: #b78b4e;
  --card-fill: radial-gradient(ellipse at top, #922d3a, #4d111d 78%);
  box-shadow: inset 0 0 0 5px #5b1723, inset 0 0 0 6px #b78b4e;
}

.collection-card--holiday::before,
.collection-card--holiday::after {
  content: '';
  bottom: 7px;
  width: min(24%, 82px);
  height: 54px;
  background: url('../assets/seasonal/sprig.webp') center / contain no-repeat;
}

.collection-card--holiday::before { left: 7px; }
.collection-card--holiday::after { right: 7px; transform: scaleX(-1); }

.collection-card--cinema {
  --card-ink: #e5dbea;
  --card-accent: #f2cdf3;
  --card-edge: #9b6e9e;
  --card-fill: radial-gradient(ellipse at top, #553763, #251b35 82%);
}

.collection-card--cinema::before,
.collection-card--cinema::after {
  content: '';
  top: 10px;
  bottom: 10px;
  width: 8px;
  background: repeating-linear-gradient(to bottom, #bd8aba90 0 7px, transparent 7px 15px);
  border-radius: 2px;
}

.collection-card--cinema::before { left: 11px; }
.collection-card--cinema::after { right: 11px; }

.collection-card--records {
  --card-ink: #f1dec5;
  --card-accent: #ffda92;
  --card-edge: #bf8e50;
  --card-fill: radial-gradient(ellipse at top, #70502a, #36221a 82%);
}

.collection-card--records::before {
  content: '';
  inset: 10px;
  border: 1px solid #ebbc7266;
  clip-path: polygon(0 0, 24% 0, 24% 9%, 6% 9%, 6% 91%, 24% 91%, 24% 100%, 0 100%,
      0 0, 76% 0, 100% 0, 100% 100%, 76% 100%, 76% 91%, 94% 91%, 94% 9%, 76% 9%);
}

.collection-card--sport {
  --card-ink: #d2ebe0;
  --card-accent: #bce9cc;
  --card-edge: #6c9c83;
  --card-fill: repeating-linear-gradient(90deg, #ffffff06 0 28px, transparent 28px 56px),
    radial-gradient(ellipse at top, #285449, #122f2a 85%);
}

.collection-card--sport::before,
.collection-card--sport::after {
  content: '';
  top: 28%;
  bottom: 28%;
  width: 22px;
  border: 1px solid #bce9cc66;
}

.collection-card--sport::before { left: -1px; }
.collection-card--sport::after { right: -1px; }

.collection-card--author {
  --card-ink: #dbebf6;
  --card-accent: #c4dfff;
  --card-edge: #779dc3;
  --card-fill: radial-gradient(ellipse at top, #304f72, #182b45 85%);
}

.collection-card--author::before {
  content: '';
  right: 10px;
  bottom: 10px;
  width: 60px;
  height: 32px;
  background: repeating-linear-gradient(to bottom, transparent 0 7px, #b5d7f645 7px 8px);
  transform: rotate(-12deg);
}
</style>

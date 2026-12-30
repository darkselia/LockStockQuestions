<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { RouterView } from 'vue-router';
import { useTheme } from 'vuetify';
import AppBar from '@/components/AppBar.vue';
import PageFooter from '@/components/PageFooter.vue';
import SiteMigrationNotice from '@/components/SiteMigrationNotice.vue';
import Garland from '@/components/seasonal/Garland.vue';
import Snowfall from '@/components/seasonal/Snowfall.vue';
import { isNewYearEnabled } from '@/utils/newYear';

defineProps<{ migrationTarget: string | null }>();

const mode = import.meta.env.VITE_NEW_YEAR_THEME;
const newYear = ref(isNewYearEnabled(new Date(), mode));
const isLightTheme = ref(localStorage.getItem('lockstock-theme') === 'myCustomLightTheme');
const theme = useTheme();
const themeName = computed(() => {
  if (newYear.value) {
    return isLightTheme.value ? 'newYearLightTheme' : 'newYearGoldTheme';
  }
  return isLightTheme.value ? 'myCustomLightTheme' : 'myCustomGoldTheme';
});

watch(themeName, name => theme.change(name), { immediate: true });

function toggleTheme() {
  isLightTheme.value = !isLightTheme.value;
  localStorage.setItem('lockstock-theme', isLightTheme.value ? 'myCustomLightTheme' : 'myCustomGoldTheme');
}

let seasonTimer: number | undefined;

onMounted(() => {
  if (mode !== 'true' && mode !== 'false') {
    seasonTimer = window.setInterval(() => {
      newYear.value = isNewYearEnabled(new Date(), mode);
    }, 60_000);
  }
});

onBeforeUnmount(() => {
  window.clearInterval(seasonTimer);
});
</script>

<template>
  <v-app :class="{ 'new-year-theme': newYear }">
    <SiteMigrationNotice v-if="migrationTarget" :target-url="migrationTarget" />
    <a class="skip-link" href="#main-content">Перейти к основному содержимому</a>
    <AppBar :is-light-theme="isLightTheme" @toggle-theme="toggleTheme" />
    <Garland v-if="newYear" />
    <Snowfall v-if="newYear" />
    <v-main id="main-content" tag="main">
      <RouterView v-slot="{ Component, route }">
        <component :is="Component" :key="route.path" />
      </RouterView>
    </v-main>
    <PageFooter />
  </v-app>
</template>

<style>
.new-year-theme {
  --seasonal-star-shape: polygon(50% 0%, 57% 43%, 100% 50%, 57% 57%, 50% 100%, 43% 57%, 0% 50%, 43% 43%);
}
</style>

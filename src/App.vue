<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { RouterView } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import PageFooter from '@/components/PageFooter.vue';
import SiteMigrationNotice from '@/components/SiteMigrationNotice.vue';
import Garland from '@/components/seasonal/Garland.vue';
import Snowfall from '@/components/seasonal/Snowfall.vue';
import { isNewYearEnabled } from '@/utils/newYear';

defineProps<{ migrationTarget: string | null }>();

const mode = import.meta.env.VITE_NEW_YEAR_THEME;
const newYear = ref(isNewYearEnabled(new Date(), mode));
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
    <AppBar />
    <Garland v-if="newYear" />
    <Snowfall v-if="newYear" />
    <v-main id="main-content" tag="main">
      <RouterView />
    </v-main>
    <PageFooter />
  </v-app>
</template>

<style></style>

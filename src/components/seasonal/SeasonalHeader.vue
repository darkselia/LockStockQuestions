<script setup lang="ts">
defineProps<{
  variant: 'episode' | 'rules' | 'collection';
}>();
</script>

<template>
  <header :class="`seasonal-header--${variant}`" class="seasonal-header">
    <slot />
  </header>
</template>

<style scoped>
.new-year-theme .seasonal-header {
  position: relative;
}

.new-year-theme .seasonal-header::after {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  background-position: right center;
  background-size: contain;
  background-repeat: no-repeat;
  pointer-events: none;
}

.new-year-theme .seasonal-header--episode::after {
  right: 94px;
  width: min(32%, 360px);
  height: 120px;
  background-image: url('../../assets/seasonal/episode.webp');
}

.new-year-theme .seasonal-header--rules::after {
  width: min(30%, 300px);
  height: 80px;
  background-image: url('../../assets/seasonal/bells.webp');
}

@media (max-width: 1200px) {
  .new-year-theme .seasonal-header--rules::after {
    height: 60px;
  }
}

@media (max-width: 900px) {
  .new-year-theme .seasonal-header--episode::after {
    right: 4px;
    width: 70px;
    height: 34px;
  }

  .new-year-theme .seasonal-header--rules::after {
    width: 36%;
  }
}

@media (max-width: 370px) {
  .new-year-theme .seasonal-header--rules::after {
    width: 25%;
  }
}
</style>

<script setup lang="ts">
defineOptions({ name: 'SeasonalSnowfall' });

const flakes = Array.from({ length: 58 }, (_, index) => {
  const duration = 17 + (index * 7 % 19);
  const size = 1.8 + ((index * 13 % 25) / 10);
  return {
    '--x': `${((index * 37.31) + 3) % 100}%`,
    '--size': `${size}px`,
    '--duration': `${duration}s`,
    '--delay': `-${(index * 11.7) % duration}s`,
    '--drift': `${(index * 19 % 81) - 40}px`,
    '--flake-opacity': 0.21 + ((index * 11 % 25) / 100),
    '--softness': `${index % 5 === 0 ? 0.7 : 0.25}px`,
  };
});
</script>

<template>
  <div class="snowfall" aria-hidden="true">
    <span v-for="(flake, index) in flakes" :key="index" :style="flake" class="snowflake" />
  </div>
</template>

<style scoped>
.snowfall {
  position: fixed;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  overflow: hidden;
}

.snowflake {
  position: absolute;
  top: -8px;
  left: var(--x);
  width: var(--size);
  height: var(--size);
  border-radius: 50%;
  background: rgb(var(--v-theme-seasonal-snow));
  opacity: var(--flake-opacity);
  filter: blur(var(--softness));
  animation: snowfall-drift var(--duration) var(--delay) linear infinite;
}

@keyframes snowfall-drift {
  from {
    transform: translate3d(0, 0, 0);
  }
  to {
    transform: translate3d(var(--drift), calc(100vh + 16px), 0);
  }
}

@media (max-width: 599px) {
  .snowflake:nth-child(n+28) {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .snowfall {
    display: none;
  }
}
</style>

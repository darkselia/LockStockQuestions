<script setup lang="ts">
defineOptions({ name: 'SeasonalGarland' });

const bulbOffsets = [
  { left: '9%', top: '4px', angle: '-15deg' },
  { left: '29%', top: '9px', angle: '-7deg' },
  { left: '50%', top: '11px', angle: '0deg' },
  { left: '71%', top: '9px', angle: '7deg' },
  { left: '91%', top: '4px', angle: '15deg' },
];

function bulbStyle(segment: number, index: number, offset: typeof bulbOffsets[number]) {
  return {
    '--bulb-left': offset.left,
    '--bulb-top': offset.top,
    '--bulb-angle': offset.angle,
    '--twinkle-delay': `-${((segment * 3) + (index * 7)) % 13}s`,
    '--bulb-color': (segment + index) % 3 === 0 ? '#edaa48' : '#ffdf8c',
  };
}
</script>

<template>
  <div class="seasonal-garland" aria-hidden="true">
    <div v-for="segment in 7" :key="segment" class="garland-segment">
      <span
        v-for="(offset, index) in bulbOffsets"
        :key="index"
        :style="bulbStyle(segment, index, offset)"
        class="garland-bulb"
      />
    </div>
  </div>
</template>

<style scoped>
.seasonal-garland {
  position: fixed;
  inset-inline: 0;
  top: 59px;
  height: 37px;
  z-index: 1005;
  display: flex;
  overflow: hidden;
  pointer-events: none;
}

.garland-segment {
  position: relative;
  flex: 1 1 0;
  height: 13px;
  border-bottom: 1px solid #a88049;
  border-radius: 0 0 50% 50% / 0 0 100% 100%;
}

.garland-bulb {
  position: absolute;
  left: var(--bulb-left);
  top: var(--bulb-top);
  width: 7px;
  height: 9px;
  transform: translateX(-50%) rotate(var(--bulb-angle));
  transform-origin: top center;
  border-radius: 45% 45% 50% 50%;
  background: radial-gradient(ellipse at 50% 33%, #fff8d4 8%, var(--bulb-color) 57%, #b96b27 100%);
  box-shadow: 0 0 4px var(--bulb-color), 0 0 11px #e9a64eaa;
  animation: garland-twinkle 6s var(--twinkle-delay) ease-in-out infinite alternate;
}

.garland-bulb::before {
  content: '';
  position: absolute;
  width: 5px;
  height: 3px;
  inset: -2px auto auto 1px;
  border-radius: 1px;
  background: #887044;
}

@keyframes garland-twinkle {
  from { opacity: 0.72; }
  to { opacity: 1; }
}

@media (max-width: 959px) {
  .garland-segment:nth-child(n+5) {
    display: none;
  }
}

@media (max-width: 599px) {
  .seasonal-garland {
    top: 48px;
    height: 31px;
  }

  .garland-segment:nth-child(n+4) {
    display: none;
  }

  .garland-bulb {
    width: 5px;
    height: 7px;
    box-shadow: 0 0 3px var(--bulb-color), 0 0 7px #e9a64eaa;
  }

  .garland-bulb::before {
    width: 3px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .garland-bulb {
    animation: none;
  }
}
</style>

<template>
  <!-- Purely decorative layer: hidden from screen readers, sits behind the text (z-0). -->
  <svg
    class="pointer-events-none absolute inset-0 h-full w-full"
    viewBox="0 0 1000 600"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <polygon points="640,0 1000,0 1000,600 380,600" fill="#FFFFFF" />
    <polygon points="610,0 650,0 390,600 350,600" fill="#FF7A2F" />
    <polygon points="662,0 672,0 412,600 402,600" fill="#FFFFFF" />
    <g stroke="#10243D" stroke-width="3" fill="none">
      <polyline points="20,50 20,20 50,20" />
      <polyline points="950,20 980,20 980,50" />
      <polyline points="980,550 980,580 950,580" />
    </g>
    <g fill="#FFFFFF" opacity="0.6">
      <template v-for="row in 3" :key="row">
        <circle v-for="col in 6" :key="col" :cx="40 + col * 18" :cy="500 + row * 16" r="1.8" />
      </template>
    </g>
  </svg>
</template>

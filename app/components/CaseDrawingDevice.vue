<script setup lang="ts">
// Drawing for case 03 (IoT pentester capstone): one device and its three links. A Raspberry Pi 4 board in the middle,
// linked to the three lab targets the tests used: a test WiFi network (a router), an ESP32 BLE device and an NFC card.
// Only what the case text states.
// Line weights: 2.5 for outlines, 1 for inner detail; shapes are filled with the panel's sky blue.
defineProps<{ alt: string }>()

const pins = Array.from({ length: 16 }, (_, i) => 184 + i * 7)
</script>

<template>
  <svg viewBox="0 0 480 320" role="img" :aria-label="alt" class="h-full w-full" fill="none">
    <!-- Links from the board to the three targets: dashed, the usual mark for a link without a cable. -->
    <CaseDrawingLink d="M190 128 L108 84 M290 128 L372 84 M290 202 L362 238" dashed />

    <!-- Test WiFi network: a router with two antennas. -->
    <path d="M44 44 V58 M94 44 V58" stroke="#FFFFFF" stroke-width="2.5" />
    <rect x="34" y="58" width="72" height="30" fill="#66B1E0" stroke="#FFFFFF" stroke-width="2.5" />
    <circle v-for="i in 4" :key="i" :cx="44 + (i - 1) * 9" cy="73" r="2" fill="#FFFFFF" />

    <!-- ESP32 BLE device: a small board with a chip and an antenna trace. -->
    <rect x="374" y="50" width="76" height="44" fill="#66B1E0" stroke="#FFFFFF" stroke-width="2.5" />
    <rect x="386" y="60" width="26" height="24" stroke="#FFFFFF" stroke-width="1" />
    <path d="M422 60 H440 V70 H426 V80 H440" stroke="#FFFFFF" stroke-width="1" />

    <!-- Raspberry Pi 4: board, chip, the row of GPIO pins along the top, ports on the right. -->
    <rect x="170" y="120" width="140" height="90" fill="#66B1E0" stroke="#FFFFFF" stroke-width="2.5" />
    <rect v-for="x in pins" :key="x" :x="x" y="126" width="4" height="4" fill="#FFFFFF" />
    <rect x="200" y="148" width="34" height="34" stroke="#FFFFFF" stroke-width="1" />
    <path d="M296 140 H316 V158 H296 M296 168 H316 V186 H296" stroke="#FFFFFF" stroke-width="1" />

    <!-- NFC card: a card with a chip and an antenna loop. -->
    <rect x="364" y="220" width="96" height="60" fill="#66B1E0" stroke="#FFFFFF" stroke-width="2.5" />
    <rect x="374" y="234" width="18" height="14" stroke="#FFFFFF" stroke-width="1" />
    <rect x="402" y="230" width="48" height="40" stroke="#FFFFFF" stroke-width="1" />

    <CaseDrawingLabel text="Raspberry Pi 4" :x="173" :y="244" :dot="[240, 210]" :end="[240, 230]" />
    <CaseDrawingLabel text="test WiFi network" :x="8" :y="24" :dot="[70, 58]" :end="[70, 30]" />
    <CaseDrawingLabel text="ESP32 BLE device" :x="318" :y="24" :dot="[412, 50]" :end="[412, 30]" />
    <CaseDrawingLabel text="NFC card" :x="370" :y="308" :dot="[412, 280]" :end="[412, 294]" />
  </svg>
</template>

<script setup lang="ts">
useSeoMeta({
  title: 'About | YOUR NAME',
  description: 'Background of a Computer Engineering graduate: network administration, WordPress maintenance, and computer security.',
})

// Fact cells for the navy band. Only facts already stated in the text below.
const cells = [
  { label: 'degree', value: 'Bachelor of Computer Engineering' },
  { label: 'years', value: '2021 to 2025' },
  { label: 'coursework', value: 'computer security, network engineering, operating systems' },
  { label: 'internship', value: 'network administrator, 2025 to 2026' },
]

// Timeline from 2021 to 2026. `at` is the place on the line in years (2025.5 = halfway through 2025).
// Each entry has a year label and one or more parts; a part with `to` links to its project page.
// `align` says where the label sits against its dot: 'start' begins at the dot, 'end' finishes at it, 'center' is centred on it.
// The 2025 label ends at its dot so it grows to the left, away from the 2026 label on the same side of the line.
// The lab assistant role is not on the line because its year is not known yet.
type Align = 'start' | 'center' | 'end'
const FIRST = 2021
const LAST = 2026
const timeline: { at: number; year: string; align: Align; parts: { text: string; to?: string }[] }[] = [
  { at: 2021, year: '2021', align: 'start', parts: [{ text: 'degree starts' }] },
  { at: 2024, year: '2024', align: 'center', parts: [{ text: 'WordPress contract', to: '/projects/wordpress-maintenance' }] },
  { at: 2025, year: '2025', align: 'end', parts: [{ text: 'degree ends' }, { text: 'IoT capstone', to: '/projects/iot-pentester' }] },
  { at: 2025.5, year: '2025 to 2026', align: 'center', parts: [{ text: 'internship', to: '/projects/server-room-internship' }] },
  { at: 2026, year: '2026', align: 'end', parts: [{ text: 'site-health-checker', to: '/projects/site-health-checker' }] },
]
// Position along the line, in percent: 2021 -> 0%, 2026 -> 100%.
const place = (at: number) => `${((at - FIRST) / (LAST - FIRST)) * 100}%`
// Label placement: labels alternate below and above the line so neighbours do not collide.
const ALIGN: Record<Align, string> = {
  start: 'md:left-0',
  center: 'md:left-0 md:-translate-x-1/2 md:text-center',
  end: 'md:right-0 md:text-right',
}
function labelClass(i: number, align: Align) {
  return `${i % 2 === 0 ? 'md:top-3' : 'md:bottom-3'} ${ALIGN[align]}`
}

// Contact links. The addresses are added before publishing; until then each row shows "to be added" and is not a link.
const contacts = [
  { label: 'email', href: '' },
  { label: 'github', href: '' },
  { label: 'linkedin', href: '' },
]
</script>

<template>
  <main id="content" class="relative pb-16 pt-32 sm:pt-24">
    <!-- Page corner brackets, top left and top right, like the home page's -->
    <KitTicks corners="top" :size="30" :weight="3" :offset="18" />

    <!-- Navy band (PageBand.vue), shared with the project pages. -->
    <PageBand number="02" color="#FF7A2F" title="About" :cells="cells" />

    <!--
      Timeline. From 768px (md): a horizontal line with a dot per entry, labels alternating below and above.
      Narrower screens: a plain list, one entry per line.
    -->
    <section class="px-8 pt-12">
      <KitHeading>timeline</KitHeading>
      <!-- The horizontal line itself is drawn by `before:` (a CSS ::before box), so it is not an extra list item for screen readers. -->
      <ol
        class="mt-4 space-y-1 font-mono text-xs md:relative md:mx-4 md:mt-6 md:h-36 md:space-y-0 md:before:absolute md:before:inset-x-0 md:before:top-1/2 md:before:h-px md:before:bg-ink md:before:content-['']"
      >
        <li v-for="(t, i) in timeline" :key="t.year" class="md:absolute md:top-1/2" :style="{ left: place(t.at) }">
          <span class="hidden h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent md:absolute md:block" aria-hidden="true" />
          <span class="whitespace-nowrap md:absolute" :class="labelClass(i, t.align)">
            <!-- {{ ' ' }} puts a real space in the text (margins alone would read as "2021degree starts" to a screen reader).
                 On narrow screens the parts sit on one line, so a comma separates them; from md each part has its own line. -->
            <span class="md:block">{{ t.year }}</span>{{ ' ' }}
            <template v-for="(p, k) in t.parts" :key="p.text">
              <span v-if="k > 0" class="md:hidden">, </span>
              <NuxtLink v-if="p.to" :to="p.to" class="underline underline-offset-2 md:block">{{ p.text }}</NuxtLink>
              <span v-else class="md:block">{{ p.text }}</span>
            </template>
          </span>
        </li>
      </ol>
    </section>

    <!-- From 1024px wide (lg): text column on the left, dot field with the contact panel on the right. -->
    <div class="flex flex-col gap-10 px-8 pt-12 lg:grid lg:grid-cols-[minmax(0,36rem)_minmax(0,1fr)] lg:gap-20">
      <!-- Corner ticks frame the text; the rail runs down its left side with a dot at each heading. Wording from the resume; the user edits it. -->
      <div class="relative">
        <KitTicks />
        <KitRail class="space-y-8">
          <section>
            <KitHeading node>education</KitHeading>
            <p class="mt-3 text-base leading-relaxed">
              Bachelor of Computer Engineering (2021 to 2025), with coursework in computer security, network engineering, and operating systems.
            </p>
          </section>
          <section>
            <KitHeading node>work</KitHeading>
            <p class="mt-3 text-base leading-relaxed">
              <NuxtLink to="/projects/server-room-internship" class="underline underline-offset-2">Network administrator intern</NuxtLink>
              (2025 to 2026): server-room monitoring, routine equipment inspections, and camera operation and equipment
              installation at events. Before that, a
              <NuxtLink to="/projects/wordpress-maintenance" class="underline underline-offset-2">2024 remote contract</NuxtLink>
              maintaining a company website in WordPress, and a lab assistant role teaching a Computer Systems Security course.
            </p>
          </section>
        </KitRail>
      </div>

      <!-- sticky: this column stays in view while the text scrolls; self-start lets it be shorter than the row -->
      <div class="relative lg:sticky lg:top-28 lg:h-[calc(100vh-10rem)] lg:self-start">
        <!-- The dot field fills the column behind the panel. It is decoration, so it sits in its own layer. -->
        <div class="absolute inset-0 hidden lg:block">
          <DotField class="h-full">
            <TypeLines :play="false" :lines="[serial(2), 'sys.profile / rev 2026.12', 'node: about_02 | grid: 8 x 12']" />
          </DotField>
        </div>
        <section id="contact" class="relative scroll-mt-6 rounded-lg border-2 border-ink bg-white p-4 lg:m-4 lg:max-w-md xl:m-8">
          <KitHeading>contact</KitHeading>
          <ul class="mt-4 space-y-2 font-mono text-xs">
            <li v-for="c in contacts" :key="c.label" class="flex justify-between gap-4 border-b border-ink/15 pb-1.5">
              <span>{{ c.label }}</span>
              <a v-if="c.href" :href="c.href" class="underline underline-offset-2">{{ c.href.replace(/^mailto:|^https?:\/\//, '') }}</a>
              <span v-else class="text-ink/60">to be added</span>
            </li>
          </ul>
        </section>
        <!-- Split-rings emblem in About's orange, under the contact panel, as on the project pages. -->
        <SpinEmblem color="#FF7A2F" class="relative hidden w-44 lg:m-4 lg:block xl:m-8 xl:w-56" />
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  Ban,
  BedDouble,
  CalendarDays,
  CheckCircle2,
  Coffee,
  Compass,
  ExternalLink,
  MapPin,
  Plane,
  Sparkles,
  Wallet,
} from 'lucide-vue-next'
import { flights, highlights, hotels, tripOverview } from '@/data/itinerary'
import type { AppTab } from '@/composables/useGlobalSearch'
import {
  formatNTD,
  getHighlightCategoryClass,
  getStatusBadgeClass,
} from '@/utils/statusStyles'

defineProps<{
  checklistDone: number
  checklistTotal: number
  highlightedDomId: string | null
}>()

const emit = defineEmits<{
  navigate: [tab: AppTab]
}>()

const activeHighlights = computed(() =>
  highlights.filter((h) => h.category !== '排除景點'),
)

const excludedHighlights = computed(() =>
  highlights.filter((h) => h.category === '排除景點'),
)
</script>

<template>
  <div class="space-y-8 sm:space-y-10">
    <!-- Hero Editorial Masthead -->
    <section
      class="indochine-hero-bg relative overflow-hidden rounded-3xl px-6 py-8 text-[#FAF7F2] shadow-[0_18px_40px_-20px_rgba(25,63,77,0.55)] sm:px-9 sm:py-10"
    >
      <!-- Subtle corner architectural rule -->
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-3 rounded-2xl border border-[#D9A05B]/25"
      />

      <div class="relative z-10 max-w-3xl">
        <div class="flex flex-wrap items-center gap-2 text-xs font-medium text-[#EBD2AD]">
          <span class="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 backdrop-blur-xs">
            <Compass class="size-3.5 text-[#D9A05B]" />
            寮國龍坡邦 ＆ 越南河內
          </span>
          <span class="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 tabular-nums backdrop-blur-xs">
            <CalendarDays class="size-3.5 text-[#D9A05B]" />
            {{ tripOverview.dateRangeLabel }}
          </span>
          <span class="inline-flex items-center rounded-full bg-[#D9A05B]/25 px-3 py-1 font-semibold text-[#FCE7C8]">
            {{ tripOverview.totalDays }} 天 {{ tripOverview.totalNights }} 夜
          </span>
        </div>

        <h1 class="mt-4 font-editorial text-2xl font-bold leading-snug tracking-wide text-white sm:text-4xl">
          {{ tripOverview.title }}
        </h1>

        <p class="mt-3 text-sm leading-relaxed text-[#E3ECEE] sm:text-base">
          {{ tripOverview.subtitle }}
        </p>
      </div>

      <!-- Quick Stats Strip -->
      <div class="relative z-10 mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <button
          type="button"
          class="group rounded-2xl border border-white/15 bg-white/10 p-3.5 text-left backdrop-blur-xs hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-[#D9A05B] transition-colors cursor-pointer"
          @click="emit('navigate', 'itinerary')"
        >
          <div class="flex items-center justify-between text-xs text-[#CBE0E4]">
            <span>行程天數</span>
            <CalendarDays class="size-4 text-[#D9A05B]" />
          </div>
          <p class="mt-1.5 font-editorial text-xl font-bold tabular-nums text-white sm:text-2xl">
            {{ tripOverview.totalDays }} 天 {{ tripOverview.totalNights }} 夜
          </p>
          <p class="mt-0.5 text-[11px] text-[#CBE0E4] group-hover:text-white">
            共 {{ tripOverview.totalScheduleItems }} 項排程
          </p>
        </button>

        <button
          type="button"
          class="group rounded-2xl border border-white/15 bg-white/10 p-3.5 text-left backdrop-blur-xs hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-[#D9A05B] transition-colors cursor-pointer"
          @click="emit('navigate', 'itinerary')"
        >
          <div class="flex items-center justify-between text-xs text-[#CBE0E4]">
            <span>雙城慢旅</span>
            <MapPin class="size-4 text-[#D9A05B]" />
          </div>
          <p class="mt-1.5 font-editorial text-xl font-bold text-white sm:text-2xl">
            龍坡邦 · 河內
          </p>
          <p class="mt-0.5 text-[11px] text-[#CBE0E4] group-hover:text-white">
            3 趟越航航程（4 班次）
          </p>
        </button>

        <button
          type="button"
          class="group rounded-2xl border border-white/15 bg-white/10 p-3.5 text-left backdrop-blur-xs hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-[#D9A05B] transition-colors cursor-pointer"
          @click="emit('navigate', 'dining')"
        >
          <div class="flex items-center justify-between text-xs text-[#CBE0E4]">
            <span>每人預估花費</span>
            <Wallet class="size-4 text-[#D9A05B]" />
          </div>
          <p class="mt-1.5 font-editorial text-xl font-bold tabular-nums text-white sm:text-2xl">
            {{ formatNTD(tripOverview.estimatedBudgetNTD) }}
          </p>
          <p class="mt-0.5 text-[11px] text-[#CBE0E4] group-hover:text-white">
            不含機票住宿 · 含寮簽 {{ formatNTD(tripOverview.laosVisaEstimateNTD) }}
          </p>
        </button>

        <button
          type="button"
          class="group rounded-2xl border border-white/15 bg-white/10 p-3.5 text-left backdrop-blur-xs hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-[#D9A05B] transition-colors cursor-pointer"
          @click="emit('navigate', 'checklist')"
        >
          <div class="flex items-center justify-between text-xs text-[#CBE0E4]">
            <span>行前檢核進度</span>
            <CheckCircle2 class="size-4 text-[#2A9D8F]" />
          </div>
          <p class="mt-1.5 font-editorial text-xl font-bold tabular-nums text-white sm:text-2xl">
            {{ checklistDone }} / {{ checklistTotal }}
          </p>
          <p class="mt-0.5 text-[11px] text-[#CBE0E4] group-hover:text-white">
            點擊更新準備清單
          </p>
        </button>
      </div>
    </section>

    <!-- Flights Section -->
    <section aria-labelledby="heading-flights">
      <div class="mb-4 flex items-end justify-between gap-4 border-b border-[#E5DDD0] pb-3">
        <div>
          <h2 id="heading-flights" class="flex items-center gap-2 font-editorial text-xl font-bold text-[#1F4E5F]">
            <Plane class="size-5 text-[#2A9D8F]" />
            航班資訊與轉機提醒
          </h2>
          <p class="mt-0.5 text-xs text-[#546163]">越南航空全程 3 趟航程（VN579 / VN931 / VN930 / VN578）皆已完成開票</p>
        </div>
        <span class="rounded-full bg-[#2A9D8F]/12 px-3 py-1 text-xs font-semibold text-[#166B61]">
          共 {{ flights.length }} 趟航程
        </span>
      </div>

      <div class="grid gap-4 lg:grid-cols-3">
        <article
          v-for="(flight, index) in flights"
          :id="`flight-${flight.id}`"
          :key="flight.id"
          class="scroll-anchor relative flex flex-col justify-between rounded-2xl border border-[#E5DDD0] bg-white p-5 transition-colors"
          :class="{ 'jump-highlight': highlightedDomId === `flight-${flight.id}` }"
        >
          <div>
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-semibold tabular-nums text-[#8C6D46]">
                航段 {{ index + 1 }} · {{ flight.date }}（週{{ flight.weekday }}）
              </span>
              <span
                class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium"
                :class="getStatusBadgeClass(flight.status)"
              >
                {{ flight.status }}
              </span>
            </div>

            <div class="mt-3 flex items-center gap-2">
              <span
                class="inline-flex items-center rounded-lg bg-[#1F4E5F] px-2.5 py-1 text-xs font-bold tracking-wide tabular-nums text-white"
              >
                {{ flight.flightNumber }}
              </span>
            </div>

            <p class="mt-3 font-editorial text-base font-bold leading-snug text-[#1C2526]">
              {{ flight.route }}
            </p>
          </div>

          <div class="mt-4 border-t border-dashed border-[#E5DDD0] pt-3 text-xs leading-relaxed text-[#546163]">
            {{ flight.notes }}
          </div>
        </article>
      </div>
    </section>

    <!-- Accommodations Section -->
    <section aria-labelledby="heading-hotels">
      <div class="mb-4 flex items-end justify-between gap-4 border-b border-[#E5DDD0] pb-3">
        <div>
          <h2 id="heading-hotels" class="flex items-center gap-2 font-editorial text-xl font-bold text-[#1F4E5F]">
            <BedDouble class="size-5 text-[#D9A05B]" />
            住宿資訊
          </h2>
          <p class="mt-0.5 text-xs text-[#546163]">全程 6 晚住宿：龍坡邦 4 晚已確認、河內 2 晚待確認</p>
        </div>
      </div>

      <div class="grid gap-4 md:grid-cols-3">
        <article
          v-for="hotel in hotels"
          :id="`hotel-${hotel.id}`"
          :key="hotel.id"
          class="scroll-anchor flex flex-col justify-between gap-4 rounded-2xl border border-[#E5DDD0] bg-white p-5"
          :class="{ 'jump-highlight': highlightedDomId === `hotel-${hotel.id}` }"
        >
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-1.5">
                <span
                  class="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                  :class="
                    hotel.city === '河內'
                      ? 'bg-[#2A9D8F]/14 text-[#166B61]'
                      : 'bg-[#D9A05B]/16 text-[#865518]'
                  "
                >
                  {{ hotel.city }}
                </span>
                <span
                  v-if="hotel.includesBreakfast"
                  class="inline-flex items-center gap-1 rounded-full bg-[#2A9D8F]/14 px-2.5 py-0.5 text-xs font-medium text-[#166B61]"
                >
                  <Coffee class="size-3" />
                  含早餐
                </span>
              </div>
              <span
                class="inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium"
                :class="getStatusBadgeClass(hotel.status)"
              >
                {{ hotel.status }}
              </span>
            </div>
            <h3 class="mt-2.5 font-editorial text-lg font-bold text-[#1C2526]">
              {{ hotel.name }}
            </h3>
            <p class="mt-1 text-xs text-[#546163]">
              入住夜：{{ hotel.dates.join('、') }}
            </p>
            <div v-if="hotel.mapUrl" class="mt-2.5">
              <a
                :href="hotel.mapUrl"
                target="_blank"
                rel="noopener noreferrer"
                :aria-label="`在 Google Maps 開啟 ${hotel.name}`"
                class="inline-flex items-center gap-1 rounded-lg border border-[#1F4E5F]/20 bg-[#1F4E5F]/[0.05] px-2.5 py-1 text-xs font-medium text-[#1F4E5F] hover:border-[#1F4E5F] hover:bg-[#1F4E5F] hover:text-white focus-visible:outline-2 focus-visible:outline-[#1F4E5F] transition-colors"
              >
                <MapPin class="size-3 shrink-0" />
                <span>Google Maps</span>
                <ExternalLink class="size-2.5 shrink-0 opacity-70" />
              </a>
            </div>
          </div>

          <div
            class="flex items-center justify-between gap-3 rounded-xl bg-[#FAF7F2] px-4 py-3"
          >
            <div class="text-xs font-medium tabular-nums text-[#546163]">
              {{ hotel.checkIn }} – {{ hotel.checkOut }}
            </div>
            <div class="font-editorial text-lg font-bold tabular-nums text-[#1F4E5F]">
              {{ hotel.nights }} 晚
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- Key Bookings & Highlights -->
    <section aria-labelledby="heading-highlights">
      <div class="mb-4 flex items-end justify-between gap-4 border-b border-[#E5DDD0] pb-3">
        <div>
          <h2 id="heading-highlights" class="flex items-center gap-2 font-editorial text-xl font-bold text-[#1F4E5F]">
            <Sparkles class="size-5 text-[#C86D51]" />
            重要預訂與必訪亮點
          </h2>
          <p class="mt-0.5 text-xs text-[#546163]">跨年大餐、經典體驗與必排景點總覽</p>
        </div>
      </div>

      <div class="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="item in activeHighlights"
          :id="`highlight-${item.id}`"
          :key="item.id"
          class="scroll-anchor flex flex-col justify-between rounded-2xl border border-[#E5DDD0] bg-white p-4.5"
          :class="{ 'jump-highlight': highlightedDomId === `highlight-${item.id}` }"
        >
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span
                class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                :class="getHighlightCategoryClass(item.category)"
              >
                {{ item.category }}
              </span>
              <span
                class="inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium"
                :class="getStatusBadgeClass(item.bookingStatus)"
              >
                {{ item.bookingStatus }}
              </span>
            </div>

            <h3 class="mt-2.5 font-editorial text-base font-bold text-[#1C2526]">
              {{ item.item }}
            </h3>
            <p class="mt-1 text-xs font-medium text-[#8C6D46]">
              {{ item.dateLocation }}
            </p>
            <p class="mt-2 text-xs leading-relaxed text-[#546163]">
              {{ item.description }}
            </p>
          </div>

          <div class="mt-3 space-y-2">
            <p
              v-if="item.notes && item.notes !== '—'"
              class="rounded-lg bg-[#FAF7F2] px-2.5 py-1.5 text-[11px] text-[#546163]"
            >
              備註：{{ item.notes }}
            </p>
            <div v-if="item.mapLinks?.length" class="flex flex-wrap items-center gap-1.5">
              <a
                v-for="link in item.mapLinks"
                :key="`${item.id}-${link.label}`"
                :href="link.url"
                target="_blank"
                rel="noopener noreferrer"
                :aria-label="`在 Google Maps 開啟 ${link.label}`"
                class="inline-flex items-center gap-1 rounded-lg border border-[#1F4E5F]/20 bg-[#1F4E5F]/[0.05] px-2.5 py-1 text-xs font-medium text-[#1F4E5F] hover:border-[#1F4E5F] hover:bg-[#1F4E5F] hover:text-white focus-visible:outline-2 focus-visible:outline-[#1F4E5F] transition-colors"
              >
                <MapPin class="size-3 shrink-0" />
                <span>{{ link.label }}</span>
                <ExternalLink class="size-2.5 shrink-0 opacity-70" />
              </a>
            </div>
          </div>
        </article>
      </div>

      <!-- Excluded Note Banner -->
      <div
        v-for="excluded in excludedHighlights"
        :id="`highlight-${excluded.id}`"
        :key="excluded.id"
        class="scroll-anchor mt-4 flex items-start gap-3 rounded-2xl border border-stone-300/80 bg-[#F2ECE1]/80 px-4 py-3.5 text-sm text-[#546163]"
        :class="{ 'jump-highlight': highlightedDomId === `highlight-${excluded.id}` }"
      >
        <Ban class="mt-0.5 size-4 shrink-0 text-[#9E452B]" />
        <div>
          <span class="font-semibold text-[#1C2526]">不安排行程：{{ excluded.item }}</span>
          <span class="mx-1.5 text-stone-400">｜</span>
          <span>{{ excluded.description }}（{{ excluded.bookingStatus }}）</span>
        </div>
      </div>
    </section>
  </div>
</template>

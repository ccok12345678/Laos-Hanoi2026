<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  BedDouble,
  Bus,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Footprints,
  MapPin,
  Plane,
  RotateCcw,
  Ship,
  Tag,
  Ticket,
} from 'lucide-vue-next'
import { days } from '@/data/itinerary'
import type { DayPlan, ScheduleStatus } from '@/types/itinerary'
import { getCityBadgeClass, getStatusBadgeClass } from '@/utils/statusStyles'

const props = defineProps<{
  highlightedDomId: string | null
  focusDayNumber: number | null
}>()

const cityFilters = ['全部', '龍坡邦', '河內', '移動日'] as const
type CityFilter = (typeof cityFilters)[number]

const statusFilters: Array<'全部' | Exclude<ScheduleStatus, ''>> = [
  '全部',
  '已訂位',
  '已訂票',
  '建議預訂',
  '待訂位',
  '待出發',
  '彈性安排',
]

const selectedCity = ref<CityFilter>('全部')
const selectedStatus = ref<'全部' | Exclude<ScheduleStatus, ''>>('全部')
const collapsedDays = ref<Record<number, boolean>>({})

watch(
  () => props.focusDayNumber,
  (dayNum) => {
    if (dayNum !== null) {
      collapsedDays.value[dayNum] = false
      selectedCity.value = '全部'
      selectedStatus.value = '全部'
    }
  },
)

const hasActiveFilter = computed(
  () => selectedCity.value !== '全部' || selectedStatus.value !== '全部',
)

const filteredDays = computed<DayPlan[]>(() => {
  return days
    .filter((day) => {
      if (selectedCity.value === '全部') return true
      if (selectedCity.value === '移動日') return day.primaryCity === '移動日'
      return day.primaryCity === selectedCity.value || day.cities.includes(selectedCity.value)
    })
    .map((day) => {
      const items = day.items.filter((item) => {
        const cityMatch =
          selectedCity.value === '全部' ||
          (selectedCity.value === '移動日'
            ? day.primaryCity === '移動日'
            : item.city === selectedCity.value || item.city.includes(selectedCity.value))
        const statusMatch =
          selectedStatus.value === '全部' || item.status === selectedStatus.value
        return cityMatch && statusMatch
      })
      return { ...day, items }
    })
    .filter((day) => day.items.length > 0)
})

const totalVisibleItems = computed(() =>
  filteredDays.value.reduce((sum, d) => sum + d.items.length, 0),
)

const allCollapsed = computed(() =>
  filteredDays.value.length > 0 &&
  filteredDays.value.every((d) => Boolean(collapsedDays.value[d.dayNumber])),
)

function toggleDay(dayNumber: number) {
  collapsedDays.value[dayNumber] = !collapsedDays.value[dayNumber]
}

function toggleAllDays() {
  const nextState = !allCollapsed.value
  const map: Record<number, boolean> = {}
  for (const d of days) {
    map[d.dayNumber] = nextState
  }
  collapsedDays.value = map
}

function resetFilters() {
  selectedCity.value = '全部'
  selectedStatus.value = '全部'
}

function jumpToDay(dayNumber: number) {
  if (hasActiveFilter.value) {
    const isVisible = filteredDays.value.some((d) => d.dayNumber === dayNumber)
    if (!isVisible) {
      resetFilters()
    }
  }
  collapsedDays.value[dayNumber] = false
  requestAnimationFrame(() => {
    const el = document.getElementById(`day-${dayNumber}`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
}

function getTransportIcon(transport: string) {
  if (transport.includes('飛機')) return Plane
  if (transport.includes('船')) return Ship
  if (transport.includes('KKDAY')) return Ticket
  if (transport.includes('步行') && !transport.includes('車') && !transport.includes('Grab')) {
    return Footprints
  }
  return Bus
}
</script>

<template>
  <div class="space-y-6">
    <!-- Filter & Quick Day Jump Panel -->
    <section
      aria-label="行程篩選與日期快速跳轉"
      class="rounded-2xl border border-[#E5DDD0] bg-white p-4 sm:p-5 space-y-4"
    >
      <!-- Day Switcher Pills -->
      <div>
        <div class="mb-2 flex items-center justify-between gap-2">
          <span class="text-xs font-bold tracking-wide text-[#1F4E5F]">快速跳轉日期</span>
          <div class="flex items-center gap-2">
            <span class="text-xs tabular-nums text-[#546163]">
              顯示 <strong class="text-[#1C2526]">{{ totalVisibleItems }}</strong> 項行程
            </span>
            <button
              type="button"
              class="inline-flex items-center gap-1 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] px-2.5 py-1 text-xs font-medium text-[#1F4E5F] hover:bg-[#F2ECE1] focus-visible:outline-2 focus-visible:outline-[#1F4E5F] transition-colors cursor-pointer"
              @click="toggleAllDays"
            >
              <component :is="allCollapsed ? ChevronDown : ChevronUp" class="size-3.5" />
              <span>{{ allCollapsed ? '展開全部' : '收合全部' }}</span>
            </button>
          </div>
        </div>

        <div class="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          <button
            v-for="day in days"
            :key="day.dayNumber"
            type="button"
            class="flex shrink-0 items-center gap-1.5 rounded-xl border border-[#E5DDD0] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#1C2526] hover:border-[#1F4E5F]/40 hover:bg-[#1F4E5F] hover:text-white focus-visible:outline-2 focus-visible:outline-[#1F4E5F] transition-colors cursor-pointer"
            @click="jumpToDay(day.dayNumber)"
          >
            <span class="font-bold tabular-nums">{{ day.date }}</span>
            <span class="opacity-75">({{ day.weekday }})</span>
          </button>
        </div>
      </div>

      <!-- City & Status Filter Chips -->
      <div class="grid gap-3 border-t border-[#EFE8DC] pt-3.5 md:grid-cols-[auto_1fr] md:items-start md:gap-x-6">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="mr-1 text-xs font-semibold text-[#546163]">城市：</span>
          <button
            v-for="city in cityFilters"
            :key="city"
            type="button"
            class="rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#1F4E5F] cursor-pointer"
            :class="
              selectedCity === city
                ? 'border-[#1F4E5F] bg-[#1F4E5F] text-white'
                : 'border-[#E5DDD0] bg-[#FAF7F2] text-[#546163] hover:border-[#1F4E5F]/40 hover:text-[#1C2526]'
            "
            @click="selectedCity = city"
          >
            {{ city }}
          </button>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <span class="mr-1 text-xs font-semibold text-[#546163]">狀態：</span>
          <button
            v-for="status in statusFilters"
            :key="status"
            type="button"
            class="rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#1F4E5F] cursor-pointer"
            :class="
              selectedStatus === status
                ? 'border-[#1F4E5F] bg-[#1F4E5F] text-white'
                : 'border-[#E5DDD0] bg-[#FAF7F2] text-[#546163] hover:border-[#1F4E5F]/40 hover:text-[#1C2526]'
            "
            @click="selectedStatus = status"
          >
            {{ status }}
          </button>

          <button
            v-if="hasActiveFilter"
            type="button"
            class="ml-1 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-[#9E452B] hover:bg-[#C86D51]/10 transition-colors cursor-pointer"
            @click="resetFilters"
          >
            <RotateCcw class="size-3" />
            清除篩選
          </button>
        </div>
      </div>
    </section>

    <!-- Empty Filter State -->
    <div
      v-if="filteredDays.length === 0"
      class="rounded-2xl border border-[#E5DDD0] bg-white px-6 py-12 text-center"
    >
      <p class="font-editorial text-base font-bold text-[#1C2526]">沒有符合目前篩選條件的行程</p>
      <p class="mt-1 text-sm text-[#546163]">請切換城市或預訂狀態，或點擊下方按鈕恢復全部行程。</p>
      <button
        type="button"
        class="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#1F4E5F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#193F4D] cursor-pointer"
        @click="resetFilters"
      >
        <RotateCcw class="size-3.5" />
        顯示全部行程
      </button>
    </div>

    <!-- Day-by-Day Timeline Cards -->
    <div v-else class="space-y-5">
      <section
        v-for="day in filteredDays"
        :id="`day-${day.dayNumber}`"
        :key="day.dayNumber"
        class="scroll-anchor overflow-hidden rounded-2xl border border-[#E5DDD0] bg-white"
      >
        <!-- Day Header -->
        <button
          type="button"
          class="flex w-full flex-wrap items-center justify-between gap-3 bg-[#FAF7F2] px-4 py-4 text-left hover:bg-[#F5EFE4] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1F4E5F] transition-colors sm:px-6 cursor-pointer"
          :aria-expanded="!collapsedDays[day.dayNumber]"
          @click="toggleDay(day.dayNumber)"
        >
          <div class="flex flex-wrap items-center gap-3">
            <div
              class="flex h-11 min-w-[3.5rem] flex-col items-center justify-center rounded-xl bg-[#1F4E5F] px-2.5 text-white"
            >
              <span class="text-[10px] font-semibold tracking-wider text-[#EBD2AD]">
                DAY {{ day.dayNumber }}
              </span>
              <span class="font-editorial text-sm font-bold leading-none tabular-nums">
                {{ day.date }}
              </span>
            </div>

            <div>
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="font-editorial text-lg font-bold text-[#1C2526]">
                  {{ day.date }}（週{{ day.weekday }}）
                </h2>
                <span
                  class="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold"
                  :class="getCityBadgeClass(day.primaryCity)"
                >
                  <MapPin class="size-3" />
                  {{ day.cities.join(' · ') }}
                </span>
              </div>

              <div v-if="day.hotel" class="mt-1 flex items-center gap-1.5 text-xs text-[#546163]">
                <BedDouble class="size-3.5 text-[#D9A05B]" />
                <span>住宿：<strong class="font-medium text-[#1C2526]">{{ day.hotel }}</strong></span>
              </div>
            </div>
          </div>

          <div class="flex items-center gap-2.5">
            <span class="rounded-full bg-white px-2.5 py-1 text-xs font-medium tabular-nums text-[#546163] border border-[#E5DDD0]">
              {{ day.items.length }} 項
            </span>
            <span class="flex size-8 items-center justify-center rounded-full bg-white text-[#1F4E5F] border border-[#E5DDD0]">
              <component :is="collapsedDays[day.dayNumber] ? ChevronDown : ChevronUp" class="size-4" />
            </span>
          </div>
        </button>

        <!-- Timeline Items -->
        <div v-show="!collapsedDays[day.dayNumber]" class="px-4 py-4 sm:px-6 sm:py-5">
          <ol class="relative space-y-4 border-l-2 border-[#E5DDD0] ml-2 pl-5 sm:ml-3 sm:pl-6">
            <li
              v-for="item in day.items"
              :id="`schedule-${item.id}`"
              :key="item.id"
              class="scroll-anchor relative rounded-xl border border-[#EFE8DC] bg-[#FFFEFC] p-3.5 sm:p-4 transition-colors"
              :class="{ 'jump-highlight': highlightedDomId === `schedule-${item.id}` }"
            >
              <!-- Timeline Node Dot -->
              <span
                aria-hidden="true"
                class="absolute -left-[1.72rem] top-5 size-3 rounded-full border-2 border-white ring-2 sm:-left-[1.97rem]"
                :class="
                  item.status === '已訂位' || item.status === '已訂票'
                    ? 'bg-[#2A9D8F] ring-[#2A9D8F]/25'
                    : item.status === '待訂位'
                      ? 'bg-[#C86D51] ring-[#C86D51]/25'
                      : item.status === '建議預訂'
                        ? 'bg-[#D9A05B] ring-[#D9A05B]/30'
                        : 'bg-[#1F4E5F] ring-[#1F4E5F]/20'
                "
              />

              <div class="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div class="min-w-0 flex-1">
                  <!-- Top meta row: Time + City (on transit days) + Price Tag -->
                  <div class="flex flex-wrap items-center gap-2">
                    <span
                      class="inline-flex items-center gap-1 rounded-md bg-[#F2ECE1] px-2 py-0.5 text-xs font-semibold tabular-nums text-[#1F4E5F]"
                    >
                      <Clock class="size-3 text-[#8C6D46]" />
                      {{ item.timeSlot }}
                    </span>

                    <span
                      v-if="day.cities.length > 1"
                      class="inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium"
                      :class="getCityBadgeClass(item.city)"
                    >
                      {{ item.city }}
                    </span>

                    <span
                      v-if="item.priceNote"
                      class="inline-flex items-center gap-1 rounded-full bg-[#C86D51]/14 px-2.5 py-0.5 text-xs font-bold tabular-nums text-[#9E452B] border border-[#C86D51]/30"
                    >
                      <Tag class="size-3" />
                      {{ item.priceNote }}
                    </span>
                  </div>

                  <!-- Activity Title -->
                  <h3 class="mt-2 font-editorial text-base font-bold leading-snug text-[#1C2526]">
                    {{ item.activity }}
                  </h3>

                  <!-- Notes -->
                  <p v-if="item.notes" class="mt-1.5 text-xs leading-relaxed text-[#546163] sm:text-sm">
                    {{ item.notes }}
                  </p>

                  <!-- Google Maps Links -->
                  <div v-if="item.mapLinks?.length" class="mt-2.5 flex flex-wrap items-center gap-1.5">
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

                <!-- Right badges: Status + Transport -->
                <div class="flex flex-wrap items-center gap-2 sm:shrink-0 sm:flex-col sm:items-end">
                  <span
                    v-if="item.status"
                    class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold"
                    :class="getStatusBadgeClass(item.status)"
                  >
                    {{ item.status }}
                  </span>

                  <span
                    v-if="item.transport"
                    class="inline-flex items-center gap-1 rounded-full bg-[#FAF7F2] px-2.5 py-0.5 text-xs font-medium text-[#546163] border border-[#E5DDD0]"
                  >
                    <component :is="getTransportIcon(item.transport)" class="size-3 text-[#1F4E5F]" />
                    {{ item.transport }}
                  </span>
                </div>
              </div>
            </li>
          </ol>
        </div>
      </section>
    </div>
  </div>
</template>

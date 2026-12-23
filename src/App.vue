<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  CalendarDays,
  CheckSquare,
  Compass,
  Plane,
  Search,
  UtensilsCrossed,
  X,
} from 'lucide-vue-next'
import OverviewView from '@/components/OverviewView.vue'
import ItineraryView from '@/components/ItineraryView.vue'
import DiningBudgetView from '@/components/DiningBudgetView.vue'
import ChecklistView from '@/components/ChecklistView.vue'
import SearchOverlay from '@/components/SearchOverlay.vue'
import { useChecklist } from '@/composables/useChecklist'
import { useGlobalSearch, type AppTab, type SearchHit } from '@/composables/useGlobalSearch'
import { tripOverview } from '@/data/itinerary'

const activeTab = ref<AppTab>('overview')
const searchQuery = ref('')
const searchInputRef = ref<HTMLInputElement | null>(null)
const topRowRef = ref<HTMLElement | null>(null)
const topRowHeight = ref(0)
const isHeaderCompact = ref(false)
const isSearchFocused = ref(false)
const highlightedDomId = ref<string | null>(null)
const focusDayNumber = ref<number | null>(null)

let highlightTimer: number | null = null
let lastScrollY = 0
let scrollTicking = false
let topRowResizeObserver: ResizeObserver | null = null

const { doneCount, totalCount } = useChecklist()
const { isSearching, groupedResults, totalMatches } = useGlobalSearch(searchQuery)

const tabs: Array<{
  id: AppTab
  label: string
  shortLabel: string
  icon: typeof Plane
}> = [
  { id: 'overview', label: '總覽與航班', shortLabel: '總覽', icon: Plane },
  { id: 'itinerary', label: '每日行程', shortLabel: '行程', icon: CalendarDays },
  { id: 'dining', label: '餐廳與預算', shortLabel: '餐飲預算', icon: UtensilsCrossed },
  { id: 'checklist', label: '行前檢核', shortLabel: '檢核', icon: CheckSquare },
]

function switchTab(tab: AppTab) {
  activeTab.value = tab
  searchQuery.value = ''
  isHeaderCompact.value = false
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function clearSearch() {
  searchQuery.value = ''
  searchInputRef.value?.blur()
}

async function handleSelectSearchHit(hit: SearchHit) {
  activeTab.value = hit.targetTab
  if (hit.dayNumber !== undefined) {
    focusDayNumber.value = hit.dayNumber
  }
  searchQuery.value = ''

  await nextTick()
  // Allow v-show / tab mount to settle
  requestAnimationFrame(() => {
    let targetEl = document.getElementById(hit.targetDomId)
    if (targetEl && targetEl.offsetParent === null && hit.targetDomId.startsWith('budget-')) {
      const mobileId = hit.targetDomId.replace('budget-', 'budget-mobile-')
      targetEl = document.getElementById(mobileId) ?? targetEl
    }

    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }

    highlightedDomId.value = hit.targetDomId
    if (highlightTimer !== null) {
      window.clearTimeout(highlightTimer)
    }
    highlightTimer = window.setTimeout(() => {
      highlightedDomId.value = null
      focusDayNumber.value = null
    }, 2100)
  })
}

function handleGlobalKeydown(event: KeyboardEvent) {
  const target = event.target as HTMLElement | null
  const isTyping =
    target?.tagName === 'INPUT' ||
    target?.tagName === 'TEXTAREA' ||
    target?.isContentEditable

  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    isHeaderCompact.value = false
    searchInputRef.value?.focus()
    searchInputRef.value?.select()
    return
  }

  if (event.key === '/' && !isTyping) {
    event.preventDefault()
    isHeaderCompact.value = false
    searchInputRef.value?.focus()
    return
  }

  if (event.key === 'Escape' && (isSearching.value || document.activeElement === searchInputRef.value)) {
    event.preventDefault()
    clearSearch()
  }
}

function measureTopRow() {
  if (topRowRef.value) {
    topRowHeight.value = topRowRef.value.getBoundingClientRect().height
  }
}

function updateHeaderCompactState() {
  scrollTicking = false
  const currentY = Math.max(0, window.scrollY)
  const delta = currentY - lastScrollY

  if (isSearching.value || isSearchFocused.value || currentY <= 16) {
    isHeaderCompact.value = false
    lastScrollY = currentY
    return
  }

  // Ignore elastic overscroll bounce at the bottom of the page
  const maxScrollY = document.documentElement.scrollHeight - window.innerHeight
  if (maxScrollY > 0 && currentY >= maxScrollY - 4) {
    lastScrollY = currentY
    return
  }

  if (Math.abs(delta) < 6) {
    return
  }

  const hideThreshold = Math.max(topRowHeight.value, 48)
  if (delta > 0 && currentY > hideThreshold) {
    isHeaderCompact.value = true
  } else if (delta < 0) {
    isHeaderCompact.value = false
  }

  lastScrollY = currentY
}

function handleScroll() {
  if (!scrollTicking) {
    scrollTicking = true
    window.requestAnimationFrame(updateHeaderCompactState)
  }
}

watch(isSearching, (searching) => {
  if (searching) {
    isHeaderCompact.value = false
  }
})

onMounted(() => {
  lastScrollY = Math.max(0, window.scrollY)
  measureTopRow()
  if (typeof ResizeObserver !== 'undefined' && topRowRef.value) {
    topRowResizeObserver = new ResizeObserver(measureTopRow)
    topRowResizeObserver.observe(topRowRef.value)
  }
  window.addEventListener('keydown', handleGlobalKeydown)
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('resize', measureTopRow, { passive: true })
})

onUnmounted(() => {
  topRowResizeObserver?.disconnect()
  window.removeEventListener('keydown', handleGlobalKeydown)
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('resize', measureTopRow)
  if (highlightTimer !== null) {
    window.clearTimeout(highlightTimer)
  }
})
</script>

<template>
  <div class="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1C2526]">
    <!-- Sticky Header & Navigation -->
    <header
      class="sticky top-0 z-40 border-b border-[#E5DDD0] bg-[#FAF7F2]/95 backdrop-blur-md transition-transform duration-200 ease-out will-change-transform motion-reduce:transition-none"
      :class="{ 'shadow-xs': isHeaderCompact }"
      :style="{ transform: isHeaderCompact ? `translateY(-${topRowHeight}px)` : 'translateY(0)' }"
    >
      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <!-- Top Row: Brand + Global Search (slides away on scroll down) -->
        <div
          ref="topRowRef"
          class="flex flex-col gap-3 py-3 transition-opacity duration-150 motion-reduce:transition-none md:flex-row md:items-center md:justify-between"
          :class="isHeaderCompact ? 'pointer-events-none opacity-0' : 'opacity-100'"
          @focusin="isHeaderCompact = false"
        >
          <button
            type="button"
            class="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-[#1F4E5F] rounded-lg cursor-pointer"
            @click="switchTab('overview')"
          >
            <span
              class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#1F4E5F] text-[#D9A05B] shadow-xs"
            >
              <Compass class="size-5" />
            </span>
            <div class="min-w-0">
              <div class="font-editorial text-base font-bold leading-tight text-[#1F4E5F] sm:text-lg">
                龍坡邦 ＆ 河內 跨年手冊
              </div>
              <div class="text-[11px] font-medium tabular-nums text-[#8C6D46]">
                {{ tripOverview.dateRangeLabel }} · {{ tripOverview.totalDays }}天{{ tripOverview.totalNights }}夜
              </div>
            </div>
          </button>

          <!-- Global Instant Search Bar -->
          <div class="relative w-full md:max-w-md">
            <Search
              aria-hidden="true"
              class="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#546163]"
            />
            <input
              ref="searchInputRef"
              v-model="searchQuery"
              type="search"
              autocomplete="off"
              placeholder="搜尋行程、航班、餐廳、簽證…（按 / 或 ⌘K）"
              aria-label="全域搜尋行程、航班、餐廳、預算與行前檢核"
              class="w-full rounded-xl border border-[#DDD3C3] bg-white py-2 pl-10 pr-24 text-sm text-[#1C2526] placeholder:text-[#848F91] focus:border-[#1F4E5F] focus:ring-2 focus:ring-[#1F4E5F]/15 focus:outline-none transition-shadow"
              @focus="isSearchFocused = true; isHeaderCompact = false"
              @blur="isSearchFocused = false"
            />
            <div class="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
              <span
                v-if="isSearching"
                class="rounded-full bg-[#1F4E5F]/10 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#1F4E5F]"
              >
                {{ totalMatches }} 筆
              </span>
              <button
                v-if="isSearching"
                type="button"
                aria-label="清除搜尋"
                class="flex size-6 items-center justify-center rounded-lg text-[#546163] hover:bg-[#F2ECE1] hover:text-[#1C2526] cursor-pointer"
                @click="clearSearch"
              >
                <X class="size-3.5" />
              </button>
              <kbd
                v-else
                class="hidden rounded-md border border-[#E5DDD0] bg-[#FAF7F2] px-1.5 py-0.5 text-[11px] font-medium text-[#546163] sm:inline-block"
              >
                /
              </kbd>
            </div>
          </div>
        </div>

        <!-- Bottom Row: 4 Clear Navigation Tabs -->
        <nav aria-label="行程分頁導覽" class="no-scrollbar -mb-px flex gap-1 overflow-x-auto" role="tablist">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            role="tab"
            type="button"
            :aria-selected="activeTab === tab.id && !isSearching"
            class="group relative flex shrink-0 items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1F4E5F] sm:px-4 cursor-pointer"
            :class="
              activeTab === tab.id && !isSearching
                ? 'border-[#1F4E5F] text-[#1F4E5F]'
                : 'border-transparent text-[#546163] hover:border-[#D9A05B]/50 hover:text-[#1C2526]'
            "
            @click="switchTab(tab.id)"
          >
            <component
              :is="tab.icon"
              class="size-4"
              :class="activeTab === tab.id && !isSearching ? 'text-[#2A9D8F]' : 'text-[#848F91] group-hover:text-[#1F4E5F]'"
            />
            <span class="hidden sm:inline">{{ tab.label }}</span>
            <span class="sm:hidden">{{ tab.shortLabel }}</span>
            <span
              v-if="tab.id === 'checklist'"
              class="rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums"
              :class="
                doneCount === totalCount
                  ? 'bg-[#2A9D8F]/16 text-[#166B61]'
                  : 'bg-[#F2ECE1] text-[#546163]'
              "
            >
              {{ doneCount }}/{{ totalCount }}
            </span>
          </button>
        </nav>
      </div>
    </header>

    <!-- Main Content Area -->
    <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
      <!-- Grouped Instant Search Results -->
      <SearchOverlay
        v-if="isSearching"
        :query="searchQuery.trim()"
        :groups="groupedResults"
        :total-matches="totalMatches"
        @select="handleSelectSearchHit"
        @close="clearSearch"
      />

      <!-- Active Tab View -->
      <template v-else>
        <OverviewView
          v-if="activeTab === 'overview'"
          :checklist-done="doneCount"
          :checklist-total="totalCount"
          :highlighted-dom-id="highlightedDomId"
          @navigate="switchTab"
        />

        <ItineraryView
          v-else-if="activeTab === 'itinerary'"
          :highlighted-dom-id="highlightedDomId"
          :focus-day-number="focusDayNumber"
        />

        <DiningBudgetView
          v-else-if="activeTab === 'dining'"
          :highlighted-dom-id="highlightedDomId"
        />

        <ChecklistView
          v-else-if="activeTab === 'checklist'"
          :highlighted-dom-id="highlightedDomId"
        />
      </template>
    </main>

    <!-- Editorial Footer -->
    <footer class="mt-12 border-t border-[#E5DDD0] bg-[#F5EFE4]/60 py-6 text-center text-xs text-[#546163]">
      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <p class="font-medium text-[#1F4E5F]">
          2026–2027 龍坡邦 ＆ 河內 跨年自由行行程表
        </p>
        <p class="mt-1 text-[11px] text-[#848F91]">
          資料來源：{{ tripOverview.sourceFile }} ｜ 行前檢核進度自動儲存於本機瀏覽器
        </p>
      </div>
    </footer>
  </div>
</template>

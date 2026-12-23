<script setup lang="ts">
import {
  ArrowUpRight,
  CalendarDays,
  CheckSquare,
  Plane,
  SearchX,
  Sparkles,
  UtensilsCrossed,
  Wallet,
  X,
} from 'lucide-vue-next'
import type { SearchGroup, SearchHit } from '@/composables/useGlobalSearch'
import { getStatusBadgeClass } from '@/utils/statusStyles'

defineProps<{
  query: string
  groups: SearchGroup[]
  totalMatches: number
}>()

const emit = defineEmits<{
  select: [hit: SearchHit]
  close: []
}>()

const groupIconMap = {
  schedule: CalendarDays,
  flights: Plane,
  highlights: Sparkles,
  restaurants: UtensilsCrossed,
  budget: Wallet,
  checklist: CheckSquare,
} as const
</script>

<template>
  <section
    aria-label="全域搜尋結果"
    class="rounded-2xl border border-[#E5DDD0] bg-white shadow-[0_14px_38px_-14px_rgba(31,78,95,0.18)] overflow-hidden"
  >
    <div
      class="flex items-center justify-between gap-3 border-b border-[#E5DDD0] bg-[#FAF7F2] px-4 py-3 sm:px-5"
    >
      <div class="text-sm text-[#546163]">
        搜尋「<span class="font-semibold text-[#1F4E5F]">{{ query }}</span>」：共找到
        <span class="font-semibold tabular-nums text-[#1C2526]">{{ totalMatches }}</span> 筆相關項目
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-[#546163] hover:bg-[#E5DDD0]/60 hover:text-[#1C2526] focus-visible:outline-2 focus-visible:outline-[#1F4E5F] transition-colors cursor-pointer"
        @click="emit('close')"
      >
        <X class="size-3.5" />
        <span>關閉</span>
      </button>
    </div>

    <div v-if="groups.length === 0" class="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div class="mb-3 flex size-11 items-center justify-center rounded-full bg-[#F2ECE1] text-[#546163]">
        <SearchX class="size-5" />
      </div>
      <p class="font-editorial text-base font-bold text-[#1C2526]">找不到符合「{{ query }}」的內容</p>
      <p class="mt-1 text-sm text-[#546163]">
        試試看搜尋關鍵字如：Gaspard、瀑布、VN930、e-Visa、普西山、La Badiane
      </p>
    </div>

    <div v-else class="max-h-[65vh] overflow-y-auto divide-y divide-[#EFE8DC]">
      <div v-for="group in groups" :key="group.key" class="p-3 sm:p-4">
        <div class="mb-2 flex items-center gap-2 px-2">
          <component :is="groupIconMap[group.key]" class="size-4 text-[#1F4E5F]" />
          <h3 class="text-xs font-bold tracking-wider text-[#1F4E5F]">
            {{ group.label }}
          </h3>
          <span
            class="rounded-full bg-[#F2ECE1] px-2 py-0.5 text-[11px] font-medium tabular-nums text-[#546163]"
          >
            {{ group.hits.length }}
          </span>
        </div>

        <ul class="space-y-1">
          <li v-for="hit in group.hits" :key="hit.id">
            <button
              type="button"
              class="group flex w-full items-start justify-between gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-[#FAF7F2] focus-visible:outline-2 focus-visible:outline-[#1F4E5F] transition-colors cursor-pointer"
              @click="emit('select', hit)"
            >
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="text-sm font-semibold text-[#1C2526] group-hover:text-[#1F4E5F]">
                    {{ hit.title }}
                  </span>
                  <span
                    v-if="hit.badge"
                    class="inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium"
                    :class="getStatusBadgeClass(hit.badge)"
                  >
                    {{ hit.badge }}
                  </span>
                </div>
                <p v-if="hit.subtitle" class="mt-0.5 line-clamp-2 text-xs text-[#546163]">
                  {{ hit.subtitle }}
                </p>
                <p v-if="hit.meta" class="mt-1 text-[11px] font-medium tabular-nums text-[#8C6D46]">
                  {{ hit.meta }}
                </p>
              </div>
              <span
                class="mt-0.5 flex shrink-0 items-center gap-0.5 rounded-lg bg-[#F2ECE1] px-2 py-1 text-[11px] font-medium text-[#1F4E5F] opacity-80 group-hover:bg-[#1F4E5F] group-hover:text-white group-hover:opacity-100 transition-colors"
              >
                前往
                <ArrowUpRight class="size-3" />
              </span>
            </button>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  Check,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  RotateCcw,
  Shirt,
  Ticket,
} from 'lucide-vue-next'
import { checklistItems } from '@/data/itinerary'
import type { ChecklistCategory } from '@/types/itinerary'
import { useChecklist } from '@/composables/useChecklist'

defineProps<{
  highlightedDomId: string | null
}>()

const { totalCount, doneCount, progressPercent, isDone, toggleItem, resetToDefault } =
  useChecklist()

type FilterMode = '全部' | '未完成' | '已完成'
const filterMode = ref<FilterMode>('全部')

const categoryOrder: ChecklistCategory[] = ['證件簽證', '訂位票券', '衣物裝備', '金融通訊']

const categoryIcons: Record<ChecklistCategory, typeof FileCheck2> = {
  證件簽證: FileCheck2,
  訂位票券: Ticket,
  衣物裝備: Shirt,
  金融通訊: CreditCard,
}

const groupedCategories = computed(() => {
  return categoryOrder
    .map((category) => {
      const allInCat = checklistItems.filter((item) => item.category === category)
      const doneInCat = allInCat.filter((item) => isDone(item.id)).length
      const visibleItems = allInCat.filter((item) => {
        const checked = isDone(item.id)
        if (filterMode.value === '未完成') return !checked
        if (filterMode.value === '已完成') return checked
        return true
      })
      return {
        category,
        total: allInCat.length,
        done: doneInCat,
        items: visibleItems,
      }
    })
    .filter((group) => group.items.length > 0)
})
</script>

<template>
  <div class="space-y-6">
    <!-- Progress & Controls Card -->
    <section class="rounded-2xl border border-[#E5DDD0] bg-white p-5 sm:p-6">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 class="flex items-center gap-2 font-editorial text-xl font-bold text-[#1F4E5F]">
            <CheckCircle2 class="size-5 text-[#2A9D8F]" />
            行前準備檢核清單
          </h2>
          <p class="mt-1 text-xs text-[#546163]">
            勾選進度會自動儲存在此瀏覽器，方便出國前隨時核對
          </p>
        </div>

        <div class="flex items-center gap-3">
          <div class="text-right">
            <span class="font-editorial text-2xl font-bold tabular-nums text-[#1F4E5F]">
              {{ progressPercent }}%
            </span>
            <p class="text-xs tabular-nums text-[#546163]">
              已完成 {{ doneCount }} / {{ totalCount }} 項
            </p>
          </div>
        </div>
      </div>

      <!-- Progress Bar -->
      <div class="mt-4 h-3 w-full overflow-hidden rounded-full bg-[#F2ECE1]">
        <div
          class="h-full rounded-full bg-[#2A9D8F] transition-all duration-300"
          :style="{ width: `${progressPercent}%` }"
        />
      </div>

      <!-- Filter Pills & Reset -->
      <div class="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFE8DC] pt-4">
        <div class="flex items-center gap-1.5" role="group" aria-label="篩選檢核項目狀態">
          <button
            v-for="mode in (['全部', '未完成', '已完成'] as const)"
            :key="mode"
            type="button"
            class="rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#1F4E5F] cursor-pointer"
            :class="
              filterMode === mode
                ? 'border-[#1F4E5F] bg-[#1F4E5F] text-white'
                : 'border-[#E5DDD0] bg-[#FAF7F2] text-[#546163] hover:border-[#1F4E5F]/40 hover:text-[#1C2526]'
            "
            @click="filterMode = mode"
          >
            {{ mode }}
            <span class="ml-1 tabular-nums opacity-80">
              {{
                mode === '全部'
                  ? totalCount
                  : mode === '已完成'
                    ? doneCount
                    : totalCount - doneCount
              }}
            </span>
          </button>
        </div>

        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DDD0] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#546163] hover:border-[#C86D51]/40 hover:text-[#9E452B] focus-visible:outline-2 focus-visible:outline-[#1F4E5F] transition-colors cursor-pointer"
          @click="resetToDefault"
        >
          <RotateCcw class="size-3.5" />
          重設為預設值
        </button>
      </div>
    </section>

    <!-- Empty Filter State -->
    <div
      v-if="groupedCategories.length === 0"
      class="rounded-2xl border border-[#E5DDD0] bg-white px-6 py-12 text-center"
    >
      <p class="font-editorial text-base font-bold text-[#1C2526]">
        {{ filterMode === '未完成' ? '太棒了！所有行前項目都已完成' : '目前尚未有已完成的項目' }}
      </p>
      <button
        type="button"
        class="mt-3 rounded-xl bg-[#1F4E5F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#193F4D] cursor-pointer"
        @click="filterMode = '全部'"
      >
        查看全部清單
      </button>
    </div>

    <!-- Categorized Checklists -->
    <div v-else class="grid gap-5 lg:grid-cols-2">
      <section
        v-for="group in groupedCategories"
        :key="group.category"
        class="overflow-hidden rounded-2xl border border-[#E5DDD0] bg-white"
      >
        <div class="flex items-center justify-between border-b border-[#E5DDD0] bg-[#FAF7F2] px-5 py-3.5">
          <h3 class="flex items-center gap-2 font-editorial text-base font-bold text-[#1F4E5F]">
            <component :is="categoryIcons[group.category]" class="size-4 text-[#D9A05B]" />
            {{ group.category }}
          </h3>
          <span class="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#546163] border border-[#E5DDD0]">
            {{ group.done }} / {{ group.total }}
          </span>
        </div>

        <ul class="divide-y divide-[#EFE8DC]">
          <li
            v-for="item in group.items"
            :id="`checklist-${item.id}`"
            :key="item.id"
            class="scroll-anchor transition-colors"
            :class="{ 'jump-highlight': highlightedDomId === `checklist-${item.id}` }"
          >
            <label
              class="flex cursor-pointer items-start gap-3.5 px-5 py-4 hover:bg-[#FAF7F2]/70 transition-colors"
            >
              <input
                type="checkbox"
                :checked="isDone(item.id)"
                class="sr-only peer"
                @change="toggleItem(item.id)"
              />
              <span
                aria-hidden="true"
                class="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#1F4E5F]"
                :class="
                  isDone(item.id)
                    ? 'border-[#2A9D8F] bg-[#2A9D8F] text-white'
                    : 'border-[#C9BFA9] bg-white text-transparent'
                "
              >
                <Check class="size-3.5 stroke-[3]" />
              </span>

              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span
                    class="text-sm font-semibold transition-colors"
                    :class="isDone(item.id) ? 'text-[#848F91] line-through' : 'text-[#1C2526]'"
                  >
                    {{ item.item }}
                  </span>
                  <span
                    class="rounded-full px-2 py-0.5 text-[11px] font-medium"
                    :class="
                      isDone(item.id)
                        ? 'bg-[#2A9D8F]/14 text-[#166B61]'
                        : 'bg-[#C86D51]/12 text-[#9E452B]'
                    "
                  >
                    {{ isDone(item.id) ? '已完成' : '待確認' }}
                  </span>
                </div>
                <p
                  class="mt-1 text-xs leading-relaxed"
                  :class="isDone(item.id) ? 'text-[#9BA5A7]' : 'text-[#546163]'"
                >
                  {{ item.detail }}
                </p>
              </div>
            </label>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

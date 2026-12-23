<script setup lang="ts">
import { computed, ref } from 'vue'
import { CalendarClock, ExternalLink, MapPin, Users, UtensilsCrossed, Wallet } from 'lucide-vue-next'
import { budgetItems, budgetSummary, restaurants } from '@/data/itinerary'
import type { BudgetCategory, RestaurantCity } from '@/types/itinerary'
import {
  budgetCategoryMeta,
  formatNTD,
  getCityBadgeClass,
  getStatusBadgeClass,
} from '@/utils/statusStyles'

defineProps<{
  highlightedDomId: string | null
}>()

const selectedRestaurantCity = ref<'全部' | RestaurantCity>('全部')
const travelerCount = ref<number>(1)
const presetCounts = [1, 2, 3, 4]

const filteredRestaurants = computed(() => {
  if (selectedRestaurantCity.value === '全部') return restaurants
  return restaurants.filter((r) => r.city === selectedRestaurantCity.value)
})

function updateCustomTravelers(event: Event) {
  const input = event.target as HTMLInputElement
  const parsed = Number.parseInt(input.value, 10)
  if (!Number.isNaN(parsed)) {
    travelerCount.value = Math.min(20, Math.max(1, parsed))
  }
}

const categoryBreakdown = computed(() => {
  const order: BudgetCategory[] = ['餐飲', '門票體驗', '簽證', '交通']
  const totalPerPerson = budgetSummary.totalPerPersonNTD
  return order.map((cat) => {
    const perPerson = budgetItems
      .filter((item) => item.category === cat)
      .reduce((sum, item) => sum + item.subtotalNTD, 0)
    const percent = totalPerPerson > 0 ? Math.round((perPerson / totalPerPerson) * 100) : 0
    return {
      category: cat,
      perPerson,
      scaledTotal: perPerson * travelerCount.value,
      percent,
      meta: budgetCategoryMeta[cat],
    }
  })
})

const scaledGrandTotal = computed(() => budgetSummary.totalPerPersonNTD * travelerCount.value)
</script>

<template>
  <div class="space-y-10">
    <!-- Section 1: Curated Restaurants -->
    <section aria-labelledby="heading-restaurants">
      <div class="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-[#E5DDD0] pb-3">
        <div>
          <h2 id="heading-restaurants" class="flex items-center gap-2 font-editorial text-xl font-bold text-[#1F4E5F]">
            <UtensilsCrossed class="size-5 text-[#C86D51]" />
            精選推薦餐廳
          </h2>
          <p class="mt-0.5 text-xs text-[#546163]">龍坡邦跨年法式大餐、河畔料理與河內 Fine Dining 口袋名單</p>
        </div>

        <div class="flex items-center gap-1.5" role="group" aria-label="篩選餐廳城市">
          <button
            v-for="city in (['全部', '龍坡邦', '河內'] as const)"
            :key="city"
            type="button"
            class="rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#1F4E5F] cursor-pointer"
            :class="
              selectedRestaurantCity === city
                ? 'border-[#1F4E5F] bg-[#1F4E5F] text-white'
                : 'border-[#E5DDD0] bg-white text-[#546163] hover:border-[#1F4E5F]/40 hover:text-[#1C2526]'
            "
            @click="selectedRestaurantCity = city"
          >
            {{ city }}
          </button>
        </div>
      </div>

      <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <article
          v-for="rest in filteredRestaurants"
          :id="`restaurant-${rest.id}`"
          :key="rest.id"
          class="scroll-anchor flex flex-col justify-between rounded-2xl border border-[#E5DDD0] bg-white p-5"
          :class="{ 'jump-highlight': highlightedDomId === `restaurant-${rest.id}` }"
        >
          <div>
            <div class="flex items-center justify-between gap-2">
              <span
                class="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold"
                :class="getCityBadgeClass(rest.city)"
              >
                <MapPin class="size-3" />
                {{ rest.city }}
              </span>
              <span
                class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium"
                :class="getStatusBadgeClass(rest.status)"
              >
                {{ rest.status }}
              </span>
            </div>

            <h3 class="mt-3 font-editorial text-lg font-bold text-[#1C2526]">
              {{ rest.name }}
            </h3>

            <div class="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#546163]">
              <span class="font-medium text-[#1F4E5F]">{{ rest.cuisine }}</span>
              <span class="text-[#D4C8B8]">｜</span>
              <span class="inline-flex items-center gap-1 text-[#8C6D46]">
                <CalendarClock class="size-3.5" />
                {{ rest.suggestedSlot }}
              </span>
            </div>

            <p class="mt-3 text-xs leading-relaxed text-[#546163]">
              {{ rest.highlights }}
            </p>
          </div>

          <div class="mt-4 flex items-center justify-between gap-2 border-t border-dashed border-[#E5DDD0] pt-3">
            <div>
              <span class="text-xs text-[#546163]">預估消費 </span>
              <span class="font-editorial text-base font-bold tabular-nums text-[#1F4E5F]">
                約 {{ formatNTD(rest.estimatedPerPersonNTD) }}
                <span class="font-sans text-xs font-normal text-[#546163]">/ 人</span>
              </span>
            </div>
            <a
              v-if="rest.mapUrl"
              :href="rest.mapUrl"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="`在 Google Maps 開啟 ${rest.name}`"
              class="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#1F4E5F]/20 bg-[#1F4E5F]/[0.05] px-2.5 py-1 text-xs font-medium text-[#1F4E5F] hover:border-[#1F4E5F] hover:bg-[#1F4E5F] hover:text-white focus-visible:outline-2 focus-visible:outline-[#1F4E5F] transition-colors"
            >
              <MapPin class="size-3 shrink-0" />
              <span>地圖</span>
              <ExternalLink class="size-2.5 shrink-0 opacity-70" />
            </a>
          </div>
        </article>
      </div>
    </section>

    <!-- Section 2: Budget Breakdown & Traveler Multiplier -->
    <section aria-labelledby="heading-budget" class="space-y-5">
      <div class="flex flex-wrap items-end justify-between gap-3 border-b border-[#E5DDD0] pb-3">
        <div>
          <h2 id="heading-budget" class="flex items-center gap-2 font-editorial text-xl font-bold text-[#1F4E5F]">
            <Wallet class="size-5 text-[#2A9D8F]" />
            費用預算試算
          </h2>
          <p class="mt-0.5 text-xs text-[#546163]">
            {{ budgetSummary.excludesNote }}（{{ budgetSummary.estimateNote }}）
          </p>
        </div>

        <!-- Traveler Multiplier Controls -->
        <div
          class="flex flex-wrap items-center gap-2 rounded-2xl border border-[#E5DDD0] bg-white px-3 py-2"
          role="group"
          aria-label="旅伴人數試算"
        >
          <span class="inline-flex items-center gap-1 text-xs font-semibold text-[#1F4E5F]">
            <Users class="size-3.5" />
            人數：
          </span>
          <button
            v-for="count in presetCounts"
            :key="count"
            type="button"
            class="rounded-lg px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-[#1F4E5F] cursor-pointer"
            :class="
              travelerCount === count
                ? 'bg-[#1F4E5F] text-white'
                : 'bg-[#FAF7F2] text-[#546163] hover:bg-[#F2ECE1] hover:text-[#1C2526]'
            "
            @click="travelerCount = count"
          >
            {{ count }}人
          </button>
          <label class="inline-flex items-center gap-1 text-xs text-[#546163]">
            <span>自訂</span>
            <input
              type="number"
              min="1"
              max="20"
              :value="travelerCount"
              aria-label="自訂旅伴人數"
              class="w-14 rounded-lg border border-[#E5DDD0] bg-[#FAF7F2] px-2 py-1 text-center text-xs font-semibold tabular-nums text-[#1C2526] focus:border-[#1F4E5F] focus:outline-none"
              @input="updateCustomTravelers"
            />
          </label>
        </div>
      </div>

      <!-- Budget Summary & Visual Category Bar -->
      <div class="rounded-2xl border border-[#E5DDD0] bg-white p-5 sm:p-6">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="text-xs font-semibold text-[#546163]">
              {{ travelerCount === 1 ? '每人預估總計' : `${travelerCount} 人同行預估總計` }}
            </p>
            <p class="mt-1 font-editorial text-3xl font-bold tabular-nums text-[#1F4E5F] sm:text-4xl">
              {{ formatNTD(scaledGrandTotal) }}
            </p>
            <p v-if="travelerCount > 1" class="mt-1 text-xs tabular-nums text-[#546163]">
              每人平均 {{ formatNTD(budgetSummary.totalPerPersonNTD) }} × {{ travelerCount }} 人
            </p>
          </div>
          <p class="text-xs text-[#8C6D46]">
            ※ 皆為當地花費估算，不含國際/國內機票與飯店住宿費用
          </p>
        </div>

        <!-- Stacked Horizontal Bar -->
        <div class="mt-5">
          <div class="flex h-3.5 w-full overflow-hidden rounded-full bg-[#F2ECE1]" role="img" aria-label="各類別預算比例長條圖">
            <div
              v-for="cat in categoryBreakdown"
              :key="cat.category"
              :style="{ width: `${cat.percent}%`, backgroundColor: cat.meta.color }"
              :title="`${cat.category}: ${cat.percent}%`"
              class="h-full transition-all duration-300"
            />
          </div>

          <div class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div
              v-for="cat in categoryBreakdown"
              :key="cat.category"
              class="rounded-xl border border-[#EFE8DC] bg-[#FAF7F2] p-3"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C2526]">
                  <span
                    class="size-2.5 rounded-full"
                    :style="{ backgroundColor: cat.meta.color }"
                  />
                  {{ cat.category }}
                </span>
                <span class="text-xs font-semibold tabular-nums text-[#546163]">
                  {{ cat.percent }}%
                </span>
              </div>
              <p class="mt-1.5 font-editorial text-base font-bold tabular-nums text-[#1F4E5F]">
                {{ formatNTD(cat.scaledTotal) }}
              </p>
              <p v-if="travelerCount > 1" class="text-[11px] tabular-nums text-[#546163]">
                每人 {{ formatNTD(cat.perPerson) }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Detailed Budget Items Table / Cards -->
      <div class="overflow-hidden rounded-2xl border border-[#E5DDD0] bg-white">
        <!-- Desktop Table -->
        <div class="hidden overflow-x-auto md:block">
          <table class="w-full text-left text-sm">
            <thead>
              <tr class="border-b border-[#E5DDD0] bg-[#FAF7F2] text-xs font-semibold text-[#546163]">
                <th class="px-5 py-3.5">類別</th>
                <th class="px-4 py-3.5">項目說明</th>
                <th class="px-4 py-3.5 text-right">每人單價 × 數量</th>
                <th class="px-4 py-3.5 text-right">
                  {{ travelerCount === 1 ? '每人小計' : `${travelerCount} 人小計` }}
                </th>
                <th class="px-5 py-3.5">備註</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#EFE8DC]">
              <tr
                v-for="item in budgetItems"
                :id="`budget-${item.id}`"
                :key="item.id"
                class="scroll-anchor hover:bg-[#FAF7F2]/60 transition-colors"
                :class="{ 'jump-highlight': highlightedDomId === `budget-${item.id}` }"
              >
                <td class="px-5 py-3.5 align-top">
                  <span
                    class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold"
                    :class="[
                      budgetCategoryMeta[item.category].bgLight,
                      budgetCategoryMeta[item.category].textClass,
                      budgetCategoryMeta[item.category].borderClass,
                    ]"
                  >
                    {{ item.category }}
                  </span>
                </td>
                <td class="px-4 py-3.5 align-top font-medium text-[#1C2526]">
                  {{ item.description }}
                </td>
                <td class="px-4 py-3.5 align-top text-right text-xs tabular-nums text-[#546163]">
                  {{ formatNTD(item.unitPriceNTD) }} × {{ item.quantity }} {{ item.unit }}
                </td>
                <td class="px-4 py-3.5 align-top text-right font-bold tabular-nums text-[#1F4E5F]">
                  {{ formatNTD(item.subtotalNTD * travelerCount) }}
                  <div v-if="travelerCount > 1" class="text-[11px] font-normal text-[#546163]">
                    每人 {{ formatNTD(item.subtotalNTD) }}
                  </div>
                </td>
                <td class="px-5 py-3.5 align-top text-xs text-[#546163]">
                  {{ item.notes || '—' }}
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="border-t-2 border-[#E5DDD0] bg-[#FAF7F2] font-bold">
                <td colspan="3" class="px-5 py-4 text-right text-sm text-[#1C2526]">
                  {{ travelerCount === 1 ? '每人預算總計' : `${travelerCount} 人預算總計` }}
                </td>
                <td class="px-4 py-4 text-right font-editorial text-lg tabular-nums text-[#1F4E5F]">
                  {{ formatNTD(scaledGrandTotal) }}
                </td>
                <td class="px-5 py-4 text-xs font-normal text-[#546163]">
                  {{ budgetSummary.estimateNote }}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <!-- Mobile Stacked Budget Rows -->
        <ul class="divide-y divide-[#EFE8DC] md:hidden">
          <li
            v-for="item in budgetItems"
            :id="`budget-mobile-${item.id}`"
            :key="item.id"
            class="p-4"
            :class="{ 'jump-highlight': highlightedDomId === `budget-${item.id}` }"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0 flex-1">
                <span
                  class="inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold"
                  :class="[
                    budgetCategoryMeta[item.category].bgLight,
                    budgetCategoryMeta[item.category].textClass,
                    budgetCategoryMeta[item.category].borderClass,
                  ]"
                >
                  {{ item.category }}
                </span>
                <p class="mt-1.5 text-sm font-semibold text-[#1C2526]">
                  {{ item.description }}
                </p>
                <p class="mt-1 text-xs tabular-nums text-[#546163]">
                  {{ formatNTD(item.unitPriceNTD) }} × {{ item.quantity }} {{ item.unit }}
                </p>
                <p v-if="item.notes" class="mt-1 text-xs text-[#8C6D46]">
                  {{ item.notes }}
                </p>
              </div>
              <div class="shrink-0 text-right">
                <p class="font-editorial text-base font-bold tabular-nums text-[#1F4E5F]">
                  {{ formatNTD(item.subtotalNTD * travelerCount) }}
                </p>
                <p v-if="travelerCount > 1" class="text-[11px] tabular-nums text-[#546163]">
                  每人 {{ formatNTD(item.subtotalNTD) }}
                </p>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>

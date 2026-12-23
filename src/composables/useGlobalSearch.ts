import { computed, type Ref } from 'vue'
import {
  budgetItems,
  checklistItems,
  flights,
  highlights,
  hotels,
  restaurants,
  scheduleItems,
} from '@/data/itinerary'

export type AppTab = 'overview' | 'itinerary' | 'dining' | 'checklist'

export interface SearchHit {
  id: string
  targetTab: AppTab
  targetDomId: string
  dayNumber?: number
  group: 'schedule' | 'flights' | 'highlights' | 'restaurants' | 'budget' | 'checklist'
  title: string
  subtitle: string
  meta?: string
  badge?: string
}

export interface SearchGroup {
  key: SearchHit['group']
  label: string
  hits: SearchHit[]
}

function matchesQuery(fields: Array<string | number | undefined>, terms: string[]): boolean {
  const haystack = fields
    .filter((f) => f !== undefined && f !== null && f !== '')
    .join(' ')
    .toLowerCase()
  return terms.every((term) => haystack.includes(term))
}

export function useGlobalSearch(query: Ref<string>) {
  const normalizedTerms = computed(() =>
    query.value
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean),
  )

  const isSearching = computed(() => normalizedTerms.value.length > 0)

  const groupedResults = computed<SearchGroup[]>(() => {
    const terms = normalizedTerms.value
    if (terms.length === 0) return []

    const scheduleHits: SearchHit[] = scheduleItems
      .filter((item) =>
        matchesQuery(
          [
            `day ${item.dayNumber}`,
            `第${item.dayNumber}天`,
            item.date,
            item.weekday,
            item.city,
            item.timeSlot,
            item.activity,
            item.transport,
            item.notes,
            item.hotel,
            item.status,
            item.priceNote,
          ],
          terms,
        ),
      )
      .map((item) => ({
        id: `search-${item.id}`,
        targetTab: 'itinerary',
        targetDomId: `schedule-${item.id}`,
        dayNumber: item.dayNumber,
        group: 'schedule',
        title: item.activity,
        subtitle: item.notes || `${item.transport}${item.hotel ? ` · ${item.hotel}` : ''}`,
        meta: `Day ${item.dayNumber} (${item.date}) · ${item.timeSlot}`,
        badge: item.status || item.city,
      }))

    const flightHits: SearchHit[] = [
      ...flights
        .filter((f) => matchesQuery([f.date, f.weekday, f.flightNumber, f.route, f.notes, f.status], terms))
        .map((f) => ({
          id: `search-${f.id}`,
          targetTab: 'overview' as AppTab,
          targetDomId: `flight-${f.id}`,
          group: 'flights' as const,
          title: `${f.flightNumber} · ${f.route}`,
          subtitle: f.notes,
          meta: `${f.date} (${f.weekday})`,
          badge: f.status,
        })),
      ...hotels
        .filter((h) =>
          matchesQuery([h.name, h.city, h.checkIn, h.checkOut, h.status, h.includesBreakfast ? '含早餐' : ''], terms),
        )
        .map((h) => ({
          id: `search-${h.id}`,
          targetTab: 'overview' as AppTab,
          targetDomId: `hotel-${h.id}`,
          group: 'flights' as const,
          title: h.name,
          subtitle: `${h.city}住宿 · ${h.checkIn}–${h.checkOut}（${h.nights}晚）`,
          meta: '住宿資訊',
          badge: h.status === '待確認' ? h.status : h.includesBreakfast ? '含早餐' : `${h.nights} 晚`,
        })),
    ]

    const highlightHits: SearchHit[] = highlights
      .filter((h) =>
        matchesQuery([h.category, h.item, h.dateLocation, h.description, h.bookingStatus, h.notes], terms),
      )
      .map((h) => ({
        id: `search-${h.id}`,
        targetTab: 'overview',
        targetDomId: `highlight-${h.id}`,
        group: 'highlights',
        title: h.item,
        subtitle: h.description,
        meta: `${h.category} · ${h.dateLocation}`,
        badge: h.bookingStatus,
      }))

    const restaurantHits: SearchHit[] = restaurants
      .filter((r) =>
        matchesQuery([r.city, r.name, r.cuisine, r.suggestedSlot, r.highlights, r.status, r.estimatedPerPersonNTD], terms),
      )
      .map((r) => ({
        id: `search-${r.id}`,
        targetTab: 'dining',
        targetDomId: `restaurant-${r.id}`,
        group: 'restaurants',
        title: r.name,
        subtitle: r.highlights,
        meta: `${r.city} · ${r.suggestedSlot} · 約 NT$ ${r.estimatedPerPersonNTD.toLocaleString('zh-TW')}/人`,
        badge: r.status,
      }))

    const budgetHits: SearchHit[] = budgetItems
      .filter((b) => matchesQuery([b.category, b.description, b.notes, b.subtotalNTD], terms))
      .map((b) => ({
        id: `search-${b.id}`,
        targetTab: 'dining',
        targetDomId: `budget-${b.id}`,
        group: 'budget',
        title: b.description,
        subtitle: b.notes || `${b.quantity} ${b.unit} × NT$ ${b.unitPriceNTD.toLocaleString('zh-TW')}`,
        meta: `${b.category} · 每人 NT$ ${b.subtotalNTD.toLocaleString('zh-TW')}`,
        badge: b.category,
      }))

    const checklistHits: SearchHit[] = checklistItems
      .filter((c) => matchesQuery([c.category, c.item, c.detail, c.status], terms))
      .map((c) => ({
        id: `search-${c.id}`,
        targetTab: 'checklist',
        targetDomId: `checklist-${c.id}`,
        group: 'checklist',
        title: c.item,
        subtitle: c.detail,
        meta: c.category,
        badge: c.category,
      }))

    const allGroups: SearchGroup[] = [
      { key: 'schedule', label: '每日行程', hits: scheduleHits },
      { key: 'flights', label: '航班與住宿', hits: flightHits },
      { key: 'highlights', label: '行程亮點與預訂', hits: highlightHits },
      { key: 'restaurants', label: '推薦餐廳', hits: restaurantHits },
      { key: 'budget', label: '預算項目', hits: budgetHits },
      { key: 'checklist', label: '行前檢核', hits: checklistHits },
    ]

    return allGroups.filter((g) => g.hits.length > 0)
  })

  const totalMatches = computed(() =>
    groupedResults.value.reduce((sum, group) => sum + group.hits.length, 0),
  )

  return {
    isSearching,
    groupedResults,
    totalMatches,
  }
}

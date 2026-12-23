import type { BudgetCategory, HighlightCategory, ScheduleCity, ScheduleStatus } from '@/types/itinerary'

export function getStatusBadgeClass(status: ScheduleStatus | string): string {
  switch (status) {
    case '已訂位':
    case '已訂票':
    case '已完成':
    case '已確認':
      return 'bg-[#2A9D8F]/14 text-[#166B61] border-[#2A9D8F]/30'
    case '建議預訂':
    case '建議先預約':
    case '推薦首選':
      return 'bg-[#D9A05B]/18 text-[#8C5B1A] border-[#D9A05B]/40'
    case '待訂位':
    case '待確認':
      return 'bg-[#C86D51]/14 text-[#9E452B] border-[#C86D51]/35'
    case '待出發':
    case '現場購票':
      return 'bg-[#1F4E5F]/10 text-[#1F4E5F] border-[#1F4E5F]/20'
    case '彈性安排':
    case '自由參與':
    case '備選':
      return 'bg-[#546163]/10 text-[#495557] border-[#546163]/20'
    case '已排除':
      return 'bg-stone-200/80 text-stone-500 border-stone-300/80 line-through'
    default:
      return 'bg-[#F2ECE1] text-[#546163] border-[#E5DDD0]'
  }
}

export function getCityBadgeClass(city: ScheduleCity | '龍坡邦' | '河內' | '移動日' | string): string {
  if (city === '龍坡邦') {
    return 'bg-[#D9A05B]/16 text-[#865518] border-[#D9A05B]/35'
  }
  if (city === '河內') {
    return 'bg-[#2A9D8F]/14 text-[#166B61] border-[#2A9D8F]/30'
  }
  return 'bg-[#C86D51]/14 text-[#9E452B] border-[#C86D51]/35'
}

export function getHighlightCategoryClass(category: HighlightCategory): string {
  switch (category) {
    case '已訂餐廳':
      return 'bg-[#2A9D8F]/14 text-[#166B61] border-[#2A9D8F]/30'
    case '必排景點':
      return 'bg-[#1F4E5F]/10 text-[#1F4E5F] border-[#1F4E5F]/20'
    case '必排體驗':
      return 'bg-[#D9A05B]/18 text-[#8C5B1A] border-[#D9A05B]/40'
    case '推薦餐廳':
      return 'bg-[#C86D51]/14 text-[#9E452B] border-[#C86D51]/35'
    case '排除景點':
      return 'bg-stone-200/80 text-stone-600 border-stone-300'
  }
}

export const budgetCategoryMeta: Record<
  BudgetCategory,
  { color: string; bgLight: string; textClass: string; borderClass: string }
> = {
  餐飲: {
    color: '#C86D51',
    bgLight: 'bg-[#C86D51]/12',
    textClass: 'text-[#9E452B]',
    borderClass: 'border-[#C86D51]/30',
  },
  門票體驗: {
    color: '#2A9D8F',
    bgLight: 'bg-[#2A9D8F]/12',
    textClass: 'text-[#166B61]',
    borderClass: 'border-[#2A9D8F]/30',
  },
  簽證: {
    color: '#1F4E5F',
    bgLight: 'bg-[#1F4E5F]/10',
    textClass: 'text-[#1F4E5F]',
    borderClass: 'border-[#1F4E5F]/25',
  },
  交通: {
    color: '#D9A05B',
    bgLight: 'bg-[#D9A05B]/16',
    textClass: 'text-[#8C5B1A]',
    borderClass: 'border-[#D9A05B]/35',
  },
}

export function formatNTD(amount: number): string {
  return `NT$ ${amount.toLocaleString('zh-TW')}`
}

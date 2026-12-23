export type ScheduleStatus =
  | '已訂票'
  | '已訂位'
  | '待出發'
  | '彈性安排'
  | '建議預訂'
  | '待訂位'
  | ''

export type HighlightCategory =
  | '已訂餐廳'
  | '必排景點'
  | '必排體驗'
  | '排除景點'
  | '推薦餐廳'

export type RestaurantCity = '龍坡邦' | '河內'

export type BudgetCategory = '簽證' | '交通' | '門票體驗' | '餐飲'

export type ChecklistCategory = '證件簽證' | '訂位票券' | '衣物裝備' | '金融通訊'

export type ChecklistStatus = '已完成' | '待確認'

export type ScheduleCity = '龍坡邦' | '龍坡邦 → 河內' | '河內' | '河內 → 台北'

export interface MapLink {
  label: string
  url: string
}

export interface TripOverview {
  title: string
  subtitle: string
  startDate: string
  endDate: string
  dateRangeLabel: string
  totalDays: number
  totalNights: number
  totalScheduleItems: number
  estimatedBudgetNTD: number
  laosVisaEstimateNTD: number
  sourceFile: string
}

export interface FlightInfo {
  id: string
  date: string
  weekday: string
  flightNumber: string
  route: string
  notes: string
  status: string
}

export interface TripHighlight {
  id: string
  category: HighlightCategory
  item: string
  dateLocation: string
  description: string
  bookingStatus: string
  notes: string
  mapLinks?: MapLink[]
}

export interface HotelStay {
  id: string
  name: string
  city: string
  checkIn: string
  checkOut: string
  nights: number
  includesBreakfast: boolean
  dates: string[]
  status: '已確認' | '待確認'
  mapUrl?: string
}

export interface ScheduleItem {
  id: string
  excelRow: number
  dayNumber: number
  date: string
  fullDate: string
  weekday: string
  city: ScheduleCity
  timeSlot: string
  activity: string
  transport: string
  notes: string
  hotel?: string
  status: ScheduleStatus
  priceNote?: string
  mapLinks?: MapLink[]
}

export interface DayPlan {
  dayNumber: number
  date: string
  fullDate: string
  weekday: string
  cities: ScheduleCity[]
  primaryCity: '龍坡邦' | '河內' | '移動日'
  hotel?: string
  items: ScheduleItem[]
}

export interface RestaurantRecommendation {
  id: string
  city: RestaurantCity
  name: string
  cuisine: string
  suggestedSlot: string
  highlights: string
  estimatedPerPersonNTD: number
  status: string
  mapUrl?: string
}

export interface BudgetItem {
  id: string
  category: BudgetCategory
  description: string
  quantity: number
  unit: string
  unitPriceNTD: number
  subtotalNTD: number
  notes: string
}

export interface BudgetSummary {
  totalPerPersonNTD: number
  excludesNote: string
  estimateNote: string
}

export interface ChecklistItem {
  id: string
  category: ChecklistCategory
  item: string
  detail: string
  status: ChecklistStatus
  defaultDone: boolean
}

export interface ItineraryData {
  overview: TripOverview
  flights: FlightInfo[]
  highlights: TripHighlight[]
  hotels: HotelStay[]
  scheduleItems: ScheduleItem[]
  days: DayPlan[]
  restaurants: RestaurantRecommendation[]
  budgetItems: BudgetItem[]
  budgetSummary: BudgetSummary
  checklistItems: ChecklistItem[]
}

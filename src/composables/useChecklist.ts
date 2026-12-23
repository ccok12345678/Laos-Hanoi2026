import { computed, ref, watch } from 'vue'
import { checklistItems } from '@/data/itinerary'

const STORAGE_KEY = 'laos-hanoi-2026-checklist-v1'

function buildDefaultState(): Record<string, boolean> {
  const initial: Record<string, boolean> = {}
  for (const item of checklistItems) {
    initial[item.id] = item.defaultDone
  }
  return initial
}

function loadSavedState(): Record<string, boolean> {
  const defaults = buildDefaultState()
  if (typeof window === 'undefined') return defaults
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaults
    const parsed = JSON.parse(raw) as Record<string, unknown>
    const merged: Record<string, boolean> = { ...defaults }
    for (const item of checklistItems) {
      if (typeof parsed[item.id] === 'boolean') {
        merged[item.id] = parsed[item.id] as boolean
      }
    }
    return merged
  } catch {
    return defaults
  }
}

const checkedMap = ref<Record<string, boolean>>(loadSavedState())

watch(
  checkedMap,
  (val) => {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
    } catch {
      // Ignore storage quota / private mode failures
    }
  },
  { deep: true },
)

export function useChecklist() {
  const totalCount = checklistItems.length

  const doneCount = computed(() =>
    checklistItems.reduce((acc, item) => acc + (checkedMap.value[item.id] ? 1 : 0), 0),
  )

  const progressPercent = computed(() =>
    totalCount === 0 ? 0 : Math.round((doneCount.value / totalCount) * 100),
  )

  function isDone(id: string): boolean {
    return Boolean(checkedMap.value[id])
  }

  function toggleItem(id: string) {
    checkedMap.value = {
      ...checkedMap.value,
      [id]: !checkedMap.value[id],
    }
  }

  function resetToDefault() {
    checkedMap.value = buildDefaultState()
  }

  return {
    checkedMap,
    totalCount,
    doneCount,
    progressPercent,
    isDone,
    toggleItem,
    resetToDefault,
  }
}

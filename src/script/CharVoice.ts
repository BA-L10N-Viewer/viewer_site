import { SchaleDbStuInfoFullVoicelineCategory } from '@/types/OutsourcedData'
import type {
  NexonCharVoiceNormal,
  NexonCharVoiceNormalEntry,
  NexonCharVoiceNormalGroup
} from '@/types/OutsourcedDataVoice'

export type CostumeFilterValue = number | 'all'

export function findFirstAvailableTabName(
  dataVoiceAvailabilityList: boolean[],
  dataVoiceAvailabilityListName: SchaleDbStuInfoFullVoicelineCategory[]
) {
  for (let i = 0; i < 4; i++) {
    if (dataVoiceAvailabilityList[i]) return dataVoiceAvailabilityListName[i]
  }
  return 'Normal'
}

export function getEntryMaxCostumes(entry: NexonCharVoiceNormalEntry): number {
  let max = 1
  for (const arr of Object.values(entry.Transcription || {})) {
    if (Array.isArray(arr) && arr.length > max) {
      max = arr.length
    }
  }
  return max
}

export function getGroupMaxCostumes(group: NexonCharVoiceNormalGroup): number {
  let max = 1
  for (const entry of group.Data || []) {
    const entryMax = getEntryMaxCostumes(entry)
    if (entryMax > max) max = entryMax
  }
  return max
}

export function getCategoryMaxCostumes(category?: NexonCharVoiceNormal): number {
  let max = 1
  for (const group of category || []) {
    const groupMax = getGroupMaxCostumes(group)
    if (groupMax > max) max = groupMax
  }
  return max
}

/**
 * Returns true when the entry has a populated slot at `costumePos` in at least one language.
 * Existing lines with empty subtitles store `[""]` (length 1), whereas slots belonging only
 * to another costume store `[]` (length 0) or are omitted.
 */
export function entryHasCostumeSlot(
  entry: NexonCharVoiceNormalEntry,
  costumePos: number
): boolean {
  for (const arr of Object.values(entry.Transcription || {})) {
    if (Array.isArray(arr) && Array.isArray(arr[costumePos]) && arr[costumePos].length > 0) {
      return true
    }
  }
  return false
}

export function countNexonNormalLines(
  category: NexonCharVoiceNormal | undefined,
  costumeFilter: CostumeFilterValue
): number {
  if (!category || category.length === 0) return 0
  const catMax = getCategoryMaxCostumes(category)
  const effectiveFilter: CostumeFilterValue = catMax > 1 ? costumeFilter : 'all'
  let count = 0
  for (const group of category) {
    for (const entry of group.Data || []) {
      if (effectiveFilter === 'all') {
        const entryMax = getEntryMaxCostumes(entry)
        for (let c = 0; c < entryMax; c++) {
          if (entryHasCostumeSlot(entry, c)) count++
        }
      } else if (entryHasCostumeSlot(entry, effectiveFilter)) {
        count++
      }
    }
  }
  return count
}

import type { useI18nTlControl } from '@/stores/i18nTlControl'
import { AsyncTaskPool } from '@/tool/AsyncTaskPool'
import { DirectoryDataCommonSchaleFileLocalization } from '@/tool/PreFetchedData'
import { isMissingL10nText } from '@/tool/StoryTool'
import { getTranslation, type MtServiceName } from '@/tool/translate/MtDispatcher'
import type { MlForCharProfile } from '@/types/MachineTranslation'
import type { SchaleDbL10nData, SchaleDbStuInfoFull } from '@/types/OutsourcedData'
import { SchaleDbL10nDataLang } from '@/types/OutsourcedData'
import type { Ref } from 'vue'

const charDataMtKey: (keyof MlForCharProfile)[] = [
  'FamilyName',
  'Name',
  'WeaponName',
  'WeaponDesc',
  'School',
  'Club',
  'Profile',
  'CharacterSSRNew',
  'Hobby',
  'StatusMessage'
] as const

function createEmptySchaleDbL10n(): SchaleDbL10nData {
  return {
    j_ja: '',
    j_ko: '',
    g_ja: '',
    g_ko: '',
    g_en: '',
    g_tw: '',
    g_tw_cn: '',
    g_th: '',
    c_cn: '',
    c_cn_tw: '',
    c_zh: '',
    c_zh_tw: ''
  }
}

export function initCharProfileMt(charDataMt: Ref<MlForCharProfile>) {
  for (const key of charDataMtKey) {
    charDataMt.value[key] = createEmptySchaleDbL10n()
  }
}

export function clearCharProfileMt(
  baselang: SchaleDbL10nDataLang | 'null',
  charDataMt: Ref<MlForCharProfile>
) {
  if (baselang === 'null') return

  for (const key of charDataMtKey) {
    if (!charDataMt.value[key]) {
      charDataMt.value[key] = createEmptySchaleDbL10n()
    }
    charDataMt.value[key][baselang] = ''
  }
}

export async function updateCharProfileMt(
  baselang: SchaleDbL10nDataLang | 'null',
  mtControl: {
    inProgress: Ref<boolean>
    piniaMt: ReturnType<typeof useI18nTlControl>
  },
  autoI18nLang: string,
  autoI18nService: MtServiceName,
  charData: SchaleDbStuInfoFull,
  charDataMt: Ref<MlForCharProfile>
) {
  if (baselang === 'null') return

  const sdbL10nData = DirectoryDataCommonSchaleFileLocalization.value

  mtControl.inProgress.value = true
  clearCharProfileMt(baselang, charDataMt)

  const asyncPool = new AsyncTaskPool(8)
  for (const key of charDataMtKey) {
    const sourceText =
      key === 'School' || key === 'Club'
        ? (sdbL10nData[key]?.[charData[key]]?.[baselang] ?? '')
        : (charData[key]?.[baselang] ?? '')

    if (isMissingL10nText(sourceText)) continue

    asyncPool.addTask(async () => {
      charDataMt.value[key][baselang] = await getTranslation(
        autoI18nService,
        sourceText,
        autoI18nLang
      )
    })
  }

  await asyncPool.runAll(mtControl.piniaMt.updateProgress)
  mtControl.inProgress.value = false
}

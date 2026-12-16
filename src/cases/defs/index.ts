// Case đã port sang Next.js (case chưa port hiện màn tạm). Đánh dấu tiến độ ở docs/04_MIGRATION_PLAN.md.
import type { CaseSetup } from '@/lib/sim/store'
import { listCases } from './list'
import { prepCases } from './prep'
import { liveCases } from './live'
import { viewerCases } from './viewer'
import { errorCases } from './errors'
import { shareCases } from './share'
import { inviteCases } from './invite'
import { fanCases } from './fan'
import { proposalCases } from './proposals'

export const PORTED: Record<string, CaseSetup> = { ...listCases, ...prepCases, ...liveCases, ...viewerCases, ...errorCases, ...shareCases, ...inviteCases, ...fanCases, ...proposalCases }

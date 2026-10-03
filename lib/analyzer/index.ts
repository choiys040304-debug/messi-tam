import type { AnalysisInput, AnalysisResult } from '../types'
import { ruleBasedAnalyze } from './rule-based'

export type Analyzer = (input: AnalysisInput) => Promise<AnalysisResult>

/**
 * Single entry point for analysis. To switch to an AI model later, implement an
 * `Analyzer` (e.g. a fetch to `/api/analyze` using the AI SDK) that returns the
 * same `AnalysisResult` shape and swap it in here — the UI won't need changes.
 */
export const analyzeConversation: Analyzer = async (input) => {
  if (!input.messages.some((m) => m.text.trim())) {
    throw new Error('메시지를 하나 이상 입력해주세요.')
  }
  return ruleBasedAnalyze(input)
}

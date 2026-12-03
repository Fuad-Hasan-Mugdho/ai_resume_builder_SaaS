/**
 * ResumeAI Pro writing engine — deterministic, offline, rule-based.
 * All functions are pure and synchronous; pass a different `seed` to get
 * another variant of the same output.
 */
export type { Lang } from './text';
export { generateSummaries } from './summary';
export type { SummaryInput, SummaryTone } from './summary';
export { enhanceBullet, enhanceBullets } from './bullets';
export type { EnhanceBulletInput, EnhanceBulletResult } from './bullets';
export { fixGrammar } from './grammar';
export type { GrammarChange, GrammarResult } from './grammar';
export { recommendSkills } from './skills';
export type { SkillRecommendation } from './skills';
export { analyzeAts } from './ats';
export type { AtsReport, AtsCheck, AtsBreakdown } from './ats';
export { generateCoverLetter } from './cover-letter';
export type { CoverLetterInput, CoverLetterTone } from './cover-letter';
export { chatReply, detectIntent } from './chat';
export type { ChatInput, ChatResult, ChatIntent } from './chat';
export { extractKeywords, extractJobTitle } from './keywords';
export { ROLES, matchRole } from './skills-catalog';
export type { RoleProfile, RoleFamily } from './skills-catalog';

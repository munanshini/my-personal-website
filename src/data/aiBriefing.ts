import briefingJson from './aiBriefing.json'

export interface AiBriefingStory {
  category: string
  title: string
  what: string
  why: string
  watch: string
  sourceName: string
  sourceUrl: string
  sourceLabel?: string
  importance?: number
}

export interface AiBriefing {
  dateKey: string
  generatedAt?: string
  verdict: string
  signals: string[]
  stories: AiBriefingStory[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function asStringList(value: unknown): string[] {
  return Array.isArray(value) ? value.map(asString).filter(Boolean) : []
}

function normalizeStory(value: unknown): AiBriefingStory | null {
  if (!isRecord(value)) return null
  const story: AiBriefingStory = {
    category: asString(value.category) || '动态',
    title: asString(value.title),
    what: asString(value.what),
    why: asString(value.why),
    watch: asString(value.watch),
    sourceName: asString(value.sourceName),
    sourceUrl: asString(value.sourceUrl),
    sourceLabel: asString(value.sourceLabel) || undefined,
    importance: typeof value.importance === 'number' ? value.importance : undefined,
  }
  return story.title && story.what ? story : null
}

/** Normalize the synced JSON so a partial/empty daily file degrades to an honest empty state. */
export function normalizeAiBriefing(value: unknown): AiBriefing {
  if (!isRecord(value)) {
    return { dateKey: '', verdict: '', signals: [], stories: [] }
  }
  return {
    dateKey: asString(value.dateKey),
    generatedAt: asString(value.generatedAt) || undefined,
    verdict: asString(value.verdict),
    signals: asStringList(value.signals),
    stories: Array.isArray(value.stories)
      ? value.stories.map(normalizeStory).filter((story): story is AiBriefingStory => story !== null)
      : [],
  }
}

/**
 * The synced JSON is an archive: `{ issues: AiBriefing[] }`, newest first.
 * A bare single-issue object (the original format) is still accepted so a
 * daily sync can never blank the page by writing the older shape.
 */
export function normalizeAiBriefingArchive(value: unknown): AiBriefing[] {
  const rawIssues = isRecord(value) && Array.isArray(value.issues) ? value.issues : [value]
  const byDate = new Map<string, AiBriefing>()
  for (const raw of rawIssues) {
    const issue = normalizeAiBriefing(raw)
    if (issue.dateKey && issue.stories.length > 0 && !byDate.has(issue.dateKey)) {
      byDate.set(issue.dateKey, issue)
    }
  }
  return [...byDate.values()].sort((a, b) => b.dateKey.localeCompare(a.dateKey))
}

export const aiBriefingArchive: AiBriefing[] = normalizeAiBriefingArchive(briefingJson)

export const aiBriefing: AiBriefing =
  aiBriefingArchive[0] ?? { dateKey: '', verdict: '', signals: [], stories: [] }

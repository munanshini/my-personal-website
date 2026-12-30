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

export const aiBriefing: AiBriefing = normalizeAiBriefing(briefingJson)

import { useMemo, useState } from 'react'
import type { AiBriefing, AiBriefingStory } from '../data/aiBriefing'

function groupByCategory(stories: AiBriefingStory[]): Array<[string, AiBriefingStory[]]> {
  const groups = new Map<string, AiBriefingStory[]>()
  for (const story of stories) {
    const group = groups.get(story.category) ?? []
    group.push(story)
    groups.set(story.category, group)
  }
  return [...groups.entries()]
}

function dateLabel(dateKey: string): string {
  return dateKey.replace(/-/g, '.')
}

function storyId(dateKey: string, index: number): string {
  return `briefing-${dateKey}-${index + 1}`
}

function scrollToStory(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export function AiBriefingSection({ archive }: { archive: AiBriefing[] }) {
  const [selectedDate, setSelectedDate] = useState(archive[0]?.dateKey ?? '')
  const [category, setCategory] = useState('全部')
  const [query, setQuery] = useState('')

  const issueIndex = Math.max(0, archive.findIndex((issue) => issue.dateKey === selectedDate))
  const issue = archive[issueIndex]
  const categories = useMemo(
    () => (issue ? ['全部', ...groupByCategory(issue.stories).map(([name]) => name)] : ['全部']),
    [issue],
  )
  const visibleStories = useMemo(() => {
    if (!issue) return []
    const keyword = query.trim().toLowerCase()
    return issue.stories
      .map((story, index) => ({ story, index }))
      .filter(({ story }) => category === '全部' || story.category === category)
      .filter(
        ({ story }) =>
          !keyword ||
          [story.title, story.what, story.why, story.category].some((text) =>
            text.toLowerCase().includes(keyword),
          ),
      )
  }, [issue, category, query])

  const selectIssue = (dateKey: string) => {
    setSelectedDate(dateKey)
    setCategory('全部')
    setQuery('')
  }

  // The left index always lists every story in the issue, independent of the
  // category/search filter on the right. Clicking an entry clears any filter
  // that would hide it, then scrolls to the story.
  const jumpToStory = (index: number) => {
    if (!issue) return
    setCategory('全部')
    setQuery('')
    window.requestAnimationFrame(() => {
      window.setTimeout(() => scrollToStory(storyId(issue.dateKey, index)), 30)
    })
  }

  return (
    <section aria-labelledby="ai-briefing-title" className="pt-10 sm:pt-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
            <span className="text-signal">DAILY</span> · AI FRONTIER BRIEFING
          </p>
          <h2 id="ai-briefing-title" className="mt-3 text-3xl font-medium tracking-tight sm:text-4xl">
            AI 前沿简报
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
            按日期归档、按标题索引。每天整理值得理解的 AI 进展：发生了什么、为什么重要，以及接下来看什么。
          </p>
        </div>
        {issue && (
          <p className="font-mono text-xs text-muted">
            {dateLabel(issue.dateKey)} · {issue.stories.length} 条
          </p>
        )}
      </div>

      {!issue ? (
        <p className="mt-10 border-y border-line/15 py-8 text-sm leading-6 text-muted">
          今日简报尚未同步，稍后再来看看。
        </p>
      ) : (
        <>
          {/* 日期归档：横向滚动的日期索引，最新一期在最前 */}
          <div aria-label="简报日期归档" className="mt-8 flex gap-2 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {archive.map((item, index) => {
              const active = item.dateKey === issue.dateKey
              return (
                <button
                  key={item.dateKey}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectIssue(item.dateKey)}
                  className={`shrink-0 rounded-full border px-4 py-2 text-left transition-colors ${
                    active
                      ? 'border-ink bg-ink text-paper'
                      : 'border-line/20 text-muted hover:border-line/40 hover:text-ink'
                  }`}
                >
                  <span className="font-mono text-xs">{dateLabel(item.dateKey)}</span>
                  <span className="ml-2 text-[11px] opacity-70">
                    {index === 0 ? '最新 · ' : ''}
                    {item.stories.length} 条
                  </span>
                </button>
              )
            })}
          </div>

          {issue.verdict && (
            <p className="mt-8 max-w-3xl text-xl font-medium leading-8 tracking-tight sm:text-2xl sm:leading-9">
              {issue.verdict}
            </p>
          )}

          {issue.signals.length > 0 && (
            <ol className="mt-8 grid gap-px overflow-hidden border border-line/15 bg-line/15 md:grid-cols-3">
              {issue.signals.slice(0, 3).map((signal, index) => (
                <li key={signal} className="bg-paper p-5">
                  <span className="font-mono text-xs text-signal">0{index + 1}</span>
                  <p className="mt-3 text-sm font-medium leading-6">{signal}</p>
                </li>
              ))}
            </ol>
          )}

          {/* 分类筛选 + 标题搜索 */}
          <div className="mt-10 flex flex-wrap items-center gap-2">
            {categories.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={category === name}
                onClick={() => setCategory(name)}
                className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                  category === name
                    ? 'border-signal text-signal'
                    : 'border-line/20 text-muted hover:border-line/40 hover:text-ink'
                }`}
              >
                {name}
              </button>
            ))}
            <label className="ml-auto flex min-w-44 flex-1 items-center gap-2 rounded-full border border-line/20 px-3.5 py-1.5 sm:max-w-60">
              <span aria-hidden="true" className="text-xs text-muted">⌕</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="搜索本期标题"
                aria-label="搜索本期标题"
                className="w-full bg-transparent text-xs outline-none placeholder:text-muted"
              />
            </label>
          </div>

          <div className="mt-8 grid gap-10 lg:grid-cols-[280px_1fr] lg:gap-14">
            {/* 本期目录：按标题索引，桌面端吸顶 */}
            <nav aria-label="本期目录" className="lg:sticky lg:top-24 lg:self-start">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                本期目录 · {issue.stories.length} 条
              </p>
              <ol className="mt-4 grid divide-y divide-line/10 border-y border-line/15">
                  {issue.stories.map((story, index) => (
                    <li key={storyId(issue.dateKey, index)}>
                      <button
                        type="button"
                        onClick={() => jumpToStory(index)}
                        className="group grid w-full grid-cols-[28px_1fr] gap-2 py-3 text-left"
                      >
                        <span className="font-mono text-xs text-signal">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span>
                          <span className="block text-sm font-medium leading-5 tracking-tight group-hover:underline group-hover:underline-offset-4">
                            {story.title}
                          </span>
                          <span className="mt-1 block text-[11px] uppercase tracking-[0.14em] text-muted">
                            {story.category}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
              </ol>
            </nav>

            {/* 正文：按分类分组 */}
            <div className="grid content-start gap-12">
              {visibleStories.length === 0 && (
                <p className="border-y border-line/15 py-8 text-sm leading-6 text-muted">
                  没有匹配的动态，换个关键词试试；也可以直接点左侧目录查看全部资讯。
                </p>
              )}
              {groupByCategory(visibleStories.map(({ story }) => story)).map(([groupName, stories]) => (
                <div key={groupName}>
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                    {groupName}
                  </h3>
                  <div className="mt-4 grid divide-y divide-line/15 border-y border-line/15">
                    {stories.map((story) => {
                      const index = issue.stories.indexOf(story)
                      return (
                        <article
                          key={storyId(issue.dateKey, index)}
                          id={storyId(issue.dateKey, index)}
                          className="grid scroll-mt-28 gap-4 py-6 md:grid-cols-[1fr_1.4fr] md:gap-10"
                        >
                          <div>
                            <p className="font-mono text-xs text-signal">
                              {String(index + 1).padStart(2, '0')}
                            </p>
                            <h4 className="mt-2 text-lg font-medium leading-7 tracking-tight">
                              {story.title}
                            </h4>
                            {story.sourceUrl ? (
                              <a
                                href={story.sourceUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-3 inline-block text-xs text-muted underline decoration-line/30 underline-offset-4 transition-colors hover:text-ink"
                              >
                                来源：{story.sourceName || '原文'}
                                {story.sourceLabel ? ` · ${story.sourceLabel}` : ''} ↗
                              </a>
                            ) : story.sourceName ? (
                              <p className="mt-3 text-xs text-muted">来源：{story.sourceName}</p>
                            ) : null}
                          </div>
                          <div className="grid content-start gap-3 text-sm leading-6 text-muted">
                            <p>{story.what}</p>
                            {story.why && (
                              <p>
                                <span className="font-semibold text-ink">为什么重要：</span>
                                {story.why}
                              </p>
                            )}
                            {story.watch && (
                              <p>
                                <span className="font-semibold text-ink">接下来看什么：</span>
                                {story.watch}
                              </p>
                            )}
                          </div>
                        </article>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 上一期 / 下一期 */}
          {archive.length > 1 && (
            <div className="mt-14 flex items-center justify-between border-t border-line/15 pt-5 text-xs">
              <button
                type="button"
                disabled={issueIndex >= archive.length - 1}
                onClick={() => selectIssue(archive[issueIndex + 1].dateKey)}
                className="rounded-full border border-line/15 px-4 py-2 transition-colors hover:border-line/40 disabled:opacity-30"
              >
                ← 上一期
                {archive[issueIndex + 1] ? ` ${dateLabel(archive[issueIndex + 1].dateKey)}` : ''}
              </button>
              <span className="font-mono text-muted">
                {issueIndex + 1} / {archive.length}
              </span>
              <button
                type="button"
                disabled={issueIndex === 0}
                onClick={() => selectIssue(archive[issueIndex - 1].dateKey)}
                className="rounded-full border border-line/15 px-4 py-2 transition-colors hover:border-line/40 disabled:opacity-30"
              >
                {archive[issueIndex - 1] ? `${dateLabel(archive[issueIndex - 1].dateKey)} ` : ''}
                下一期 →
              </button>
            </div>
          )}
        </>
      )}
    </section>
  )
}

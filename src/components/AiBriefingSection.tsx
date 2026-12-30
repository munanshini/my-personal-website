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

export function AiBriefingSection({ briefing }: { briefing: AiBriefing }) {
  const hasBriefing = briefing.stories.length > 0
  const dateLabel = briefing.dateKey ? briefing.dateKey.replace(/-/g, '.') : ''

  return (
    <section aria-labelledby="ai-briefing-title" className="mt-20 border-t border-line/15 pt-12 sm:mt-24 sm:pt-16">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
            <span className="text-signal">DAILY</span> · AI FRONTIER BRIEFING
          </p>
          <h2 id="ai-briefing-title" className="mt-3 text-3xl font-medium tracking-tight sm:text-4xl">AI 前沿简报</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted">每天整理值得理解的 AI 进展：发生了什么、为什么重要，以及接下来看什么。</p>
        </div>
        {dateLabel && <p className="font-mono text-xs text-muted">{dateLabel}</p>}
      </div>

      {!hasBriefing ? (
        <p className="mt-10 border-y border-line/15 py-8 text-sm leading-6 text-muted">今日简报尚未同步，稍后再来看看。</p>
      ) : (
        <>
          {briefing.verdict && (
            <p className="mt-10 max-w-3xl text-xl font-medium leading-8 tracking-tight sm:text-2xl sm:leading-9">{briefing.verdict}</p>
          )}

          {briefing.signals.length > 0 && (
            <ol className="mt-8 grid gap-px overflow-hidden border border-line/15 bg-line/15 md:grid-cols-3">
              {briefing.signals.slice(0, 3).map((signal, index) => (
                <li key={signal} className="bg-paper p-5">
                  <span className="font-mono text-xs text-signal">0{index + 1}</span>
                  <p className="mt-3 text-sm font-medium leading-6">{signal}</p>
                </li>
              ))}
            </ol>
          )}

          <div className="mt-12 grid gap-12">
            {groupByCategory(briefing.stories).map(([category, stories]) => (
              <div key={category}>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">{category}</h3>
                <div className="mt-4 grid divide-y divide-line/15 border-y border-line/15">
                  {stories.map((story) => (
                    <article key={`${story.category}-${story.title}`} className="grid gap-4 py-6 md:grid-cols-[1fr_1.4fr] md:gap-10">
                      <div>
                        <h4 className="text-lg font-medium leading-7 tracking-tight">{story.title}</h4>
                        {story.sourceUrl ? (
                          <a href={story.sourceUrl} target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs text-muted underline decoration-line/30 underline-offset-4 transition-colors hover:text-ink">
                            来源：{story.sourceName || '原文'}{story.sourceLabel ? ` · ${story.sourceLabel}` : ''} ↗
                          </a>
                        ) : story.sourceName ? (
                          <p className="mt-3 text-xs text-muted">来源：{story.sourceName}</p>
                        ) : null}
                      </div>
                      <div className="grid gap-3 text-sm leading-6 text-muted">
                        <p>{story.what}</p>
                        {story.why && <p><span className="font-semibold text-ink">为什么重要：</span>{story.why}</p>}
                        {story.watch && <p><span className="font-semibold text-ink">接下来看什么：</span>{story.watch}</p>}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  )
}

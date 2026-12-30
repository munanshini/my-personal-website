import { useEffect, useState } from 'react'
import { AiBriefingSection } from './AiBriefingSection'
import { SectionHeading } from './SectionHeading'
import { aiBriefingArchive, type AiBriefing } from '../data/aiBriefing'
import type { NowItem } from '../data/portfolio'
import { publicPath } from '../lib/publicPath'

type NowTab = 'briefing' | 'notes'

const TABS: Array<{ id: NowTab; label: string; hint: string }> = [
  { id: 'briefing', label: 'AI 前沿简报', hint: '每日更新 · 按日期归档' },
  { id: 'notes', label: '现在在做', hint: '产品、创作与生活记录' },
]

export function NowSection({
  items,
  archive = aiBriefingArchive,
}: {
  items: NowItem[]
  archive?: AiBriefing[]
}) {
  const [tab, setTab] = useState<NowTab>('briefing')
  const [page, setPage] = useState(0)
  const pageSize = 5
  const pageCount = Math.ceil(items.length / pageSize)
  const visibleItems = items.slice(page * pageSize, (page + 1) * pageSize)

  // Deep links: /now/#notes opens the notes tab; default (and #briefing) is the briefing.
  useEffect(() => {
    if (window.location.hash === '#notes') setTab('notes')
  }, [])

  const selectTab = (next: NowTab) => {
    setTab(next)
    window.history.replaceState(null, '', next === 'notes' ? '#notes' : '#briefing')
  }

  return (
    <section id="now" className="site-page bg-paper text-ink transition-colors duration-700">
      <div className="mx-auto max-w-canvas">
        <SectionHeading
          level={1}
          index="04"
          eyebrow="NOW"
          title="此刻，我在关注什么。"
          description="一个不断变化的小栏目：先看每日的 AI 前沿简报，也可以切换到我最近的产品问题、创作与生活记录。"
        />

        {/* 二级菜单：简报优先，默认打开 */}
        <div
          role="tablist"
          aria-label="现在板块"
          className="mt-10 flex flex-wrap gap-2 border-b border-line/15 pb-px sm:mt-14"
        >
          {TABS.map((item) => {
            const active = tab === item.id
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectTab(item.id)}
                className={`-mb-px border-b-2 px-4 py-3 text-left transition-colors sm:px-5 ${
                  active
                    ? 'border-signal text-ink'
                    : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                <span className="block text-base font-medium tracking-tight sm:text-lg">
                  {item.label}
                  {item.id === 'briefing' && archive[0] && (
                    <span className="ml-2 align-middle font-mono text-[11px] font-normal text-signal">
                      {archive[0].dateKey.replace(/-/g, '.')}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block text-[11px] uppercase tracking-[0.14em] text-muted">
                  {item.hint}
                </span>
              </button>
            )
          })}
        </div>

        {tab === 'briefing' ? (
          <div role="tabpanel" aria-label="AI 前沿简报">
            <AiBriefingSection archive={archive} />
          </div>
        ) : (
          <div role="tabpanel" aria-label="现在在做">
            <div
              data-testid="now-list"
              className="mt-10 grid divide-y divide-line/15 border-y border-line/15 sm:mt-12"
            >
              {visibleItems.map((item, index) => {
                const href = item.href?.startsWith('/') ? publicPath(item.href, '/now/') : item.href
                const content = (
                  <>
                    <span className="font-mono text-xs text-signal">0{index + 1}</span>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                      <span>{item.date}</span>
                      <br />
                      {item.city}
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                        {item.type}
                      </span>
                      <p className="mt-2 text-xl font-medium tracking-tight sm:text-2xl">{item.title}</p>
                      <p className="mt-2 max-w-xl text-sm leading-6 text-muted">{item.description}</p>
                    </div>
                    <span className="text-xs text-muted">↗</span>
                  </>
                )
                const className =
                  'group grid gap-3 py-5 transition-colors hover:bg-surface/60 sm:gap-4 sm:py-7 md:grid-cols-[120px_150px_1fr_auto] md:items-center'
                return href ? (
                  <a
                    key={`${item.date}-${item.type}-${item.title}`}
                    href={href}
                    data-testid="now-row"
                    className={className}
                  >
                    {content}
                  </a>
                ) : (
                  <div
                    key={`${item.date}-${item.type}-${item.title}`}
                    data-testid="now-row"
                    className={className}
                  >
                    {content}
                  </div>
                )
              })}
            </div>
            {pageCount > 1 && (
              <div className="mt-8 flex items-center justify-between border-t border-line/15 pt-5 text-xs">
                <span className="font-mono text-muted">
                  PAGE {page + 1} / {pageCount}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPage((current) => Math.max(0, current - 1))}
                    disabled={page === 0}
                    className="rounded-full border border-line/15 px-4 py-2 disabled:opacity-30"
                  >
                    上一页
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))}
                    disabled={page === pageCount - 1}
                    className="rounded-full border border-line/15 px-4 py-2 disabled:opacity-30"
                  >
                    下一页
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AiBriefingSection } from './AiBriefingSection'
import type { AiBriefing } from '../data/aiBriefing'

const issue = (dateKey: string, title: string): AiBriefing => ({
  dateKey,
  verdict: `${dateKey} 判断`,
  signals: ['关键信号一'],
  stories: [
    {
      category: '模型',
      title,
      what: '发生了什么。',
      why: '这很重要。',
      watch: '继续观察。',
      sourceName: 'example.com',
      sourceUrl: 'https://example.com/story',
    },
  ],
})

describe('AiBriefingSection', () => {
  it('renders the latest issue with verdict, signals, title index and source links', () => {
    render(<AiBriefingSection archive={[issue('2026-12-30', '一条动态')]} />)

    expect(screen.getByRole('heading', { name: 'AI 前沿简报' })).toBeInTheDocument()
    expect(screen.getByText('2026-12-30 判断')).toBeInTheDocument()
    expect(screen.getByText('关键信号一')).toBeInTheDocument()
    expect(screen.getByText('本期目录 · 1 条')).toBeInTheDocument()
    expect(screen.getAllByText('一条动态')).toHaveLength(2)
    expect(screen.getByText('为什么重要：')).toBeInTheDocument()
    expect(screen.getByText('接下来看什么：')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /来源：example\.com/ })).toHaveAttribute(
      'href',
      'https://example.com/story',
    )
  })

  it('switches issues by date from the archive', () => {
    render(
      <AiBriefingSection
        archive={[issue('2026-12-30', '最新动态'), issue('2026-12-29', '昨日动态')]}
      />,
    )

    expect(screen.getAllByText('最新动态')).toHaveLength(2)
    fireEvent.click(screen.getAllByRole('button', { name: /2026\.12\.29/ })[0])
    expect(screen.getAllByText('昨日动态')).toHaveLength(2)
    expect(screen.queryByText('最新动态')).not.toBeInTheDocument()
  })

  it('filters the right column by search while the left index keeps every story', () => {
    render(<AiBriefingSection archive={[issue('2026-12-30', '一条动态')]} />)

    fireEvent.change(screen.getByLabelText('搜索本期标题'), { target: { value: '不存在' } })
    expect(
      screen.getByText('没有匹配的动态，换个关键词试试；也可以直接点左侧目录查看全部资讯。'),
    ).toBeInTheDocument()
    // The directory entry remains, so the story is still one click away.
    expect(screen.getByText('本期目录 · 1 条')).toBeInTheDocument()
    expect(screen.getAllByText('一条动态')).toHaveLength(1)
  })

  it('shows an honest empty state when no briefing has synced yet', () => {
    render(<AiBriefingSection archive={[]} />)

    expect(screen.getByText('今日简报尚未同步，稍后再来看看。')).toBeInTheDocument()
  })
})

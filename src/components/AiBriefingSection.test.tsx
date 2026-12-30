import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AiBriefingSection } from './AiBriefingSection'

describe('AiBriefingSection', () => {
  it('renders the verdict, signals, grouped stories and source links', () => {
    render(
      <AiBriefingSection
        briefing={{
          dateKey: '2026-12-30',
          verdict: '今日判断',
          signals: ['关键信号一'],
          stories: [
            {
              category: '模型',
              title: '一条动态',
              what: '发生了什么。',
              why: '这很重要。',
              watch: '继续观察。',
              sourceName: 'example.com',
              sourceUrl: 'https://example.com/story',
            },
          ],
        }}
      />,
    )

    expect(screen.getByRole('heading', { name: 'AI 前沿简报' })).toBeInTheDocument()
    expect(screen.getByText('今日判断')).toBeInTheDocument()
    expect(screen.getByText('关键信号一')).toBeInTheDocument()
    expect(screen.getByText('为什么重要：')).toBeInTheDocument()
    expect(screen.getByText('接下来看什么：')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /来源：example\.com/ })).toHaveAttribute('href', 'https://example.com/story')
  })

  it('shows an honest empty state when no briefing has synced yet', () => {
    render(<AiBriefingSection briefing={{ dateKey: '', verdict: '', signals: [], stories: [] }} />)

    expect(screen.getByText('今日简报尚未同步，稍后再来看看。')).toBeInTheDocument()
  })
})

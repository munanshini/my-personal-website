import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { nowItems } from '../data/portfolio'
import { NowSection } from './NowSection'

describe('NowSection', () => {
  it('opens on the AI briefing tab by default', () => {
    render(<NowSection items={nowItems} />)

    expect(screen.getByRole('tab', { name: /AI 前沿简报/ })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('heading', { name: 'AI 前沿简报' })).toBeInTheDocument()
    expect(screen.queryByTestId('now-list')).not.toBeInTheDocument()
  })

  it('shows at most five now items on the first notes page', () => {
    render(<NowSection items={nowItems} />)

    fireEvent.click(screen.getByRole('tab', { name: /现在在做/ }))
    expect(screen.getAllByTestId('now-row')).toHaveLength(5)
  })

  it('shows the sixth item on the second notes page', () => {
    render(<NowSection items={nowItems} />)

    fireEvent.click(screen.getByRole('tab', { name: /现在在做/ }))
    fireEvent.click(screen.getByRole('button', { name: '下一页' }))
    expect(screen.getByText('为个人网站增加可交互的信息入口')).toBeInTheDocument()
  })

  it('links the current article entry to its internal reading page', () => {
    render(
      <NowSection
        items={[nowItems.find((item) => item.href?.includes('openai-designers')) ?? nowItems[0]]}
      />,
    )

    fireEvent.click(screen.getByRole('tab', { name: /现在在做/ }))
    expect(screen.getByRole('link', { name: /整理 OpenAI 设计总监/ })).toHaveAttribute(
      'href',
      '../words/articles/openai-designers-ai-era/',
    )
  })
})

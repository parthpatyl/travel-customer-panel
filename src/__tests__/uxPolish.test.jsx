import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { PageSkeleton, EmptyState } from '../components/Skeletons'

function DebounceProbe({ value, delay = 250 }) {
  const debounced = useDebouncedValue(value, delay)
  return <span data-testid="debounced">{debounced}</span>
}

describe('Frontend UX Utilities (Customer Site)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('useDebouncedValue delays updates until typing pauses', () => {
    const { rerender } = render(<DebounceProbe value="ba" delay={250} />)
    expect(screen.getByTestId('debounced').textContent).toBe('ba')

    rerender(<DebounceProbe value="bali" delay={250} />)
    expect(screen.getByTestId('debounced').textContent).toBe('ba')

    act(() => {
      vi.advanceTimersByTime(250)
    })
    expect(screen.getByTestId('debounced').textContent).toBe('bali')
  })

  it('renders PageSkeleton and EmptyState cleanly', () => {
    const onAction = vi.fn()
    render(
      <div>
        <PageSkeleton cards={2} />
        <EmptyState title="No trips" description="Try another filter" actionLabel="Reset" onAction={onAction} />
      </div>
    )
    expect(screen.getByRole('status', { name: 'Loading content' })).toBeInTheDocument()
    expect(screen.getByText('No trips')).toBeInTheDocument()
    screen.getByRole('button', { name: 'Reset' }).click()
    expect(onAction).toHaveBeenCalledTimes(1)
  })
})

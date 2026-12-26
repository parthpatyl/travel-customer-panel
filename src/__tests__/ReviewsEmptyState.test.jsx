import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import TestimonialsSection from '../components/TestimonialsSection'
import TripStoriesPage from '../components/TripStoriesPage'

describe('Reviews idle empty state', () => {
  it('TestimonialsSection shows quiet empty state with Share Your Journey link when empty', () => {
    const onNavigate = vi.fn()
    render(<TestimonialsSection testimonials={[]} onNavigate={onNavigate} />)

    expect(screen.getByText('No reviews yet')).toBeInTheDocument()
    const cta = screen.getByRole('button', { name: 'Share Your Journey' })
    fireEvent.click(cta)
    expect(onNavigate).toHaveBeenCalledWith('gallery')
  })

  it('TripStoriesPage hides filters and hardcoded stats when there are 0 consumer reviews', () => {
    render(
      <TripStoriesPage
        testimonials={[{ id: 1, name: 'Corp Inc', type: 'corporate', text: 'B2B review' }]}
        packages={[{ id: 'p1', name: 'Vietnam' }]}
      />
    )

    expect(screen.getByText('No reviews yet')).toBeInTheDocument()
    expect(screen.queryByText(/4\.9 \/ 5\.0/)).not.toBeInTheDocument()
    expect(screen.queryByText(/350\+/)).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Search stories by destination, guide, or traveler name')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Filter stories by package')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Share Your Journey' })).toBeInTheDocument()
  })

  it('TripStoriesPage shows computed average rating and real story count when reviews exist', () => {
    render(
      <TripStoriesPage
        testimonials={[
          { id: 1, name: 'Aarav', rating: 5, text: 'Great trip', role: 'Customer' },
          { id: 2, name: 'Meera', rating: 4, text: 'Wonderful pace', role: 'Customer' },
        ]}
        packages={[]}
      />
    )

    expect(screen.getByText('4.5 / 5.0')).toBeInTheDocument()
    expect(screen.getByText('2 verified traveler stories')).toBeInTheDocument()
    expect(screen.queryByText(/350\+/)).not.toBeInTheDocument()
    expect(screen.getByLabelText('Search stories by destination, guide, or traveler name')).toBeInTheDocument()
  })
})

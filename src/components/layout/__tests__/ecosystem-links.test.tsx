import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import SectionLink from '../section-link'
import ElsewhereLinks from '../elsewhere-links'
import ExploreLauncher from '../explore-launcher'
import Footer from '../footer'
import ProjectLinks from '../../sections/project-links'

beforeAll(() => {
  // Radix Popper needs these in jsdom.
  globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof ResizeObserver
  Element.prototype.hasPointerCapture ??= () => false
  Element.prototype.scrollIntoView ??= () => {}
})

describe('<SectionLink>', () => {
  it.each([
    ['about', 'Full CV', 'https://cv.sunnygogoi.in/#summary'],
    ['experience', 'Full timeline', 'https://cv.sunnygogoi.in/#timeline'],
    ['certifications', 'All credentials', 'https://cv.sunnygogoi.in/#credentials'],
  ] as const)('%s pill links to the CV with the portal', (to, label, href) => {
    render(<SectionLink to={to} />)
    const a = screen.getByRole('link', { name: label })
    expect(a).toHaveAttribute('href', href)
    expect(a).toHaveAttribute('data-portal', 'cv')
    expect(a.style.getPropertyValue('--c')).toBe('#FFC857')
  })
})

describe('<ElsewhereLinks> and footer', () => {
  it('lists CV, Projects, Blog, Research as plain portal links', () => {
    render(<ElsewhereLinks />)
    const links = screen.getAllByRole('link')
    expect(links.map((a) => a.textContent)).toEqual(['CV', 'Projects', 'Blog', 'Research'])
    expect(links.map((a) => a.getAttribute('data-portal'))).toEqual(['cv', 'projects', 'blog', 'research'])
    expect(links[2]).toHaveAttribute('href', 'https://blog.sunnygogoi.in')
  })

  it('footer carries the Elsewhere row between copyright and socials', () => {
    render(<Footer />)
    const nav = screen.getByRole('navigation', { name: 'Other sites by Sunny Gogoi' })
    expect(within(nav).getByText('Elsewhere')).toBeInTheDocument()
    expect(within(nav).getAllByRole('link')).toHaveLength(4)
    expect(screen.getByRole('link', { name: 'GitHub' })).toBeInTheDocument()
  })
})

describe('<ProjectLinks>', () => {
  it('follows the tab: All projects on AI/ML, Papers & experiments on Research', () => {
    const { rerender } = render(<ProjectLinks category="AI/ML" ossMerged={7} />)
    expect(screen.getByRole('link', { name: /All projects/ })).toHaveAttribute('href', 'https://projects.sunnygogoi.in')
    rerender(<ProjectLinks category="Research" ossMerged={7} />)
    expect(screen.queryByRole('link', { name: /All projects/ })).toBeNull()
    const papers = screen.getByRole('link', { name: /Papers & experiments/ })
    expect(papers).toHaveAttribute('href', 'https://research.sunnygogoi.in/papers')
    expect(papers).toHaveAttribute('data-portal', 'research')
  })

  it('shows the merged count when known and stays visible without it', () => {
    const { rerender } = render(<ProjectLinks category="AI/ML" ossMerged={7} />)
    expect(screen.getByRole('link', { name: /Open source · 7 merged/ })).toHaveAttribute('href', 'https://projects.sunnygogoi.in/reef')
    rerender(<ProjectLinks category="AI/ML" ossMerged={null} />)
    const chip = screen.getByRole('link', { name: /Open source/ })
    expect(chip.textContent).not.toMatch(/merged/)
  })
})

describe('<ExploreLauncher>', () => {
  it('opens on click, lists the four sites, and closes on Escape returning focus', async () => {
    const user = userEvent.setup()
    render(<ExploreLauncher />)
    const trigger = screen.getByRole('button', { name: /Explore/ })
    await user.click(trigger)
    const list = await screen.findByRole('list', { name: 'Other sites by Sunny Gogoi' })
    expect(screen.getByText('The Constellation')).toBeInTheDocument()
    const links = within(list).getAllByRole('link')
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      'https://cv.sunnygogoi.in',
      'https://projects.sunnygogoi.in',
      'https://blog.sunnygogoi.in',
      'https://research.sunnygogoi.in',
    ])
    await user.keyboard('{Escape}')
    expect(screen.queryByText('The Constellation')).toBeNull()
    expect(trigger).toHaveFocus()
  })

  it('moves focus through the sites with the arrow keys', async () => {
    const user = userEvent.setup()
    render(<ExploreLauncher />)
    await user.click(screen.getByRole('button', { name: /Explore/ }))
    const links = within(await screen.findByRole('list')).getAllByRole('link')
    links[0].focus()
    await user.keyboard('{ArrowDown}')
    expect(links[1]).toHaveFocus()
    await user.keyboard('{ArrowUp}{ArrowUp}')
    expect(links[3]).toHaveFocus()
    await user.keyboard('{Home}')
    expect(links[0]).toHaveFocus()
  })

  it('opens on mouse hover after 120 ms', () => {
    vi.useFakeTimers()
    render(<ExploreLauncher />)
    const wrapper = screen.getByRole('button', { name: /Explore/ }).parentElement!
    fireEvent.pointerEnter(wrapper, { pointerType: 'mouse' })
    act(() => vi.advanceTimersByTime(100))
    expect(screen.queryByText('The Constellation')).toBeNull()
    act(() => vi.advanceTimersByTime(40))
    expect(screen.getByText('The Constellation')).toBeInTheDocument()
    vi.useRealTimers()
  })
})

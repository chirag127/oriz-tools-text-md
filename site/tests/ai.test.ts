import { beforeEach, expect, it, vi } from 'vitest'
import type { ReactElement, ReactNode } from 'react'
import type * as React from 'react'

const hooks = vi.hoisted(() => {
  let states: unknown[] = []
  let cursor = 0
  return {
    reset() { states = []; cursor = 0 },
    render() { cursor = 0 },
    useState(initial: unknown) {
      const index = cursor++
      if (!(index in states)) states[index] = typeof initial === 'function' ? initial() : initial
      return [states[index], (value: unknown) => {
        states[index] = typeof value === 'function' ? value(states[index]) : value
      }]
    },
  }
})
const transport = vi.hoisted(() => ({ chat: vi.fn(), create: vi.fn() }))
vi.mock('react', async (original) => ({
  ...await original<typeof React>(),
  useState: hooks.useState,
  useRef: (initial: unknown) => hooks.useState({ current: initial })[0],
  useMemo: (factory: () => unknown) => factory(),
  useCallback: (callback: unknown) => callback,
  useEffect: () => {},
}))
vi.mock('@chirag127/oriz-ai', () => ({ createAiClient: transport.create }))
vi.mock('@chirag127/oriz-ui/alert', () => ({ Alert: 'Alert', AlertDescription: 'AlertDescription' }))
vi.mock('@chirag127/oriz-ui/badge', () => ({ Badge: 'Badge' }))
vi.mock('@chirag127/oriz-ui/button', () => ({ Button: 'Button' }))
vi.mock('@chirag127/oriz-ui/separator', () => ({ Separator: 'Separator' }))
vi.mock('@chirag127/oriz-ui/textarea', () => ({ Textarea: 'Textarea' }))
vi.mock('../src/lib/render', () => ({ loadHighlighter: vi.fn(), renderMarkdown: vi.fn() }))

import Studio from '../src/components/Studio'
type Element = ReactElement<Record<string, any>>
function elements(node: ReactNode): Element[] {
  if (Array.isArray(node)) return node.flatMap(elements)
  if (!node || typeof node !== 'object' || !('props' in node)) return []
  const element = node as Element
  return [element, ...elements(element.props.children)]
}
function render() { hooks.render(); return elements(Studio()) }
function control(tree: Element[], predicate: (element: Element) => boolean) {
  const element = tree.find(predicate)
  if (!element) throw new Error('Missing user control')
  return element.props
}
beforeEach(() => {
  hooks.reset()
  transport.chat.mockReset().mockReturnValue({ text: Promise.resolve('Summary') })
  transport.create.mockReset().mockReturnValue({ chat: transport.chat })
})

it('only sends the current document on request with the no-log privacy floor', async () => {
  control(render(), e => e.type === 'Textarea').onChange({ target: { value: 'A private draft' } })
  expect(transport.create).not.toHaveBeenCalled()
  await control(render(), e => e.type === 'Button' && e.props.children === 'Summarize').onClick()
  expect(transport.chat).toHaveBeenCalledOnce()
  expect(transport.chat.mock.calls[0][0]).toMatchObject({
    privacy: 'no-log',
    messages: [{ role: 'system', content: expect.any(String) }, { role: 'user', content: 'A private draft' }],
  })
})

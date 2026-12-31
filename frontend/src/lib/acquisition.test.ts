// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { track, trackFirst, setAnalyticsConsent } from './acquisition'

describe('optional acquisition analytics', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 204 }))
  })
  it('sends nothing without consent and stops when withdrawn', () => {
    track('demo_opened')
    expect(fetch).not.toHaveBeenCalled()
    setAnalyticsConsent(true)
    track('demo_opened')
    expect(fetch).toHaveBeenCalledTimes(1)
    const payload = JSON.parse(String(vi.mocked(fetch).mock.calls[0]![1]!.body))
    expect(Object.keys(payload).sort()).toEqual([
      'campaign',
      'consent',
      'medium',
      'name',
      'registered',
      'source',
      'visitor',
    ])
    expect(payload.visitor).toMatch(/^[a-f0-9]{32}$/)
    setAnalyticsConsent(false)
    track('demo_entity_viewed')
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(localStorage.getItem('mc-visitor')).toBeNull()
  })
  it('records first results once per consenting browser', () => {
    setAnalyticsConsent(true)
    trackFirst('first_entity_created')
    trackFirst('first_entity_created')
    expect(fetch).toHaveBeenCalledTimes(1)
  })
})

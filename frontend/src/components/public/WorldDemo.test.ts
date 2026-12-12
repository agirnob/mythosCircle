// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import WorldDemo from './WorldDemo.vue'
import { demoEntities, demoEdges, demoHistory, demoQuestions } from '../../data/demo'
import { track } from '../../lib/acquisition'
vi.mock('../../lib/acquisition', () => ({ track: vi.fn() }))
const mountDemo = () =>
  mount(WorldDemo, { global: { stubs: { RouterLink: { template: '<a><slot /></a>' } } } })

describe('curated public demo', () => {
  it('has a connected fixture with valid IDs and resolvable story references', () => {
    expect(demoEntities.filter((e) => e.kind === 'character')).toHaveLength(24)
    expect(demoEntities.filter((e) => e.kind === 'faction')).toHaveLength(6)
    expect(demoEntities.filter((e) => e.kind === 'place')).toHaveLength(12)
    const ids = new Set(demoEntities.map((e) => e.id))
    expect(ids.size).toBe(42)
    for (const entity of demoEntities) {
      expect(entity.id).toMatch(/^[0-9A-HJKMNP-TV-Z]{26}$/)
      expect(demoEdges.some((e) => e.source === entity.id || e.target === entity.id)).toBe(true)
    }
    for (const edge of demoEdges) {
      expect(ids.has(edge.source)).toBe(true)
      expect(ids.has(edge.target)).toBe(true)
    }
    for (const story of [...demoHistory, ...demoQuestions])
      for (const name of story.refs) expect(demoEntities.some((e) => e.name === name)).toBe(true)
  })
  it('searches directory, follows a profile and exposes no mutation controls', async () => {
    const wrapper = mountDemo()
    await wrapper.findAll('nav button')[1]!.trigger('click')
    await wrapper.find('input[type=search]').setValue('ledger')
    expect(wrapper.findAll('.mc-entity-card').length).toBeGreaterThan(0)
    await wrapper.find('.mc-entity-card button').trigger('click')
    expect(wrapper.find('.demo-profile').exists()).toBe(true)
    expect(wrapper.text()).not.toContain('Save changes')
    expect(track).toHaveBeenCalledWith('demo_entity_viewed')
  })
  it('labels canned answers honestly and completes or skips the optional tour', async () => {
    const wrapper = mountDemo()
    await wrapper.findAll('nav button')[3]!.trigger('click')
    expect(wrapper.text()).toContain('live lore Q&A is not available')
    await wrapper.find('.demo-questions>div>button').trigger('click')
    expect(wrapper.find('.demo-answer').text()).toContain('not evidence of a murder plot')
    await wrapper.find('.demo-intro button').trigger('click')
    for (let step = 0; step < 7; step++) await wrapper.find('#demo-tour-next').trigger('click')
    expect(wrapper.find('.demo-tour').exists()).toBe(false)
    expect(track).toHaveBeenCalledWith('demo_tour_completed')
  })
})

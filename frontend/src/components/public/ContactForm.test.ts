// @vitest-environment happy-dom
import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import ContactForm from './ContactForm.vue'

describe('public feedback intake', () => {
  it('shows errors and allows retry without losing the message', async () => {
    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(null, { status: 429 }))
      .mockResolvedValueOnce(new Response('{}', { status: 201 }))
    const wrapper = mount(ContactForm, {
      props: { kind: 'feedback' },
      global: { stubs: { RouterLink: true } },
    })
    await wrapper.find('textarea').setValue('The relationship web helped me prepare.')
    await wrapper.find('input[type=checkbox]').setValue(true)
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(wrapper.find('[role=alert]').text()).toContain('try again in an hour')
    expect(wrapper.find('textarea').element.value).toContain('relationship web')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(wrapper.find('[role=status]').text()).toContain('feedback has been saved')
    expect(fetch).toHaveBeenCalledTimes(2)
    fetch.mockRestore()
  })
})

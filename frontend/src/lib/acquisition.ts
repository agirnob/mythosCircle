/** Opt-in first-party analytics. Fixed names only; no paths, lore, prompts or account IDs. */
export type FunnelEvent =
  | 'landing_page_view'
  | 'hero_cta_clicked'
  | 'demo_opened'
  | 'demo_tour_started'
  | 'demo_tour_completed'
  | 'demo_entity_viewed'
  | 'demo_graph_opened'
  | 'demo_question_submitted'
  | 'demo_question_completed'
  | 'signup_started'
  | 'signup_completed'
  | 'world_creation_started'
  | 'world_created'
  | 'first_entity_created'
  | 'first_relationship_created'
  | 'onboarding_completed'
  | 'campaign_setup_requested'
  | 'feedback_submitted'
  | 'returning_user'
  | 'campaign_opened'
function readAttribution() {
  const params = new URLSearchParams(globalThis.location?.search ?? '')
  const safe = (key: string) => {
    const value = params.get(key) ?? ''
    return /^[a-zA-Z0-9_-]{1,40}$/.test(value) ? value : ''
  }
  return { source: safe('utm_source'), medium: safe('utm_medium'), campaign: safe('utm_campaign') }
}
// Held in memory until consent; survives client navigation from the landing page.
const initialAttribution = readAttribution()
const consentKey = 'mc-analytics-consent'
export function analyticsConsent(): string | null {
  try {
    return localStorage.getItem(consentKey)
  } catch {
    return null
  }
}
export function setAnalyticsConsent(enabled: boolean) {
  try {
    localStorage.setItem(consentKey, enabled ? 'yes' : 'no')
    if (!enabled) {
      localStorage.removeItem('mc-visitor')
      localStorage.removeItem('mc-attribution')
      localStorage.removeItem('mc-last-visit')
      for (const key of Object.keys(localStorage))
        if (key.startsWith('mc-first-')) localStorage.removeItem(key)
    }
  } catch {
    /* Storage is optional. */
  }
}
export function track(name: FunnelEvent, registered = false) {
  try {
    if (analyticsConsent() !== 'yes' || navigator.doNotTrack === '1') return
    let visitor = localStorage.getItem('mc-visitor')
    if (!visitor) {
      visitor = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
        b.toString(16).padStart(2, '0'),
      ).join('')
      localStorage.setItem('mc-visitor', visitor)
    }
    let attribution = JSON.parse(localStorage.getItem('mc-attribution') ?? 'null')
    if (!attribution) {
      attribution = initialAttribution
      localStorage.setItem('mc-attribution', JSON.stringify(attribution))
    }
    void fetch('/api/public/events', {
      method: 'POST',
      credentials: 'omit',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, visitor, consent: true, registered, ...attribution }),
      keepalive: true,
    }).catch(() => {})
  } catch {
    /* Analytics never blocks product use. */
  }
}
export function trackVisit(registered: boolean) {
  try {
    if (analyticsConsent() !== 'yes') return
    const today = new Date().toISOString().slice(0, 10)
    const last = localStorage.getItem('mc-last-visit')
    if (last && last !== today) track('returning_user', registered)
    localStorage.setItem('mc-last-visit', today)
  } catch {
    /* Storage is optional. */
  }
}

export function trackFirst(name: FunnelEvent, registered = true) {
  try {
    if (analyticsConsent() !== 'yes') return
    const key = `mc-first-${name}`
    if (localStorage.getItem(key)) return
    track(name, registered)
    localStorage.setItem(key, 'yes')
  } catch {
    /* Optional instrumentation. */
  }
}

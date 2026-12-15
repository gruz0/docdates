// Same Umami website as the other gruz0.github.io apps; the page path tells them apart.
const UMAMI_WEBSITE_ID = '328e3242-d066-497a-b81c-8cc222dd22ba'
const UMAMI_DOMAIN = 'gruz0.github.io'

export function initAnalytics() {
  if (!import.meta.env.PROD || window.location.hostname !== UMAMI_DOMAIN) return

  const script = document.createElement('script')
  script.defer = true
  script.src = 'https://cloud.umami.is/script.js'
  script.dataset.websiteId = UMAMI_WEBSITE_ID
  script.dataset.domains = UMAMI_DOMAIN
  document.head.appendChild(script)
}

/** Nav route → subscription feature key. Billing is always available. */
export const NAV_FEATURE_KEYS = {
  '/dashboard': 'dashboard',
  '/calendar': 'calendar',
  '/bookings': 'bookings',
  '/discount': 'discount',
  '/messages': 'messages',
  '/customers': 'customers',
  '/analytics': 'analytics',
  '/bookingportals': 'portals',
  '/configuration': 'configuration',
  '/payment-gateways': 'payment_gateway',
  '/billing': 'billing',
  '/advance': 'advanced',
}

export const MODULE_GUIDES = {
  discount: {
    headline: 'Grow bookings with targeted guest discounts',
    summary: 'Create promo codes and stay discounts your guests can use on the direct booking site.',
    howItWorks: [
      'Create discount codes with amount or percentage off.',
      'Set validity dates, usage limits, and which stays they apply to.',
      'Guests enter the code at checkout on your direct website.',
      'Track redemptions from your Hofros booking flow.',
    ],
    bestFor: 'Hotels and hosts who want seasonal promos, early-bird rates, or partner codes.',
  },
  messages: {
    headline: 'Keep every guest conversation in one place',
    summary: 'Centralize guest messages so your team can reply faster without switching apps.',
    howItWorks: [
      'Receive and reply to guest conversations from Hofros.',
      'Keep booking context beside each thread.',
      'Reduce missed inquiries with a single inbox.',
      'Coordinate replies across your operations team.',
    ],
    bestFor: 'Teams that handle guest questions before arrival and during the stay.',
  },
  customers: {
    headline: 'Know your guests and their stay history',
    summary: 'Build guest profiles with past stays so repeat bookings and follow-ups are easier.',
    howItWorks: [
      'Store guest profiles linked to reservations.',
      'Review previous stays and contact details quickly.',
      'Support returning guests with better context.',
      'Keep your customer list ready for operations and marketing.',
    ],
    bestFor: 'Properties that rely on repeat guests and personalized service.',
  },
  analytics: {
    headline: 'See occupancy and revenue clearly',
    summary: 'Turn bookings into actionable reports so you can plan rates and staffing with confidence.',
    howItWorks: [
      'Review occupancy and revenue trends in one dashboard.',
      'Compare channel and property performance.',
      'Spot slow periods before they become empty nights.',
      'Export insights for owners and managers.',
    ],
    bestFor: 'Operators who need monthly reporting and performance visibility.',
  },
  payment_gateway: {
    headline: 'Collect guest payments on your direct website',
    summary: 'Connect PayMongo, PayPal, or Paynamics so online bookings can check out securely.',
    howItWorks: [
      'Add one or more payment gateways for your property.',
      'Choose which gateway is online for guest checkout.',
      'Guests pay during direct-website booking.',
      'Keep credentials and environments managed in Hofros.',
    ],
    bestFor: 'Merchants taking prepaid or deposit payments on the direct booking site.',
  },
  advanced: {
    headline: 'Control account, team access, and advanced settings',
    summary: 'Manage profile details, users, and deeper account configuration for your property.',
    howItWorks: [
      'Update merchant profile and account preferences.',
      'Invite and manage team users with the right access.',
      'Configure advanced operational settings in one place.',
      'Keep sensitive account changes separated from day-to-day ops.',
    ],
    bestFor: 'Owners and managers who need multi-user access and account controls.',
  },
  portals: {
    headline: 'Connect OTAs and your direct booking website',
    summary: 'Manage Booking Portals, channel connections, and your public booking site.',
    howItWorks: [
      'Connect channels such as Ticketoc and Airbnb.',
      'Build and publish your direct booking website.',
      'Keep portal status and sync settings in one screen.',
      'Map accommodations across connected channels.',
    ],
    bestFor: 'Merchants distributing inventory across OTAs and their own website.',
  },
  dashboard: {
    headline: 'Your daily operations home',
    summary: 'See what needs attention across bookings, setup, and account status.',
    howItWorks: [
      'Open the merchant home dashboard.',
      'Jump into unfinished setup tasks.',
      'Monitor account health at a glance.',
    ],
    bestFor: 'Every merchant account.',
  },
  calendar: {
    headline: 'Control room availability in one calendar',
    summary: 'View and manage stay availability across your rooms.',
    howItWorks: [
      'See room availability by date.',
      'Coordinate stays to reduce double bookings.',
      'Work from a shared operational calendar.',
    ],
    bestFor: 'Front-desk and operations teams.',
  },
  bookings: {
    headline: 'Manage reservations end to end',
    summary: 'Create, review, and update bookings from a single reservation list.',
    howItWorks: [
      'Browse and filter reservations.',
      'Open booking details and guest information.',
      'Take booking actions from one workspace.',
    ],
    bestFor: 'Teams handling daily arrivals and reservation changes.',
  },
  configuration: {
    headline: 'Set up properties, rooms, and rates',
    summary: 'Configure the accommodations that power your calendar and booking flows.',
    howItWorks: [
      'Create properties and rooms.',
      'Define rates and room details.',
      'Keep inventory structure ready for channels and direct booking.',
    ],
    bestFor: 'Merchants setting up or expanding inventory.',
  },
  billing: {
    headline: 'Subscription, invoices, and module activation',
    summary: 'Manage what you pay for and which Hofros modules are turned on.',
    howItWorks: [
      'Review invoices and payment history.',
      'Activate optional modules when you need them.',
      'Pay your subscription when the trial ends.',
    ],
    bestFor: 'Account owners managing Hofros spend.',
  },
}

export function featureKeyForPath(pathname) {
  if (!pathname) return null
  if (pathname === '/dashboard' || pathname === '/getting-started') return 'dashboard'
  if (pathname.startsWith('/bookings')) return 'bookings'
  if (pathname.startsWith('/billing')) return 'billing'
  if (pathname.startsWith('/ota-connect') || pathname.startsWith('/airbnb-connect') || pathname.startsWith('/ticketoc-connect') || pathname.startsWith('/direct-website')) {
    return 'portals'
  }
  for (const [prefix, key] of Object.entries(NAV_FEATURE_KEYS)) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return key
  }
  return null
}

export function isModuleEnabled(features, featureKey) {
  if (!featureKey) return true
  if (featureKey === 'billing') return true
  if (!Array.isArray(features) || features.length === 0) return true
  const row = features.find((feature) => feature.key === featureKey)
  if (!row) return false
  return Boolean(row.enabled)
}

export function findFeature(features, featureKey) {
  if (!Array.isArray(features) || !featureKey) return null
  return features.find((feature) => feature.key === featureKey) || null
}

export function moduleGuideFor(featureKey) {
  return MODULE_GUIDES[featureKey] || {
    headline: 'Unlock this Hofros module',
    summary: 'Activate this module to add it to your merchant workspace.',
    howItWorks: [
      'Review what the module includes.',
      'Activate it for a monthly module fee.',
      'Start using it immediately in your sidebar.',
    ],
    bestFor: 'Merchants who need this capability in Hofros.',
  }
}

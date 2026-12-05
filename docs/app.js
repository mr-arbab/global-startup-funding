export const fundingLabels = {
  grant: 'Cash grant',
  fellowship_grant: 'Fellowship or grant',
  loan: 'Repayable loan',
  service_credits: 'Service credits',
  accelerator_investment: 'Accelerator investment',
  venture_investment: 'Venture investment',
  competition: 'Competition prize',
}
export const statusLabels = {
  open: 'Open', rolling: 'Rolling applications', upcoming: 'Upcoming',
  closed: 'Closed', status_unknown: 'Status unknown',
}
export const matchLabels = {
  potential: 'Potential match',
  review: 'Additional eligibility verification required',
  unavailable: 'Currently unavailable',
}
export const countryName = (country) => new Intl.DisplayNames(['en'], { type: 'region' }).of(country)

export function safeUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null
  } catch {
    return null
  }
}

export function applicationStatus(record, today) {
  if (['open', 'rolling'].includes(record.application_status)
    && record.application_deadline && record.application_deadline < today) return 'closed'
  return record.application_status
}

export function recommend(records, filters = {}, today = new Date().toISOString().slice(0, 10)) {
  const { country, stage, industry, type, equity, status, q = '' } = filters
  const tokens = q.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const results = []
  for (const record of records) {
    const currentStatus = applicationStatus(record, today)
    const countries = record.eligible_countries
    const stages = record.eligible_stages
    const industries = record.eligible_industries
    if (country && countries && !countries.includes(country) && !countries.includes('worldwide')) continue
    if (stage && stages && !stages.includes(stage)) continue
    if (industry && industries && !industries.includes(industry) && !industries.includes('all')) continue
    if (type && record.funding_type !== type) continue
    if (status && currentStatus !== status) continue
    if (equity === 'none' && record.equity_required !== false) continue
    if (equity === 'required' && record.equity_required !== true) continue
    if (equity === 'non-dilutive cash' && (record.equity_required !== false
      || !['grant', 'fellowship_grant'].includes(record.funding_type))) continue
    const searchable = [record.program_name, record.organization, fundingLabels[record.funding_type],
      record.geography_note, ...(countries ?? []).filter(code => code !== 'worldwide').map(countryName),
      ...(stages ?? []), ...(industries ?? []), record.funding_terms, record.key_requirements, record.limitations].join(' ').toLowerCase()
    if (!tokens.every(token => searchable.includes(token))) continue
    const unavailable = ['closed', 'upcoming'].includes(currentStatus)
    const potential = record.verification_status === 'verified' && ['open', 'rolling'].includes(currentStatus)
      && country && countries && stage && stages && industry && industries
      && record.incorporation_requirements && record.equity_required !== null
    const match = unavailable ? 'unavailable' : potential ? 'potential' : 'review'
    const matched = [
      country && countries && countryName(country),
      stage && stages && stage,
      industry && industries && industry,
      type && fundingLabels[type],
      equity && 'documented equity preference',
    ].filter(Boolean)
    const reason = match === 'unavailable'
      ? 'This intake is outside its application window.'
      : (matched.length ? `Selected criteria align for ${matched.join(', ')}. ` : '')
        + (match === 'potential' ? 'Confirm the remaining program requirements before applying.' : 'Check missing founder details, regional rules or intake on the official page.')
    results.push({ record, currentStatus, match, reason })
  }
  return results
}

function start() {
  const form = document.querySelector('#filters')
  const cards = [...document.querySelectorAll('article[data-id]')]
  const status = document.querySelector('#status')
  const records = cards.map(card => JSON.parse(card.dataset.record))

  function render() {
    const filters = Object.fromEntries(new FormData(form))
    const results = new Map(recommend(records, filters).map(result => [result.record.id, result]))
    for (const card of cards) {
      const result = results.get(card.dataset.id)
      card.hidden = !result
      if (!result) continue
      card.classList.toggle('strong', result.match === 'potential')
      card.querySelector('.badge').textContent = matchLabels[result.match]
      card.querySelector('[data-reason]').textContent = result.reason
      card.querySelector('[data-status]').textContent = statusLabels[result.currentStatus]
    }
    for (const section of document.querySelectorAll('[data-directory]')) {
      section.hidden = !section.querySelector('article:not([hidden])')
    }
    status.textContent = results.size ? `${results.size} opportunities shown` : 'No opportunities match these filters.'
  }

  function readUrl() {
    const params = new URLSearchParams(location.search)
    for (const field of form.querySelectorAll('input, select')) {
      const value = params.get(field.name) ?? ''
      field.value = field.type === 'search' ? value.slice(0, 120) : value
      if (field.tagName === 'SELECT' && field.selectedIndex < 0) field.value = ''
    }
    render()
  }

  function update() {
    const params = new URLSearchParams()
    for (const [key, value] of new FormData(form)) if (value) params.set(key, value)
    history.replaceState(null, '', location.pathname + (params.size ? `?${params}` : '') + location.hash)
    render()
  }

  form.hidden = false
  readUrl()
  form.addEventListener('input', update)
  form.addEventListener('submit', event => event.preventDefault())
  form.addEventListener('reset', () => setTimeout(update, 0))
  window.addEventListener('popstate', readUrl)
}

if (typeof document !== 'undefined') start()

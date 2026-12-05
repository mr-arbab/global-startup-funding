import assert from 'node:assert/strict'
import test from 'node:test'
import { recommend, safeUrl, fundingLabels, statusLabels } from '../docs/app.js'
import { columns, csvCell, esc, makeHtml, read, pages } from '../scripts/build.mjs'

const source = await read('data/opportunities.json')
const records = JSON.parse(source)
const today = '2026-12-05'
const find = (id, filters = {}, date = today) => recommend(records, filters, date).find(result => result.record.id === id)

test('verified datasets have unique identifiers, typed terms and safe first-party link fields', () => {
  assert.equal(new Set(records.map(row => row.id)).size, records.length)
  for (const row of records) {
    assert.deepEqual(Object.keys(row), columns)
    assert.match(row.id, /^[a-z0-9-]+$/)
    assert.ok(Object.hasOwn(fundingLabels, row.funding_type))
    assert.ok(Object.hasOwn(statusLabels, row.application_status))
    assert.ok(row.official_evidence_urls.length)
    for (const url of [row.application_url, ...row.official_evidence_urls]) assert.ok(safeUrl(url), url)
    for (const date of [row.last_verified, row.application_deadline].filter(Boolean)) {
      assert.equal(new Date(date).toISOString().slice(0, 10), date)
    }
    for (const amount of [row.funding_amount_min, row.funding_amount_max]) {
      if (amount !== null) assert.ok(Number.isFinite(amount) && amount >= 0 && /^[A-Z]{3}$/.test(row.currency))
    }
    if (row.funding_amount_min !== null && row.funding_amount_max !== null) assert.ok(row.funding_amount_min <= row.funding_amount_max)
    if (row.verification_status === 'verified') {
      assert.ok(['open', 'rolling'].includes(row.application_status) && row.geography_note && row.key_requirements)
      if (row.application_deadline) assert.ok(row.application_deadline >= row.last_verified)
    }
    if (row.funding_type.endsWith('_investment')) assert.equal(row.equity_required, true)
    if (row.funding_type === 'service_credits') assert.notEqual(row.equity_required, true)
  }
})

test('country, stage, funding and equity preferences preserve real category distinctions', () => {
  const founder = { country: 'PK', stage: 'early', industry: 'software', equity: 'non-dilutive cash' }
  assert.equal(find('pakistan-startup-fund', founder).match, 'potential')
  assert.equal(find('pakistan-startup-fund', { ...founder, country: 'CA' }), undefined)
  assert.equal(find('yc-winter-2027', founder), undefined)
  assert.equal(find('aws-activate-founders', founder), undefined)
  assert.equal(find('sba-microloan', { ...founder, country: 'US' }), undefined)
  assert.equal(find('sba-microloan', { country: 'US', type: 'loan' }).record.funding_type, 'loan')
  const solo = { country: 'GB', stage: 'idea', industry: 'software', equity: 'required' }
  assert.equal(find('ef-london-spring-2027', solo).match, 'potential')
})

test('unknowns and missed deadlines cannot produce potential matches', () => {
  const ai = { country: 'US', stage: 'mvp', industry: 'ai' }
  assert.equal(find('google-cloud-scale-ai', ai).match, 'review')
  assert.equal(find('nvidia-inception', ai).match, 'review')
  assert.equal(find('anthropic-startups', ai).match, 'unavailable')
  assert.equal(find('venturewell-pioneer', {}, '2027-01-26').match, 'unavailable')
  assert.equal(find('venturewell-pioneer', { status: 'open' }, '2027-01-26'), undefined)
  assert.equal(find('yc-winter-2027', { ...ai, status: 'open' }).currentStatus, 'open')
  const upcoming = { ...records[0], application_status: 'upcoming' }
  assert.equal(recommend([upcoming], ai, today)[0].match, 'unavailable')
  assert.equal(find('rice-2027', { equity: 'none' }), undefined)
})

test('generated markup and URLs are safe and all artifact formats agree', async () => {
  assert.equal(safeUrl('javascript:alert(1)'), null)
  assert.equal(safeUrl('https://user:pass@example.com/'), null)
  const hostile = '<img src=x onerror=alert(1)>'
  assert.equal(makeHtml([{ ...records[0], program_name: hostile }]).includes(hostile), false)
  assert.ok(csvCell(' =HYPERLINK("https://example.com")').startsWith('"\''))
  const html = await read('docs/index.html')
  const csv = await read('data/opportunities.csv')
  assert.equal(html, makeHtml(records))
  const primary = records.filter(record => record.verification_status === 'verified')
  const watchlist = records.filter(record => record.verification_status !== 'verified')
  assert.deepEqual(JSON.parse(await read('docs/data/opportunities.json')), primary)
  assert.deepEqual(JSON.parse(await read('docs/data/watchlist.json')), watchlist)
  assert.equal(await read('docs/data/opportunities.csv'), csv)
  assert.equal(csv, [columns.join(','), ...primary.map(row => columns.map(key => csvCell(row[key])).join(','))].join('\n') + '\n')
  assert.ok(html.includes(`<link rel="canonical" href="${pages}">`))
  for (const { id, program_name } of records) {
    assert.ok(html.includes(`<article class="card" id="${id}"`))
    assert.ok(html.includes(`<h3>${esc(program_name)}</h3>`))
  }
})

test('Agent Skill frontmatter and its local example reference exist', async () => {
  const skill = await read('skills/startup-funding/SKILL.md')
  const match = skill.match(/^---\nname: ([a-z0-9-]+)\ndescription: ([^\n]+)\n---/)
  assert.equal(match?.[1], 'startup-funding')
  assert.ok(match[2].length <= 1024)
  assert.match(skill, /\(examples\.md\)/)
  assert.match(await read('skills/startup-funding/examples.md'), /Cloud bill support/)
})

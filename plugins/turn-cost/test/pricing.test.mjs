import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const source = fs.readFileSync(path.join(here, '..', 'client.js'), 'utf8')
const marker = "    return {\n      inject: ['slots', 'locale'],"
const probe = [
  'RATES',
  'MODEL_ALIASES',
  'PRICING_CHECKED',
  'isPeak',
  'normalizeModelId',
  'matchRateId',
  'fallbackFor',
  'ratesFor',
  'bucketsFrom',
  'sumBuckets',
  'rateAtPrompt',
  'priceBuckets',
  'buildLedger',
  'resolveRoute',
  'buildEstimate',
  'rateName',
  'modelSummary',
  'warningTexts',
  'money',
  'tokenCount',
  'summaryText',
]
assert.ok(source.includes(marker), 'client.js return shape changed; update the test probe')
const instrumented = source.replace(marker, `    return {\n      __test: { ${probe.join(', ')} },\n      inject: ['slots', 'locale'],`)

let definition
vm.runInNewContext(instrumented, {
  window: { __ModuleLoader__: { load(value) { definition = value } } },
  console,
})
const react = { createElement() { throw new Error('render is not part of the pure pricing tests') } }
const plugin = definition.factory((id) => {
  if (id === 'react') return react
  if (id === 'react-dom') return { createPortal() {} }
  throw new Error(`unexpected require(${id})`)
})
const t = plugin.__test

const TUESDAY = Date.UTC(2026, 11, 15, 2, 0) // 02:00 UTC, a Wednesday peak hour
const TUESDAY_OFF_PEAK = Date.UTC(2026, 11, 15, 5, 0)
const HOUR = 3_600_000

test('DeepSeek V4.1 Flash 1214 keeps the published peak rates and half-price off-peak', () => {
  assert.equal(t.PRICING_CHECKED, '2026-12-14')
  const flash = t.RATES['deepseek-flash']
  assert.deepEqual(
    { input: flash.input, cacheRead: flash.cacheRead, cacheWrite: flash.cacheWrite, output: flash.output },
    { input: 0.3, cacheRead: 0.006, cacheWrite: 0.3, output: 1.2 },
  )
  assert.equal(flash.peak, true)
  assert.equal(flash.label, 'DeepSeek V4.1 Flash 1214')

  const buckets = { input: 1_000_000, cacheRead: 0, cacheWrite: 0, output: 1_000_000 }
  const peak = t.priceBuckets(buckets, 'deepseek-flash', 'deepseek-account', TUESDAY, true)
  const offPeak = t.priceBuckets(buckets, 'deepseek-flash', 'deepseek-account', TUESDAY_OFF_PEAK, true)
  assert.equal(peak.peak, true)
  assert.equal(offPeak.peak, false)
  assert.ok(Math.abs(peak.usd - 1.5) < 1e-12)
  assert.ok(Math.abs(offPeak.usd - 0.75) < 1e-12)

  const cached = t.priceBuckets(
    { input: 0, cacheRead: 1_000_000, cacheWrite: 0, output: 0 },
    'deepseek-flash', 'deepseek-account', TUESDAY, true,
  )
  assert.ok(Math.abs(cached.usd - 0.006) < 1e-12)
  assert.ok(Math.abs(cached.usdByBucket.cacheRead - 0.006) < 1e-12)
})

test('DeepSeek peak windows are the published weekday UTC windows', () => {
  assert.equal(t.isPeak(TUESDAY), true)
  assert.equal(t.isPeak(TUESDAY + 2 * HOUR), false) // 04:00 boundary is exclusive
  assert.equal(t.isPeak(TUESDAY_OFF_PEAK), false)
  assert.equal(t.isPeak(Date.UTC(2026, 11, 15, 6, 0)), true)
  assert.equal(t.isPeak(Date.UTC(2026, 11, 15, 9, 59)), true)
  assert.equal(t.isPeak(Date.UTC(2026, 11, 15, 10, 0)), false)
  assert.equal(t.isPeak(Date.UTC(2026, 11, 19, 2, 0)), false) // Saturday
  assert.equal(t.isPeak(Date.UTC(2026, 11, 20, 2, 0)), false) // Sunday
})

test('DeepSeek snapshot and legacy names share the Flash rate row', () => {
  for (const name of [
    'deepseek-v4.1-flash-1214',
    'deepseek-v4.1-flash',
    'deepseek-v4.1-flash-1017',
    'deepseek-v4-flash',
    'deepseek-v4-flash-vision-exp',
  ]) {
    const resolved = t.ratesFor(name, 'deepseek-account')
    assert.equal(resolved.matchedId, 'deepseek-flash', name)
    assert.equal(resolved.fallback, false, name)
  }
  assert.equal(t.normalizeModelId('deepseek/deepseek-v4.1-flash-1214'), 'deepseek-v4.1-flash-1214')
  assert.equal(t.normalizeModelId('openrouter:deepseek/deepseek-v4.1-flash-1214:free'), 'deepseek-v4.1-flash-1214')
  assert.equal(t.ratesFor('openrouter/deepseek/deepseek-v4.1-flash-1214', 'openrouter').matchedId, 'deepseek-flash')
  assert.equal(t.normalizeModelId('deepseek-flash:free'), 'deepseek-flash')
})

test('catalog snapshot carries the refreshed Gemini, Claude and OpenAI rows', () => {
  const carbon = t.RATES['gemini-4-carbon']
  assert.deepEqual(
    { input: carbon.input, cacheRead: carbon.cacheRead, cacheWrite: carbon.cacheWrite, output: carbon.output },
    { input: 4, cacheRead: 0.2, cacheWrite: 0, output: 20 },
  )
  assert.equal(t.RATES['gemini-2.5-pro'].input, 0.75)
  assert.ok(t.RATES['gemini-4-hydrogen'])
  assert.ok(t.RATES['gemini-4-neon'])
  assert.ok(t.RATES['claude-fable-5-2'])
  assert.ok(t.RATES['gpt-6.2-sol'])
  assert.ok(t.RATES['gpt-6.2-astra'])
  assert.ok(t.RATES['gpt-6-cyber'])
  assert.equal(t.RATES['gpt-4'] !== undefined, true, 'historical ids stay priceable')
})

test('tiered rates use the strictly-greater prompt-token threshold', () => {
  const base = { input: 200_000, cacheRead: 0, cacheWrite: 0, output: 0 }
  const justOver = { input: 200_001, cacheRead: 0, cacheWrite: 0, output: 0 }
  const atThreshold = t.priceBuckets(base, 'gemini-3.1-pro-preview', 'google', TUESDAY, true)
  const over = t.priceBuckets(justOver, 'gemini-3.1-pro-preview', 'google', TUESDAY, true)
  assert.equal(atThreshold.tiered, false)
  assert.ok(Math.abs(atThreshold.usd - 0.4) < 1e-12)
  assert.equal(over.tiered, true)
  assert.ok(Math.abs(over.usd - 0.800004) < 1e-9)

  const cachedHeavy = t.priceBuckets(
    { input: 100_000, cacheRead: 100_001, cacheWrite: 0, output: 0 },
    'gemini-3.1-pro-preview', 'google', TUESDAY, true,
  )
  assert.equal(cachedHeavy.tiered, true, 'cache read counts toward the prompt threshold')

  const haiku = t.priceBuckets(
    { input: 100_001, cacheRead: 0, cacheWrite: 0, output: 0 },
    'claude-haiku-5-5', 'anthropic', TUESDAY, true,
  )
  assert.equal(haiku.tiered, true)

  const aggregate = t.priceBuckets(justOver, 'gemini-3.1-pro-preview', 'google', TUESDAY, false)
  assert.equal(aggregate.tiered, false, 'the coarse aggregate path must not apply a tier')
})

test('ledger prices each request with its own route, time and tier', () => {
  const requests = [
    {
      providerMetadata: { provider: 'deepseek-account', model: 'deepseek-flash' },
      completedAt: TUESDAY,
      usage: { inputTokens: 1_000_000, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 },
    },
    {
      requestConfig: { provider: 'deepseek-account', model: 'deepseek-v4.1-flash-1214' },
      completedAt: TUESDAY_OFF_PEAK,
      usage: { inputTokens: 1_000_000, outputTokens: 1_000_000, cacheReadTokens: 0, cacheWriteTokens: 0 },
    },
    {
      providerMetadata: { provider: 'anthropic', model: 'claude-sonnet-5-5' },
      completedAt: TUESDAY_OFF_PEAK,
      usage: { inputTokens: 1_000_000, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 },
    },
  ]
  const ledger = t.buildLedger(requests, TUESDAY)
  assert.equal(ledger.count, 3)
  assert.equal(ledger.byModel.length, 2)
  assert.equal(ledger.peakPriced, true)
  assert.equal(ledger.peak, null, 'one peak and one off-peak DeepSeek request is mixed')
  assert.ok(Math.abs(ledger.usd - (0.3 + 0.75 + 2)) < 1e-12)

  const flash = ledger.byModel.find((row) => row.model === 'deepseek-flash')
  assert.equal(flash.buckets.input, 2_000_000)
  assert.equal(flash.buckets.output, 1_000_000)
  assert.equal(flash.requestCount, 2)
})

test('matching load-time ledger wins; a mismatched ledger falls back to the aggregate estimate', () => {
  const projection = {
    uncachedInputTokens: 1_000_000,
    outputTokens: 0,
    cacheReadTokens: 0,
    cacheWriteTokens: 0,
  }
  const selection = { lastUsed: { provider: 'deepseek-account', model: 'deepseek-flash' }, next: null }
  const ledger = t.buildLedger([{
    providerMetadata: { provider: 'deepseek-account', model: 'deepseek-flash' },
    completedAt: TUESDAY,
    usage: { inputTokens: 1_000_000, outputTokens: 0 },
  }], TUESDAY)

  const exact = t.buildEstimate(projection, selection, TUESDAY, ledger)
  assert.equal(exact.itemized, true)
  assert.equal(exact.peak, true)
  assert.ok(Math.abs(exact.usd - 0.3) < 1e-12)
  assert.equal(exact.requestCount, 1)

  const stale = t.buildLedger([{
    providerMetadata: { provider: 'deepseek-account', model: 'deepseek-flash' },
    completedAt: TUESDAY,
    usage: { inputTokens: 500_000, outputTokens: 0 },
  }], TUESDAY)
  const coarse = t.buildEstimate(projection, selection, TUESDAY_OFF_PEAK, stale)
  assert.equal(coarse.itemized, false)
  assert.equal(coarse.peak, false)
  assert.ok(Math.abs(coarse.usd - 0.15) < 1e-12, 'off-peak aggregate price')
  assert.equal(coarse.coveragePercent, 50)
  assert.equal(coarse.requestCount, 1)

  const empty = t.buildEstimate(projection, selection, TUESDAY, null)
  assert.equal(empty.itemized, false)
  assert.ok(Math.abs(empty.usd - 0.3) < 1e-12)
})

test('compaction request usage is priced but excluded from the projection match', () => {
  const projection = {
    uncachedInputTokens: 1_000_000,
    outputTokens: 0,
    cacheReadTokens: 0,
    cacheWriteTokens: 0,
  }
  const selection = { lastUsed: { provider: 'deepseek-account', model: 'deepseek-flash' }, next: null }
  const ledger = t.buildLedger([
    {
      purpose: 'assistant',
      providerMetadata: { provider: 'deepseek-account', model: 'deepseek-flash' },
      completedAt: TUESDAY,
      usage: { inputTokens: 1_000_000, outputTokens: 0 },
    },
    {
      purpose: 'compaction',
      providerMetadata: { provider: 'deepseek-account', model: 'deepseek-flash' },
      completedAt: TUESDAY_OFF_PEAK,
      usage: { inputTokens: 500_000, outputTokens: 100_000 },
    },
  ], TUESDAY)

  assert.equal(ledger.count, 2)
  assert.equal(ledger.buckets.input, 1_500_000)
  assert.equal(ledger.projectionBuckets.input, 1_000_000)
  const estimate = t.buildEstimate(projection, selection, TUESDAY, ledger)
  assert.equal(estimate.itemized, true)
  assert.equal(estimate.requestCount, 2)
  assert.ok(Math.abs(estimate.usd - 0.435) < 1e-12)
})

test('unknown models fall back by family and surface a warning', () => {
  assert.equal(t.fallbackFor('claude-opus-9-preview', 'anthropic'), 'claude-opus-5-5')
  assert.equal(t.fallbackFor('claude-fable-9', 'anthropic'), 'claude-fable-5-2')
  assert.equal(t.fallbackFor('gemini-4-unknown', 'google'), 'gemini-4-carbon')
  assert.equal(t.fallbackFor('gemini-9-flash-lite', 'google'), 'gemini-3.5-flash-lite')
  assert.equal(t.fallbackFor('gpt-9.9-sol', 'openai'), 'gpt-6.2-sol')
  assert.equal(t.fallbackFor('some-local-model', 'lmstudio'), 'deepseek-flash')

  const selection = { lastUsed: { provider: 'openai', model: 'gpt-99-preview' }, next: null }
  const usage = { uncachedInputTokens: 1_000_000, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 }
  const estimate = t.buildEstimate(usage, selection, TUESDAY, null)
  assert.equal(estimate.unknownModels.length, 1)
  assert.equal(estimate.unknownModels[0].fallbackId, 'gpt-6.2-sol')
  assert.match(t.warningTexts(estimate, (key, p) => `${key}:${JSON.stringify(p)}`).join(' '), /cost\.unknownModel/)
})

test('money and token formatting stay useful at tiny estimates', () => {
  assert.equal(t.money(0), '$0.00')
  assert.equal(t.money(0.00001), '<$0.0001')
  assert.equal(t.money(0.0004), '$0.0004')
  assert.equal(t.money(0.0123), '$0.012')
  assert.equal(t.money(1.239), '$1.24')
  assert.equal(t.tokenCount(1234567), (1234567).toLocaleString())
})

test('copied summary includes the amount, buckets and pricing date', () => {
  const selection = { lastUsed: { provider: 'deepseek-account', model: 'deepseek-flash' }, next: null }
  const usage = { uncachedInputTokens: 1_000_000, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0 }
  const estimate = t.buildEstimate(usage, selection, TUESDAY, null)
  const translate = (key, params = {}) => `${key}${params.date === undefined ? '' : ` ${params.date}`}`
  const text = t.summaryText(estimate, translate)
  assert.match(text, /cost\.title/)
  assert.match(text, /cost\.bucket\.input/)
  assert.match(text, /2026-12-14/)
  assert.match(text, /cost\.approxNote/)
  assert.match(text, /cost\.(?:peak|offPeak)/, 'the copied summary keeps its peak/off-peak qualifier')
})

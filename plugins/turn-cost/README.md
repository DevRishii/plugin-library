# @local/turn-cost

Shows an estimated API cost for the current session in the composer statistics
row, immediately before the shipped total-token reading.

## What it does

- The shipped composer statistics are two `conversation.composer.dock` entries:
  `activity` (order 0) and `usage` (order 1). This plugin adds a third control,
  `session-cost` at order 0.5, so it renders between them and keeps both
  shipped controls, their readings, and their dialogs intact.
- The reading is `≈ $x.xxx` tagged `est.`, with a tooltip naming it
  "Est. session cost" and disclosing the approximation.
- Clicking the reading opens a breakdown panel. **Total** shows the total
  cost, the priced model (or model count) and peak/off-peak rate state, exact
  token counts, and the cost split across uncached input, cache read, cache
  write, and output.
- **Models** groups the loaded requests by provider/model: token count and
  estimated cost per model, plus how much of the whole-session token total
  those requests cover. It is built from the Trajectory request ledger, so it
  works mid-turn too (the Chat `turn-tail` node only exists after `turn/end`).
- **Copy summary** writes a plain-text cost summary (including the peak or
  off-peak qualifier) to the clipboard.
- **Reload usage** asks the Client sessions service to re-read the session's
  projections (`refreshProjections(sessionId)`) and shows a brief confirmation.
  The reading is also reactive: new usage normally updates it without pressing
  the button. It reloads usage counts, not the price table.
- Opening the dialog moves keyboard focus into it; Escape, the close button, or
  an outside click closes it and returns focus to the pill. The two view buttons
  expose `aria-pressed`, and copy feedback is announced through `aria-live`.
- "How this is estimated" is a collapsible detail block with the technical
  caveats; the visible one-line note says only that the figure is an estimate
  and that subagent sessions are not included.
- English and Simplified Chinese copy are registered with the slot locale.
  Every visible label, table header, coverage line, and button is translated.

## How the estimate is built

The whole-log `tokenUsage` projection supplies the authoritative four buckets
(`uncachedInputTokens`, `cacheReadTokens`, `cacheWriteTokens`, `outputTokens`).
The Client also loads the Trajectory snapshot, whose `requests` carry each
request's `usage`, its provider/model (`providerMetadata` or `requestConfig`),
and its `completedAt` / `startedAt` timestamps.

`buildLedger(requests)` prices each request on its own: its own model rates, its
own prompt size for a long-context tier, and its own time for DeepSeek's peak
window. Its projection-comparable bucket sums (assistant requests only) are
compared with the `tokenUsage` projection. Compaction summary requests carry
usage on their own event, which that projection does not fold, so they are
priced in the ledger but left out of the comparison. If the sums are equal
(typically because the whole session is loaded), the itemized ledger is the
Total and is marked itemized. If they differ (paged history), the Total falls
back to the old aggregate path: all four projection buckets are priced at the
last recorded route, the peak decision uses the session summary's `updatedAt`,
and long-context tiers are not applied. The panel says which mode was used and
the Models tab reports loaded-request coverage.

`modelSelection.lastUsed` (the route of the latest recorded request) wins over
`next` for the aggregate path. Selecting a different model does not reprice
tokens that were billed at the previous model's rates.

A request's prompt side is `input + cacheRead + cacheWrite`. A catalog tier
applies when that number is **strictly greater** than its `inputTokensAbove`
threshold; the highest matched threshold wins. This mirrors pi-ai's
`calculateCost`.

## Pricing snapshot — 2026-12-14

DeepSeek's official price sheet lists **DeepSeek-V4.1-Flash-1214** as the
current version behind the `deepseek-flash` API model name. The 1214 update did
not change the API name or pricing. `deepseek-flash` is therefore the priced
row; snapshot-style and legacy names (`deepseek-v4.1-flash-1214`,
`deepseek-v4.1-flash`, `deepseek-v4.1-flash-1017`, `deepseek-v4-flash`,
`deepseek-v4-flash-vision-exp`) are aliases of that row. USD per 1,000,000
tokens, peak / off-peak:

| Model | Uncached input | Cache read | Output |
|---|---:|---:|---:|
| deepseek-flash — DeepSeek-V4.1-Flash-1214 | 0.30 / 0.15 | 0.006 / 0.003 | 1.20 / 0.60 |
| deepseek-v4-pro — DeepSeek-V4-Pro-0813 | 1.32 / 0.66 | 0.044 / 0.022 | 3.96 / 1.98 |

- Off-peak is exactly half the peak price. Peak hours are 01:00–04:00 and
  06:00–10:00 UTC, Monday–Friday (09:00–12:00 and 14:00–18:00 Beijing time).
  Weekends and all other hours are off-peak. Chinese public holidays are not
  modeled.
- DeepSeek has no separate published cache-write rate; a cache-miss input token
  is the priced write path, so `cacheWrite` equals the input rate. Actual
  DeepSeek usage reports cache-write tokens as 0.
- Context: 1M tokens; maximum output: 384K.
- Sources:
  <https://api-docs.deepseek.com/quick_start/pricing/> and
  <https://api-docs.deepseek.com/updates/> (2026-12-14 entry).

The Gemini, Claude, and OpenAI rows are the **2026-12-14 snapshot of the
installed pi-ai 1.9.0 provider catalog** (`@earendil-works/pi-ai`, catalog
`generatedAt` 2026-12-09), cross-checked against the provider pricing pages.
It contains 83 current chat rows (24 Gemini, 16 Claude, 41 OpenAI, 2 DeepSeek)
plus 19 historical rows retained from the previous table so old sessions still
price at the rates they were billed under. Examples of the refreshed rows:

| Model | Input | Cache read | Cache write | Output |
|---|---:|---:|---:|---:|
| Gemini 4 Argon / Carbon | 4.00 | 0.20 | 0 | 20.00 |
| Gemini 4 Neon | 3.00 | 0.15 | 0 | 15.00 |
| Gemini 4 Hydrogen | 1.50 | 0.075 | 0 | 7.50 |
| Claude Fable 5.2 | 8.00 | 0.20 | 10.00 | 40.00 |
| Claude Opus 5.5 | 4.00 | 0.20 | 5.00 | 20.00 |
| Claude Sonnet 5.5 | 2.00 | 0.10 | 2.50 | 10.00 |
| Claude Haiku 5.5 | 0.10 | 0.01 | 0.125 | 0.50 |
| GPT-6.2 Sol | 2.00 | 0.10 | 2.50 | 10.00 |
| GPT-6.2 Astra | 8.00 | 0.40 | 10.00 | 40.00 |

New catalog rows include Gemini 4 Hydrogen/Neon, `gemini-pro-latest`,
`gemini-robotics-er-2-preview`, Claude Fable 5.2, GPT-5.6 Cyber, GPT-6 Cyber,
GPT-6.2 Sol/Astra, several healthcare variants, and `chat-latest`. Corrected
base rates include Gemini 4 Argon/Carbon (doubled to 4/0.20/20 on 2026-12-01),
Gemini 2.5 Pro (0.75/0.075/3.75), and `gpt-daybreak-blue-latest`
(5/0.50/6.25/30). Tiered rows include Gemini 3.1 Pro / Deep Research / pro
latest above 200K prompt tokens, Claude Haiku 5.5 above 100K, and the GPT
families above 272K; the tier data is in `RATES` and is applied per request.
Gemini 3.6/3.8 Flash are still at their launch rates through 2026-12-31 and the
catalog snapshot will need refreshing after that (as will any provider change).

Model ids match exactly, then by the longest table key the id extends across
`-`, `.`, or `@`. Provider prefixes (`google/gemini-4-argon`), route prefixes
(`openai:gpt-6.2-sol`), and gateway variants (`gemini-4-carbon:free`) are
removed before matching. An unrecognized id falls back to the closest
same-family row (Opus/Sonnet/Haiku/Fable, Gemini 4/Flash, GPT Sol/Terra/Luna/
Pro/Cyber/Astra), and the panel and tooltip name both the unknown model and the
fallback row.

## Accuracy limits

- The aggregate `tokenUsage` projection carries no per-request model, timestamp,
  or input size. The per-request ledger fixes that for the loaded Trajectory
  window, but paged-out history falls back to the aggregate estimate, which
  prices every bucket at the last recorded route, uses one peak decision from
  `updatedAt`, and does not model tiers. The panel marks that case as coarse.
- A request is assigned the peak rate from its completion time (or start time
  while still running). A request that crosses a peak boundary is priced once,
  by that single timestamp.
- The Trajectory `RequestView.usage` is one request's recorded usage after
  retries; retry attempts are not separately repriced.
- Catalog list prices only: gateway markups or provider-specific discounts,
  caching-storage fees, image/audio special rates, and non-token service fees
  are not modeled. Subagent sessions and sibling sessions are not included.
- Chinese public holidays are not modeled.
- The figures are an estimate, not a bill.

## Install and test

This bundle is linked into the `desktop` profile from the default-workspace
`turn-cost` directory. Editing `client.js` does not require a reinstall; a page
refresh picks up Client-file changes when hot reload is unavailable. The
package declares `engines.dsh: ^0.3.0-rc.2`, the running Harness version it was
verified against.

```powershell
node --test test/pricing.test.mjs
```

The tests run the pure pricing helpers out of `client.js` in a `node:vm`
sandbox: DeepSeek 1214 rates, peak windows, aliases, catalog corrections,
tier thresholds, per-request ledger, aggregate fallback, fallback families,
formatting, and the copied summary.

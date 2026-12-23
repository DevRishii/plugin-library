window.__ModuleLoader__.load({
  id: '@local/turn-cost',
  factory(require) {
    const React = require('react');
    const { createPortal } = require('react-dom');
    const h = React.createElement;

    /** Locale namespace owned by this plugin. */
    const NS = 'turn-cost';

    /** Date the DeepSeek price sheet and the installed pi-ai catalog were checked. */
    const PRICING_CHECKED = '2026-12-14';

    /**
     * USD per 1,000,000 tokens. This is the 2026-12-14 snapshot of the
     * installed pi-ai provider catalog (generated 2026-12-09) plus the official
     * DeepSeek price sheet read the same day.
     *
     * DeepSeek rows carry the peak rate; off-peak usage bills at exactly half.
     * `deepseek-flash` serves DeepSeek-V4.1-Flash-1214 (its 1214 update had no
     * price change). Cache reads use the cache-hit rate; DeepSeek has no
     * separate cache-write bucket, so any reported cache-write tokens use the
     * cache-miss (input) rate. Source: api-docs.deepseek.com/quick_start/pricing.
     *
     * Gemini, Claude, and OpenAI rows come from the pi-ai catalog installed
     * with this Harness. `tiers` are the catalog's long-context tiers: a tier
     * applies when prompt tokens (uncached input + cache read + cache write)
     * are strictly greater than `inputTokensAbove`. Gemini's cache-write price
     * is reported as 0. Google's Gemini 4 Carbon and Argon rates doubled on
     * 2026-12-01; Gemini 3.8/3.6 Flash are still at their 2026 launch rates
     * (their catalog snapshot takes effect through 2026-12-31).
     *
     * Rows below the "Historical ids" comment were dropped by the current
     * catalog but are kept so older sessions keep the rates they were billed
     * under. They are not current recommendations.
     */
    const RATES = {
    // DeepSeek: the official USD peak rates (off-peak bills at half).
      // deepseek-flash now serves DeepSeek-V4.1-Flash-1214; its API model name is unchanged.
      'deepseek-flash': { input: 0.3, cacheRead: 0.006, cacheWrite: 0.3, output: 1.2, peak: true, label: 'DeepSeek V4.1 Flash 1214' },
      'deepseek-v4-pro': { input: 1.32, cacheRead: 0.044, cacheWrite: 1.32, output: 3.96, peak: true, label: 'DeepSeek V4 Pro' },
      // Google Gemini.
      'deep-research-max-preview-04-2026': { input: 2, cacheRead: 0.2, cacheWrite: 0, output: 12, tiers: [{ inputTokensAbove: 200000, input: 4, cacheRead: 0.4, cacheWrite: 0, output: 18 }] },
      'deep-research-preview-04-2026': { input: 2, cacheRead: 0.2, cacheWrite: 0, output: 12, tiers: [{ inputTokensAbove: 200000, input: 4, cacheRead: 0.4, cacheWrite: 0, output: 18 }] },
      'gemini-2.5-flash': { input: 0.3, cacheRead: 0.03, cacheWrite: 0, output: 2.5 },
      'gemini-2.5-flash-lite': { input: 0.1, cacheRead: 0.01, cacheWrite: 0, output: 0.4 },
      'gemini-2.5-pro': { input: 0.75, cacheRead: 0.075, cacheWrite: 0, output: 3.75 },
      'gemini-3-flash-preview': { input: 0.5, cacheRead: 0.05, cacheWrite: 0, output: 3 },
      'gemini-3.1-flash-lite': { input: 0.25, cacheRead: 0.025, cacheWrite: 0, output: 1.5 },
      'gemini-3.1-pro-preview': { input: 2, cacheRead: 0.2, cacheWrite: 0, output: 12, tiers: [{ inputTokensAbove: 200000, input: 4, cacheRead: 0.4, cacheWrite: 0, output: 18 }] },
      'gemini-3.1-pro-preview-customtools': { input: 2, cacheRead: 0.2, cacheWrite: 0, output: 12, tiers: [{ inputTokensAbove: 200000, input: 4, cacheRead: 0.4, cacheWrite: 0, output: 18 }] },
      'gemini-3.5-flash': { input: 1.5, cacheRead: 0.15, cacheWrite: 0, output: 9 },
      'gemini-3.5-flash-lite': { input: 0.3, cacheRead: 0.03, cacheWrite: 0, output: 2.5 },
      'gemini-3.6-flash': { input: 0.75, cacheRead: 0.075, cacheWrite: 0, output: 3.75 },
      'gemini-3.7-flash': { input: 0.75, cacheRead: 0.075, cacheWrite: 0, output: 3.75 },
      'gemini-3.8-flash': { input: 0.75, cacheRead: 0.075, cacheWrite: 0, output: 3.75 },
      'gemini-4-argon': { input: 4, cacheRead: 0.2, cacheWrite: 0, output: 20 },
      'gemini-4-carbon': { input: 4, cacheRead: 0.2, cacheWrite: 0, output: 20 },
      'gemini-4-hydrogen': { input: 1.5, cacheRead: 0.075, cacheWrite: 0, output: 7.5 },
      'gemini-4-neon': { input: 3, cacheRead: 0.15, cacheWrite: 0, output: 15 },
      'gemini-flash-latest': { input: 1.5, cacheRead: 0.15, cacheWrite: 0, output: 9 },
      'gemini-flash-lite-latest': { input: 0.25, cacheRead: 0.025, cacheWrite: 0, output: 1.5 },
      'gemini-pro-latest': { input: 2, cacheRead: 0.2, cacheWrite: 0, output: 12, tiers: [{ inputTokensAbove: 200000, input: 4, cacheRead: 0.4, cacheWrite: 0, output: 18 }] },
      'gemini-robotics-er-2-preview': { input: 1, cacheRead: 0.1, cacheWrite: 0, output: 5 },
      'gemma-4-26b-a4b-it': { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 },
      'gemma-4-31b-it': { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 },
      // Anthropic Claude.
      'claude-fable-5': { input: 10, cacheRead: 1, cacheWrite: 12.5, output: 50 },
      'claude-fable-5-1': { input: 10, cacheRead: 0.25, cacheWrite: 12.5, output: 50 },
      'claude-fable-5-2': { input: 8, cacheRead: 0.2, cacheWrite: 10, output: 40 },
      'claude-haiku-4-5': { input: 1, cacheRead: 0.1, cacheWrite: 1.25, output: 5 },
      'claude-haiku-4-5-20251001': { input: 1, cacheRead: 0.1, cacheWrite: 1.25, output: 5 },
      'claude-haiku-5-5': { input: 0.1, cacheRead: 0.01, cacheWrite: 0.125, output: 0.5, tiers: [{ inputTokensAbove: 100000, input: 0.5, cacheRead: 0.05, cacheWrite: 0.625, output: 2.5 }] },
      'claude-opus-4-5': { input: 5, cacheRead: 0.5, cacheWrite: 6.25, output: 25 },
      'claude-opus-4-5-20251101': { input: 5, cacheRead: 0.5, cacheWrite: 6.25, output: 25 },
      'claude-opus-4-6': { input: 5, cacheRead: 0.5, cacheWrite: 6.25, output: 25 },
      'claude-opus-4-7': { input: 5, cacheRead: 0.5, cacheWrite: 6.25, output: 25 },
      'claude-opus-4-8': { input: 5, cacheRead: 0.5, cacheWrite: 6.25, output: 25 },
      'claude-opus-5': { input: 5, cacheRead: 0.5, cacheWrite: 6.25, output: 25 },
      'claude-opus-5-5': { input: 4, cacheRead: 0.2, cacheWrite: 5, output: 20 },
      'claude-sonnet-4-6': { input: 3, cacheRead: 0.3, cacheWrite: 3.75, output: 15 },
      'claude-sonnet-5': { input: 2, cacheRead: 0.2, cacheWrite: 2.5, output: 10 },
      'claude-sonnet-5-5': { input: 2, cacheRead: 0.1, cacheWrite: 2.5, output: 10 },
      // OpenAI.
      'chat-latest': { input: 5, cacheRead: 0.5, cacheWrite: 0, output: 30 },
      'gpt-4.1': { input: 2, cacheRead: 0.5, cacheWrite: 0, output: 8 },
      'gpt-4.1-mini': { input: 0.4, cacheRead: 0.1, cacheWrite: 0, output: 1.6 },
      'gpt-4o': { input: 2.5, cacheRead: 1.25, cacheWrite: 0, output: 10 },
      'gpt-4o-2024-08-06': { input: 2.5, cacheRead: 1.25, cacheWrite: 0, output: 10 },
      'gpt-4o-2024-11-20': { input: 2.5, cacheRead: 1.25, cacheWrite: 0, output: 10 },
      'gpt-4o-mini': { input: 0.15, cacheRead: 0.075, cacheWrite: 0, output: 0.6 },
      'gpt-5': { input: 1.25, cacheRead: 0.125, cacheWrite: 0, output: 10 },
      'gpt-5-mini': { input: 0.25, cacheRead: 0.025, cacheWrite: 0, output: 2 },
      'gpt-5-nano': { input: 0.05, cacheRead: 0.005, cacheWrite: 0, output: 0.4 },
      'gpt-5-pro': { input: 15, cacheRead: 0, cacheWrite: 0, output: 120 },
      'gpt-5.1': { input: 1.25, cacheRead: 0.125, cacheWrite: 0, output: 10 },
      'gpt-5.2': { input: 1.75, cacheRead: 0.175, cacheWrite: 0, output: 14 },
      'gpt-5.2-pro': { input: 21, cacheRead: 0, cacheWrite: 0, output: 168 },
      'gpt-5.3-codex': { input: 1.75, cacheRead: 0.175, cacheWrite: 0, output: 14 },
      'gpt-5.4': { input: 2.5, cacheRead: 0.25, cacheWrite: 0, output: 15, tiers: [{ inputTokensAbove: 272000, input: 5, cacheRead: 0.5, cacheWrite: 0, output: 22.5 }] },
      'gpt-5.4-mini': { input: 0.75, cacheRead: 0.075, cacheWrite: 0, output: 4.5 },
      'gpt-5.4-nano': { input: 0.2, cacheRead: 0.02, cacheWrite: 0, output: 1.25 },
      'gpt-5.4-pro': { input: 30, cacheRead: 0, cacheWrite: 0, output: 180, tiers: [{ inputTokensAbove: 272000, input: 60, cacheRead: 0, cacheWrite: 0, output: 270 }] },
      'gpt-5.5': { input: 5, cacheRead: 0.5, cacheWrite: 0, output: 30, tiers: [{ inputTokensAbove: 272000, input: 10, cacheRead: 1, cacheWrite: 0, output: 45 }] },
      'gpt-5.5-pro': { input: 30, cacheRead: 0, cacheWrite: 0, output: 180, tiers: [{ inputTokensAbove: 272000, input: 60, cacheRead: 0, cacheWrite: 0, output: 270 }] },
      'gpt-5.6-cyber': { input: 12.5, cacheRead: 1.25, cacheWrite: 15.625, output: 75 },
      'gpt-5.6-luna': { input: 0.2, cacheRead: 0.02, cacheWrite: 0.25, output: 1.2, tiers: [{ inputTokensAbove: 272000, input: 0.4, cacheRead: 0.04, cacheWrite: 0.5, output: 1.8 }] },
      'gpt-5.6-sol': { input: 4, cacheRead: 0.4, cacheWrite: 5, output: 20, tiers: [{ inputTokensAbove: 272000, input: 8, cacheRead: 0.8, cacheWrite: 10, output: 30 }] },
      'gpt-5.6-terra': { input: 2, cacheRead: 0.2, cacheWrite: 2.5, output: 12, tiers: [{ inputTokensAbove: 272000, input: 4, cacheRead: 0.4, cacheWrite: 5, output: 18 }] },
      'gpt-6-astra': { input: 10, cacheRead: 1, cacheWrite: 12.5, output: 50, tiers: [{ inputTokensAbove: 272000, input: 20, cacheRead: 2, cacheWrite: 25, output: 75 }] },
      'gpt-6-astra-healthcare': { input: 10, cacheRead: 1, cacheWrite: 0, output: 50, tiers: [{ inputTokensAbove: 272000, input: 20, cacheRead: 2, cacheWrite: 0, output: 75 }] },
      'gpt-6-cyber': { input: 20, cacheRead: 2, cacheWrite: 25, output: 100, tiers: [{ inputTokensAbove: 272000, input: 40, cacheRead: 4, cacheWrite: 50, output: 150 }] },
      'gpt-6-luna': { input: 0.1, cacheRead: 0.01, cacheWrite: 0.125, output: 0.5, tiers: [{ inputTokensAbove: 272000, input: 0.2, cacheRead: 0.02, cacheWrite: 0.25, output: 0.75 }] },
      'gpt-6-sol': { input: 2, cacheRead: 0.2, cacheWrite: 2.5, output: 10, tiers: [{ inputTokensAbove: 272000, input: 4, cacheRead: 0.4, cacheWrite: 5, output: 15 }] },
      'gpt-6.1-sol': { input: 2, cacheRead: 0.1, cacheWrite: 2.5, output: 10, tiers: [{ inputTokensAbove: 272000, input: 4, cacheRead: 0.2, cacheWrite: 5, output: 15 }] },
      'gpt-6.1-sol-healthcare': { input: 2, cacheRead: 0.1, cacheWrite: 0, output: 10, tiers: [{ inputTokensAbove: 272000, input: 4, cacheRead: 0.2, cacheWrite: 0, output: 15 }] },
      'gpt-6.1-terra': { input: 1, cacheRead: 0.05, cacheWrite: 1.25, output: 5, tiers: [{ inputTokensAbove: 272000, input: 2, cacheRead: 0.1, cacheWrite: 2.5, output: 7.5 }] },
      'gpt-6.2-astra': { input: 8, cacheRead: 0.4, cacheWrite: 10, output: 40, tiers: [{ inputTokensAbove: 272000, input: 16, cacheRead: 0.8, cacheWrite: 20, output: 60 }] },
      'gpt-6.2-astra-healthcare': { input: 8, cacheRead: 0.4, cacheWrite: 10, output: 40, tiers: [{ inputTokensAbove: 272000, input: 16, cacheRead: 0.8, cacheWrite: 20, output: 60 }] },
      'gpt-6.2-sol': { input: 2, cacheRead: 0.1, cacheWrite: 2.5, output: 10, tiers: [{ inputTokensAbove: 272000, input: 4, cacheRead: 0.2, cacheWrite: 5, output: 15 }] },
      'gpt-6.2-sol-healthcare': { input: 2, cacheRead: 0.1, cacheWrite: 2.5, output: 10, tiers: [{ inputTokensAbove: 272000, input: 4, cacheRead: 0.2, cacheWrite: 5, output: 15 }] },
      'gpt-daybreak-blue-latest': { input: 5, cacheRead: 0.5, cacheWrite: 6.25, output: 30, tiers: [{ inputTokensAbove: 272000, input: 10, cacheRead: 1, cacheWrite: 12.5, output: 45 }] },
      'gpt-daybreak-red-latest': { input: 12.5, cacheRead: 1.25, cacheWrite: 15.625, output: 75 },
      'o3': { input: 2, cacheRead: 0.5, cacheWrite: 0, output: 8 },
      'o3-pro': { input: 20, cacheRead: 0, cacheWrite: 0, output: 80 },

    // Historical ids kept from the previous table when the installed catalog dropped them.
      'gemini-2.5-computer-use-preview-10-2025': { input: 1.25, cacheRead: 0, cacheWrite: 0, output: 10 },
      'gemini-3.1-flash-lite-image': { input: 0.25, cacheRead: 0, cacheWrite: 0, output: 30 },
      'gemini-3.1-flash-lite-preview': { input: 0.25, cacheRead: 0.025, cacheWrite: 0, output: 1.5 },
      'gemini-3.1-flash-live-preview': { input: 0.75, cacheRead: 0, cacheWrite: 0, output: 4.5 },
      'claude-sonnet-4-5': { input: 3, cacheRead: 0.3, cacheWrite: 3.75, output: 15 },
      'claude-sonnet-4-5-20250929': { input: 3, cacheRead: 0.3, cacheWrite: 3.75, output: 15 },
      'gpt-4': { input: 30, cacheRead: 0, cacheWrite: 0, output: 60 },
      'gpt-4-turbo': { input: 10, cacheRead: 0, cacheWrite: 0, output: 30 },
      'gpt-4.1-nano': { input: 0.1, cacheRead: 0.025, cacheWrite: 0, output: 0.4 },
      'gpt-4o-2024-05-13': { input: 5, cacheRead: 0, cacheWrite: 0, output: 15 },
      'gpt-5-chat-latest': { input: 1.25, cacheRead: 0.125, cacheWrite: 0, output: 10 },
      'gpt-5.2-chat-latest': { input: 1.75, cacheRead: 0.175, cacheWrite: 0, output: 14 },
      'gpt-5.3-chat-latest': { input: 1.75, cacheRead: 0.175, cacheWrite: 0, output: 14 },
      'gpt-5.3-codex-spark': { input: 1.75, cacheRead: 0.175, cacheWrite: 0, output: 14 },
      'gpt-realtime-2.1': { input: 4, cacheRead: 0.4, cacheWrite: 0, output: 24 },
      'o1': { input: 15, cacheRead: 7.5, cacheWrite: 0, output: 60 },
      'o1-pro': { input: 150, cacheRead: 0, cacheWrite: 0, output: 600 },
      'o3-mini': { input: 1.1, cacheRead: 0.55, cacheWrite: 0, output: 4.4 },
      'o4-mini': { input: 1.1, cacheRead: 0.275, cacheWrite: 0, output: 4.4 },
    };

    /**
     * Names a gateway or snapshot may record for a model that is already in
     * RATES. DeepSeek's price sheet says `deepseek-flash` is the API model
     * name; the legacy v4 flash names and the snapshot-style names still route
     * to V4.1 Flash at the same price.
     */
    const MODEL_ALIASES = {
      'deepseek-v4.1-flash-1214': 'deepseek-flash',
      'deepseek-v4.1-flash': 'deepseek-flash',
      'deepseek-v4.1-flash-1017': 'deepseek-flash',
      'deepseek-v4-flash': 'deepseek-flash',
      'deepseek-v4-flash-vision-exp': 'deepseek-flash',
    };

    /** Route whose rates price a model the table does not name. */
    const DEFAULT_FALLBACK_MODEL = 'deepseek-flash';
    /** Off-peak multiplier published alongside the DeepSeek peak rates. */
    const OFF_PEAK_FACTOR = 0.5;
    /**
     * Peak windows as [startHour, endHour) in UTC, Monday through Friday:
     * 01:00-04:00 and 06:00-10:00 UTC, DeepSeek's published Chinese business
     * hours (09:00-12:00 and 14:00-18:00 Beijing time). Every other hour, and
     * both weekend days, is off-peak. Chinese public holidays are not modeled;
     * on those days this estimate charges the peak rate where the provider
     * charges off-peak.
     */
    const PEAK_WINDOWS = [[1, 4], [6, 10]];
    const BUCKET_KEYS = ['input', 'cacheRead', 'cacheWrite', 'output'];

    /** English copy; the zh dictionary mirrors its key set. */
    const en = {
      'cost.title': 'Est. session cost',
      'cost.amount': '≈ {amount}',
      'cost.estimateTag': 'est.',
      'cost.open': 'Open cost breakdown and refresh',
      'cost.panelTitle': 'Estimated session cost',
      'cost.close': 'Close',
      'cost.refresh': 'Reload usage',
      'cost.refreshing': 'Reloading…',
      'cost.refreshed': 'Usage reloaded',
      'cost.refreshFailed': 'Reload failed; showing the last reading.',
      'cost.copy': 'Copy summary',
      'cost.copied': 'Copied',
      'cost.copyFailed': 'Copy failed',
      'cost.approxNote': 'Approximate estimate, not a bill',
      'cost.note': 'Estimated, not a bill. Subagent sessions are not included.',
      'cost.how': 'How this is estimated',
      'cost.details': "When the loaded request list matches the whole-session token total, every request is priced with its own model, timestamp, and long-context tier. Otherwise the total is priced from aggregate tokens at the last recorded route, without tiers. Bucket rows are rounded separately and may add up to slightly more or less than the total. Subagent sessions are not included.",
      'cost.tabLabel': 'Cost breakdown view',
      'cost.tabTotal': 'Total',
      'cost.tabModels': 'Models',
      'cost.tokens': 'Tokens',
      'cost.cost': 'Cost',
      'cost.modelColumn': 'Model',
      'cost.bucket.input': 'Uncached input',
      'cost.bucket.cacheRead': 'Cache read',
      'cost.bucket.cacheWrite': 'Cache write',
      'cost.bucket.output': 'Output',
      'cost.model': 'Priced at {model}',
      'cost.modelsMixed': 'Priced across {count} models — see Models',
      'cost.peak': 'Peak rate',
      'cost.offPeak': 'Off-peak rate',
      'cost.peakMixed': 'Peak and off-peak rates',
      'cost.unknownModel': 'No published price for {model}; priced at {fallback} rates.',
      'cost.fallbackModel': 'No recorded model; priced at {fallback} rates.',
      'cost.itemized': 'Itemized from {count} requests.',
      'cost.coarse': "Whole-session estimate from aggregate tokens at the last recorded route; per-request tiers and peak windows aren't modeled in this mode.",
      'cost.tiered': 'Long-context tier applied to {count} requests.',
      'cost.modelsEmpty': 'No usage-bearing requests are loaded yet.',
      'cost.modelsCoverage': '{count} loaded requests · {percent}% of session tokens',
      'cost.modelsCoverageExact': '{count} requests · covers the whole session total',
      'cost.pricingChecked': 'Pricing checked {date}',
      'cost.unknownRoute': 'Unknown route',
    };
    /** Simplified Chinese copy, key-identical to English. */
    const zh = {
      'cost.title': '预估会话费用',
      'cost.amount': '≈ {amount}',
      'cost.estimateTag': '预估',
      'cost.open': '打开费用明细并刷新',
      'cost.panelTitle': '预估会话费用',
      'cost.close': '关闭',
      'cost.refresh': '重新读取用量',
      'cost.refreshing': '读取中…',
      'cost.refreshed': '用量已读取',
      'cost.refreshFailed': '读取失败，仍显示上次读数。',
      'cost.copy': '复制摘要',
      'cost.copied': '已复制',
      'cost.copyFailed': '复制失败',
      'cost.approxNote': '仅为估算，并非账单',
      'cost.note': '仅为估算，并非账单。不含子会话。',
      'cost.how': '估算方法',
      'cost.details': '若已加载的请求列表与会话 token 总量一致，则每个请求按其自身的模型、时间与长上下文阶梯价格分别计价；否则总量按最近记录的模型以聚合 token 估算，且不计阶梯价格。分项金额各自四舍五入，相加可能与总计略有出入。不含子会话。',
      'cost.tabLabel': '费用明细视图',
      'cost.tabTotal': '总计',
      'cost.tabModels': '模型',
      'cost.tokens': 'Token',
      'cost.cost': '费用',
      'cost.modelColumn': '模型',
      'cost.bucket.input': '未缓存输入',
      'cost.bucket.cacheRead': '缓存读取',
      'cost.bucket.cacheWrite': '缓存写入',
      'cost.bucket.output': '输出',
      'cost.model': '按 {model} 计价',
      'cost.modelsMixed': '按 {count} 个模型计价，详见“模型”',
      'cost.peak': '高峰价格',
      'cost.offPeak': '非高峰价格',
      'cost.peakMixed': '高峰与非高峰价格',
      'cost.unknownModel': '{model} 没有公开价格，按 {fallback} 价格计算。',
      'cost.fallbackModel': '没有已记录的模型，按 {fallback} 价格计算。',
      'cost.itemized': '按 {count} 个请求逐笔计价。',
      'cost.coarse': '根据聚合 token 按最近记录的模型估算整段会话；此模式未建模逐请求阶梯价与高峰时段。',
      'cost.tiered': '{count} 个请求触发了长上下文阶梯价格。',
      'cost.modelsEmpty': '尚无带用量的已加载请求。',
      'cost.modelsCoverage': '已加载 {count} 个请求 · 覆盖 {percent}% 的会话 token',
      'cost.modelsCoverageExact': '{count} 个请求 · 覆盖整段会话用量',
      'cost.pricingChecked': '价格核对日期：{date}',
      'cost.unknownRoute': '未知路由',
    };
    /** Fallback copy for a run without the locale service. */
    const FALLBACK = en;

    /** Component-local sheet; unmounting the pill removes it with the component. */
    const CSS = `
.tc-stat{min-width:0;font-size:calc(var(--dsh-content-font-size-secondary,13px) - 1px);line-height:calc(20px + var(--dsh-content-font-delta-secondary,0px));display:inline-flex;position:relative}
.tc-stat-pill{box-sizing:border-box;border-radius:var(--dsw-radius-sm,6px);max-width:100%;color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary));font:inherit;font-variant-numeric:tabular-nums;line-height:inherit;white-space:nowrap;background:0 0;border:none;align-items:center;gap:6px;padding:1px 8px;display:inline-flex;cursor:pointer;transition:background-color .12s ease}
.tc-stat-pill:hover{background:var(--dsw-alias-bg-layer-2)}
.tc-stat-pill:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.tc-stat-pill svg{flex:none;width:14px;height:14px}
.tc-stat-amount{text-overflow:ellipsis;min-width:0;overflow:hidden}
.tc-stat-tag{flex:none;font-size:10px;line-height:14px;padding:0 3px;border:.5px solid var(--dsw-alias-border-l1,var(--dsw-alias-border-l2));border-radius:4px;color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary))}
.tc-panel{position:fixed;z-index:2147483000;box-sizing:border-box;width:min(340px,calc(100vw - 16px));overflow:auto;padding:12px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-overlay);box-shadow:0 10px 30px rgba(0,0,0,.18);color:var(--dsw-alias-label-primary);font-size:12px;line-height:18px;text-align:left}
.tc-panel-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.tc-panel-title{font-weight:600;font-size:12px;line-height:18px}
.tc-tab-switch{display:flex;gap:4px;background:var(--dsw-alias-bg-layer-2);padding:2px;border-radius:6px}
.tc-tab-switch button{border:none;background:0 0;padding:2px 8px;border-radius:4px;font-size:11px;cursor:pointer;color:var(--dsw-alias-label-secondary)}
.tc-tab-switch button.active{background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);box-shadow:0 1px 2px rgba(0,0,0,.1)}
.tc-tab-switch button:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.tc-panel-close{border:none;background:0 0;color:var(--dsw-alias-label-secondary);cursor:pointer;font:inherit;font-size:16px;line-height:1;padding:2px 4px;border-radius:4px}
.tc-panel-close:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.tc-panel-total{font-size:22px;font-weight:600;line-height:28px;letter-spacing:-.01em;font-variant-numeric:tabular-nums;margin:2px 0 2px}
.tc-panel-model{color:var(--dsw-alias-label-secondary);font-size:11px;line-height:16px;overflow-wrap:anywhere}
.tc-panel-rate{white-space:nowrap}
.tc-panel:focus{outline:none}
.tc-panel-warning{color:var(--dsw-alias-state-warn-primary);font-size:11px;line-height:15px;margin:2px 0 0;overflow-wrap:anywhere}
.tc-panel-rows{margin:8px 0 2px}
.tc-panel-row{display:flex;align-items:baseline;gap:8px;padding:1px 0}
.tc-panel-row-head{padding-bottom:3px}
.tc-panel-row-label{flex:1;min-width:0;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tc-panel-row-head .tc-panel-row-label{color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary));font-size:10px;line-height:14px}
.tc-panel-row-tokens{color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;white-space:nowrap;font-size:11px}
.tc-panel-row-cost{min-width:62px;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;font-size:11px}
.tc-panel-footer{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-top:8px;padding-top:8px;border-top:1px solid var(--dsw-alias-border-l1)}
.tc-refresh,.tc-copy{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border-radius:6px;padding:4px 8px;font:inherit;line-height:16px;cursor:pointer}
.tc-refresh:hover:not(:disabled),.tc-copy:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2)}
.tc-refresh:disabled{opacity:.6;cursor:default}
.tc-refresh svg{width:12px;height:12px}
.tc-panel-note{color:var(--dsw-alias-label-secondary);font-size:11px;line-height:15px;margin-top:8px}
.tc-panel-detail{margin-top:6px;color:var(--dsw-alias-label-secondary);font-size:11px;line-height:15px}
.tc-panel-detail>summary{cursor:pointer}
.tc-panel-hint{color:var(--dsw-alias-label-secondary);font-size:11px;line-height:15px;margin:0 0 4px}
.tc-panel-error{color:var(--dsw-alias-state-error-primary);font-size:11px;line-height:15px;margin-top:8px}
`;

    /**
     * Resolve the display translator delivered by the slot's `locale` option.
     * @param t - translator, if the slot supplied one.
     * @returns a translation function that falls back to English copy.
     */
    function translator(t) {
      if (typeof t === 'function') return t;
      return (key, params) => {
        const value = FALLBACK[key] ?? key;
        return params === undefined
          ? value
          : value.replace(/\{(\w+)\}/g, (whole, name) => (params[name] === undefined ? whole : String(params[name])));
      };
    }

    /**
     * Whether one recorded attempt billed at the peak rate.
     * @param time - event time in epoch milliseconds.
     * @returns true inside a published peak window on a weekday.
     */
    function isPeak(time) {
      const date = new Date(time);
      const day = date.getUTCDay();
      if (day === 0 || day === 6) return false;
      const hour = date.getUTCHours();
      return PEAK_WINDOWS.some(([start, end]) => hour >= start && hour < end);
    }

    /**
     * Reduce a recorded model id to the catalog key it may extend.
     *
     * Provider routes are commonly written as `provider/model` or
     * `provider:model`; catalog entries gain date or build suffixes, and
     * gateways append variants such as `:free`. The returned id keeps any
     * suffix that is part of the model name and drops the routing parts.
     * @param model - model id from the session's recorded model selection.
     * @returns the lowercase id without a provider prefix or route variant.
     */
    function normalizeModelId(model) {
      const raw = typeof model === 'string' ? model.trim().toLowerCase() : '';
      if (raw === '') return '';
      const slash = raw.lastIndexOf('/');
      const id = slash >= 0 ? raw.slice(slash + 1) : raw;
      const colon = id.lastIndexOf(':');
      if (colon < 0) return id;
      const withoutVariant = id.slice(0, colon);
      const variant = id.slice(colon + 1);
      if (matchRateId(withoutVariant) !== undefined) return withoutVariant;
      if (matchRateId(variant) !== undefined) return variant;
      return id;
    }

    /**
     * Find the rate row for one normalized id, preferring an exact key and
     * then the longest key the id extends across a version separator. Aliases
     * are resolved before the comparison so snapshot names share the official
     * DeepSeek Flash row.
     * @param id - normalized model id.
     * @returns the matching rate key, or undefined.
     */
    function matchRateId(id) {
      const canonical = Object.prototype.hasOwnProperty.call(MODEL_ALIASES, id) ? MODEL_ALIASES[id] : id;
      if (Object.prototype.hasOwnProperty.call(RATES, canonical)) return canonical;
      let best;
      for (const key of Object.keys(RATES)) {
        if (canonical.length <= key.length || !canonical.startsWith(key)) continue;
        const separator = canonical.charAt(key.length);
        if (separator !== '-' && separator !== '@' && separator !== '.') continue;
        if (best === undefined || key.length > best.length) best = key;
      }
      return best;
    }

    /**
     * Choose the rate row that approximates a model the table does not name.
     * The family name narrows the fallback before the provider default, so an
     * unlisted Opus does not inherit Sonnet rates. The defaults follow the
     * current catalog generation (Fable 5.2, Gemini 4, GPT-6.2).
     * @param model - normalized model id.
     * @param provider - recorded provider route.
     * @returns a key that exists in {@link RATES}.
     */
    function fallbackFor(model, provider) {
      const haystack = `${provider} ${model}`.toLowerCase();
      if (haystack.includes('anthropic') || haystack.includes('claude')) {
        if (haystack.includes('fable') || haystack.includes('mythos')) return 'claude-fable-5-2';
        if (haystack.includes('opus')) return 'claude-opus-5-5';
        if (haystack.includes('haiku')) return 'claude-haiku-5-5';
        return 'claude-sonnet-5-5';
      }
      if (haystack.includes('google') || haystack.includes('gemini') || haystack.includes('vertex')) {
        if (haystack.includes('lite')) return 'gemini-3.5-flash-lite';
        if (haystack.includes('flash')) return 'gemini-3.5-flash';
        if (haystack.includes('hydrogen')) return 'gemini-4-hydrogen';
        if (haystack.includes('neon')) return 'gemini-4-neon';
        if (haystack.includes('argon')) return 'gemini-4-argon';
        return 'gemini-4-carbon';
      }
      if (haystack.includes('openai') || haystack.includes('gpt') || /(^|\s)o[1-4]/.test(haystack)) {
        if (haystack.includes('cyber')) return 'gpt-6-cyber';
        if (haystack.includes('astra')) return 'gpt-6.2-astra';
        if (haystack.includes('luna')) return 'gpt-5.6-luna';
        if (haystack.includes('terra')) return 'gpt-6.1-terra';
        if (haystack.includes('nano')) return 'gpt-5.4-nano';
        if (haystack.includes('mini')) return 'gpt-5.4-mini';
        if (haystack.includes('pro')) return 'gpt-5.5-pro';
        if (haystack.includes('sol')) return 'gpt-6.2-sol';
        return 'gpt-6.2-sol';
      }
      return DEFAULT_FALLBACK_MODEL;
    }

    /**
     * Resolve published rates for one recorded model and provider.
     * @param model - model id from the session's recorded model selection.
     * @param provider - provider route from the same selection.
     * @returns the rate row, whether the fallback priced it, and the matched key.
     */
    function ratesFor(model, provider) {
      const id = normalizeModelId(model);
      const matched = matchRateId(id);
      if (matched !== undefined) return { rates: RATES[matched], matchedId: matched, fallback: false };
      const fallbackId = fallbackFor(id, provider);
      return { rates: RATES[fallbackId], matchedId: fallbackId, fallback: true };
    }

    /**
     * Read a non-negative token bucket.
     * @param value - projected bucket value.
     * @returns the count, or zero when the projection omits it.
     */
    function count(value) {
      return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0;
    }

    /**
     * Normalize both token shapes the Client exposes: the `uncachedInputTokens`
     * bucket of the session projection and the `inputTokens` bucket of a
     * request's TokenUsage.
     * @param usage - a token-usage-shaped object, when present.
     * @returns four disjoint buckets, or null when the value carries no tokens.
     */
    function bucketsFrom(usage) {
      if (usage === null || usage === undefined || typeof usage !== 'object') return null;
      const input = count(usage.uncachedInputTokens ?? usage.inputTokens);
      const cacheRead = count(usage.cacheReadTokens);
      const cacheWrite = count(usage.cacheWriteTokens);
      const output = count(usage.outputTokens);
      return input + cacheRead + cacheWrite + output > 0
        ? { input, cacheRead, cacheWrite, output }
        : null;
    }

    /** @returns a zeroed four-bucket object. */
    function zeroBuckets() {
      return { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 };
    }

    /** @param buckets - four disjoint token buckets. @returns their sum. */
    function sumBuckets(buckets) {
      return buckets.input + buckets.cacheRead + buckets.cacheWrite + buckets.output;
    }

    /** @returns whether two bucket objects hold exactly the same token counts. */
    function sameBuckets(left, right) {
      return BUCKET_KEYS.every((key) => left[key] === right[key]);
    }

    /**
     * Apply the catalog's long-context tier whose threshold is crossed by the
     * request's prompt-side token count (uncached input + cache read + cache
     * write). The catalog's comparison is strictly `>` and the highest matched
     * threshold wins.
     * @param rate - base row from RATES.
     * @param promptTokens - this request's prompt-side tokens.
     * @returns the effective four rates and whether a tier applied.
     */
    function rateAtPrompt(rate, promptTokens) {
      let active = rate;
      let threshold = -1;
      if (Array.isArray(rate.tiers)) {
        for (const tier of rate.tiers) {
          if (typeof tier.inputTokensAbove !== 'number') continue;
          if (promptTokens > tier.inputTokensAbove && tier.inputTokensAbove > threshold) {
            threshold = tier.inputTokensAbove;
            active = { ...rate, ...tier };
          }
        }
      }
      return { rate: active, tiered: threshold >= 0 };
    }

    /**
     * Price four token buckets with one model's rates.
     *
     * `useTiers` must be false for a whole-session aggregate: the projection
     * carries no per-request input size, and pretending its total were one
     * prompt would charge every token at the top tier. Per-request callers
     * pass true so the threshold is tested on the right request.
     * @param buckets - four disjoint token buckets.
     * @param model - recorded model id.
     * @param provider - recorded provider route.
     * @param time - epoch milliseconds used for the DeepSeek peak decision.
     * @param useTiers - whether this call prices one request's prompt size.
     * @returns cost and the rate facts the panel discloses.
     */
    function priceBuckets(buckets, model, provider, time, useTiers) {
      const { rates, matchedId, fallback } = ratesFor(model, provider);
      const promptTokens = buckets.input + buckets.cacheRead + buckets.cacheWrite;
      const chosen = useTiers ? rateAtPrompt(rates, promptTokens) : { rate: rates, tiered: false };
      const active = chosen.rate;
      const peakPriced = rates.peak === true;
      const peak = peakPriced ? isPeak(time) : false;
      const factor = peakPriced && !peak ? OFF_PEAK_FACTOR : 1;
      const usdByBucket = {
        input: buckets.input * active.input / 1e6 * factor,
        cacheRead: buckets.cacheRead * active.cacheRead / 1e6 * factor,
        cacheWrite: buckets.cacheWrite * active.cacheWrite / 1e6 * factor,
        output: buckets.output * active.output / 1e6 * factor,
      };
      return {
        usd: usdByBucket.input + usdByBucket.cacheRead + usdByBucket.cacheWrite + usdByBucket.output,
        usdByBucket,
        matchedId,
        fallback,
        peakPriced,
        peak,
        tiered: chosen.tiered,
      };
    }

    /**
     * Format the four bucket rows for display.
     * @param buckets - tokens per bucket.
     * @param usdByBucket - cost per bucket.
     * @returns ordered display rows.
     */
    function bucketRows(buckets, usdByBucket) {
      return BUCKET_KEYS.map((key) => ({ key, tokens: buckets[key], usd: usdByBucket[key] }));
    }

    /**
     * Fold the loaded Trajectory requests into one per-request ledger.
     *
     * A `RequestView` carries the durable usage of the whole request, its
     * provider/model metadata (or request config for an in-flight request) and
     * its start/completion time. Pricing each request separately is what makes
     * per-model rates, request-sized tiers, and the peak window exact for the
     * loaded window. Compaction requests are priced too, but their usage is
     * kept out of `projectionBuckets`: the tokenUsage projection only folds
     * assistant messages/attempts and has no compaction-summary bucket.
     * @param requests - `useTrajectory().requests`.
     * @param now - fallback clock for a request with no usable timestamp.
     * @returns aggregated ledger, or null when no request carries usage.
     */
    function buildLedger(requests, now = Date.now()) {
      const rows = [];
      for (const request of Array.isArray(requests) ? requests : []) {
        if (request === null || typeof request !== 'object') continue;
        const buckets = bucketsFrom(request.usage);
        if (buckets === null) continue;
        const meta = request.providerMetadata ?? request.requestConfig ?? {};
        const provider = typeof meta.provider === 'string' ? meta.provider : '';
        const model = typeof meta.model === 'string' ? meta.model : '';
        const time = finiteTime(request.completedAt) ?? finiteTime(request.startedAt) ?? now;
        const priced = priceBuckets(buckets, model, provider, time, true);
        rows.push({
          purpose: typeof request.purpose === 'string' ? request.purpose : 'assistant',
          provider,
          model,
          time,
          buckets,
          usd: priced.usd,
          usdByBucket: priced.usdByBucket,
          matchedId: priced.matchedId,
          fallback: priced.fallback,
          peak: priced.peak,
          peakPriced: priced.peakPriced,
          tiered: priced.tiered,
        });
      }
      if (rows.length === 0) return null;

      const totals = zeroBuckets();
      // The tokenUsage projection folds assistant/message and assistant/attempt
      // events; a compaction summary request is priced from its own event and
      // is not in that projection. Keep the comparable subset separately.
      const projectionBuckets = zeroBuckets();
      const totalUsdByBucket = zeroBuckets();
      const byModel = new Map();
      const unknown = new Map();
      const modelIds = new Set();
      let usd = 0;
      let peakPriced = false;
      let anyPeak = false;
      let anyOffPeak = false;
      let tieredRequests = 0;

      for (const row of rows) {
        usd += row.usd;
        for (const key of BUCKET_KEYS) {
          totals[key] += row.buckets[key];
          totalUsdByBucket[key] += row.usdByBucket[key];
          if (row.purpose !== 'compaction') projectionBuckets[key] += row.buckets[key];
        }
        modelIds.add(row.matchedId);
        if (row.fallback && row.model.trim() !== '') unknown.set(row.model, row.matchedId);
        if (row.peakPriced) {
          peakPriced = true;
          if (row.peak) anyPeak = true;
          else anyOffPeak = true;
        }
        if (row.tiered) tieredRequests += 1;

        // Group by the priced rate row so a gateway alias and the official
        // model name do not appear as two separate models.
        const key = `${row.provider}\u0000${row.matchedId}`;
        const model = byModel.get(key);
        if (model === undefined) {
          byModel.set(key, {
            key,
            provider: row.provider,
            model: row.matchedId,
            buckets: { ...row.buckets },
            usd: row.usd,
            requestCount: 1,
          });
        } else {
          model.usd += row.usd;
          model.requestCount += 1;
          for (const bucketKey of BUCKET_KEYS) model.buckets[bucketKey] += row.buckets[bucketKey];
        }
      }

      const byModelList = [...byModel.values()].sort((left, right) =>
        right.usd - left.usd || sumBuckets(right.buckets) - sumBuckets(left.buckets));
      const unknownModels = [...unknown.entries()].map(([model, fallbackId]) => ({ model, fallbackId }));
      const peak = peakPriced ? (anyPeak && anyOffPeak ? null : anyPeak) : null;

      return {
        rows,
        count: rows.length,
        usd,
        buckets: totals,
        projectionBuckets,
        usdByBucket: totalUsdByBucket,
        byModel: byModelList,
        modelIds: [...modelIds],
        unknownModels,
        fallback: unknownModels.length > 0,
        peakPriced,
        peak,
        tieredRequests,
      };
    }

    /**
     * Resolve the model and provider that served the session's recorded usage.
     *
     * `lastUsed` is the route of the latest recorded request, so it prices the
     * tokens actually billed. `next` may name a model the user just selected
     * but has not called yet; it is used only before any request is recorded.
     * @param selection - `modelSelection` projection value, when loaded.
     * @returns the recorded route, or undefined when absent.
     */
    function resolveRoute(selection) {
      if (selection === undefined || selection === null) return undefined;
      const chosen = selection.lastUsed ?? selection.next;
      if (chosen === undefined || chosen === null) return undefined;
      const provider = typeof chosen.provider === 'string' ? chosen.provider : '';
      const model = typeof chosen.model === 'string' ? chosen.model : '';
      return provider === '' && model === '' ? undefined : { provider, model };
    }

    /**
     * Build the one estimate object both tabs and the pill read.
     *
     * When the loaded request ledger's bucket sums equal the whole-session
     * `tokenUsage` projection (compare `projectionBuckets`, which excludes
     * compaction-only usage), the ledger is used: per-request model, tier and
     * time decisions are all exact for what was loaded. When it does not match
     * (paged history), the old aggregate fallback prices every bucket at the
     * last recorded route and ignores tiers, and says so.
     * @param usage - the session's `tokenUsage` projection value.
     * @param selection - the session's `modelSelection` projection value.
     * @param referenceTime - epoch milliseconds used for the aggregate peak decision.
     * @param ledger - result of {@link buildLedger}, when the trajectory is loaded.
     * @returns the priced estimate, or null when the session recorded no usage.
     */
    function buildEstimate(usage, selection, referenceTime, ledger) {
      const projected = bucketsFrom(usage);
      if (projected === null) return null;
      const totalTokens = sumBuckets(projected);

      if (ledger !== null && sameBuckets(ledger.projectionBuckets, projected)) {
        return {
          itemized: true,
          usd: ledger.usd,
          buckets: bucketRows(ledger.buckets, ledger.usdByBucket),
          modelIds: ledger.modelIds,
          unknownModels: ledger.unknownModels,
          peakPriced: ledger.peakPriced,
          peak: ledger.peak,
          tieredRequests: ledger.tieredRequests,
          requestCount: ledger.count,
          totalTokens,
          coveredTokens: totalTokens,
          coveragePercent: 100,
          noRecordedModel: false,
        };
      }

      const route = resolveRoute(selection);
      const model = route === undefined ? undefined : route.model;
      const provider = route === undefined ? undefined : route.provider;
      const coarse = priceBuckets(projected, model, provider, referenceTime, false);
      const namedModel = typeof model === 'string' && model.trim() !== '';
      const unknownModels = coarse.fallback && namedModel
        ? [{ model, fallbackId: coarse.matchedId }]
        : [];
      const coveredTokens = ledger === null ? 0 : Math.min(sumBuckets(ledger.projectionBuckets), totalTokens);
      const coveragePercent = totalTokens > 0
        ? Math.min(100, Math.round(coveredTokens / totalTokens * 1000) / 10)
        : 0;
      return {
        itemized: false,
        usd: coarse.usd,
        buckets: bucketRows(projected, coarse.usdByBucket),
        modelIds: [coarse.matchedId],
        unknownModels,
        peakPriced: coarse.peakPriced,
        peak: coarse.peakPriced ? coarse.peak : null,
        tieredRequests: 0,
        requestCount: ledger === null ? 0 : ledger.count,
        totalTokens,
        coveredTokens,
        coveragePercent,
        noRecordedModel: coarse.fallback && !namedModel,
      };
    }

    /**
     * Human name for one matched rate row. DeepSeek rows carry their published
     * model version; other rows use their catalog key.
     * @param id - rate key.
     * @returns display name.
     */
    function rateName(id) {
      const label = RATES[id] === undefined ? undefined : RATES[id].label;
      return typeof label === 'string' ? `${label} (${id})` : id;
    }

    /**
     * One-line model disclosure for the panel and its copied summary.
     * @param estimate - result of buildEstimate.
     * @param t - translator.
     * @returns model sentence, or an empty string when there is none.
     */
    function modelSummary(estimate, t) {
      if (estimate.modelIds.length === 0) return '';
      if (estimate.modelIds.length === 1) return t('cost.model', { model: rateName(estimate.modelIds[0]) });
      return t('cost.modelsMixed', { count: estimate.modelIds.length });
    }

    /**
     * Peak/off-peak qualifier for both the panel line and the copied summary.
     * @param estimate - result of buildEstimate.
     * @param t - translator.
     * @returns the qualifier, or an empty string for flat-rate models.
     */
    function peakLabel(estimate, t) {
      if (!estimate.peakPriced) return '';
      return estimate.peak === true
        ? t('cost.peak')
        : estimate.peak === false ? t('cost.offPeak') : t('cost.peakMixed');
    }

    /**
     * Warning sentences for fallback-priced and unrecorded models.
     * @param estimate - result of buildEstimate.
     * @param t - translator.
     * @returns strings ready to render.
     */
    function warningTexts(estimate, t) {
      const texts = estimate.unknownModels.map((entry) =>
        t('cost.unknownModel', { model: entry.model, fallback: entry.fallbackId }));
      if (estimate.noRecordedModel) {
        texts.push(t('cost.fallbackModel', {
          fallback: estimate.modelIds[0] ?? DEFAULT_FALLBACK_MODEL,
        }));
      }
      return texts;
    }

    /**
     * Format USD keeping meaningful digits on small amounts instead of
     * rounding an estimate to $0.00.
     * @param usd - cost in USD.
     * @returns the display amount without a leading approximation sign.
     */
    function money(usd) {
      if (!(usd > 0)) return '$0.00';
      if (usd >= 1) return `$${usd.toFixed(2)}`;
      if (usd >= 0.01) return `$${usd.toFixed(3)}`;
      if (usd >= 0.00005) return `$${usd.toFixed(4)}`;
      return '<$0.0001';
    }

    /**
     * Format an exact token count for the breakdown.
     * @param value - token count.
     * @returns grouped decimal digits.
     */
    function tokenCount(value) {
      return typeof value === 'number' && Number.isFinite(value) ? value.toLocaleString() : '0';
    }

    /**
     * Plain-text summary for the copy button.
     * @param estimate - result of buildEstimate.
     * @param t - translator.
     * @returns a newline-separated summary.
     */
    function summaryText(estimate, t) {
      const lines = [
        `${t('cost.title')}: ${t('cost.amount', { amount: money(estimate.usd) })}`,
        [modelSummary(estimate, t), peakLabel(estimate, t)].filter((part) => part !== '').join(' · '),
        ...estimate.buckets.map((bucket) =>
          `${t(`cost.bucket.${bucket.key}`)}: ${tokenCount(bucket.tokens)} — ${money(bucket.usd)}`),
        estimate.itemized
          ? t('cost.itemized', { count: estimate.requestCount })
          : t('cost.coarse'),
      ];
      if (estimate.tieredRequests > 0) lines.push(t('cost.tiered', { count: estimate.tieredRequests }));
      lines.push(t('cost.approxNote'), t('cost.pricingChecked', { date: PRICING_CHECKED }));
      return lines.filter((line) => line !== '').join('\n');
    }

    /**
     * Epoch milliseconds, when the value is a usable timestamp.
     * @param value - raw timestamp field.
     * @returns the value, or undefined.
     */
    function finiteTime(value) {
      return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : undefined;
    }

    /** Small coin glyph; artwork only, painted with the current text color. */
    function CoinIcon() {
      return h('svg', { viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' }, [
        h('circle', { key: 'ring', cx: '8', cy: '8', r: '6.25', stroke: 'currentColor', strokeWidth: '1.4' }),
        h('path', {
          key: 'mark',
          d: 'M8 4.6v6.8M6.6 6.2h2.2a1.5 1.5 0 0 1 0 3H6.6m0 0h2.6',
          stroke: 'currentColor',
          strokeWidth: '1.2',
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      ]);
    }

    /** Small circular-arrow glyph for the refresh action. */
    function RefreshIcon() {
      return h('svg', { viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' }, [
        h('path', {
          key: 'arrow',
          d: 'M13.2 8a5.2 5.2 0 1 1-1.5-3.7M13.2 2.6v3.1H10',
          stroke: 'currentColor',
          strokeWidth: '1.4',
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      ]);
    }

    /**
     * Anchored cost breakdown with an explicit refresh action.
     * @param props - translator, priced estimate, ledger, anchor ref, and callbacks.
     * @returns the portaled panel.
     */
    function CostPanel(props) {
      const { t, estimate, ledger, anchor, onClose, onRefresh, refreshing, refreshed, error } = props;
      const [tab, setTab] = React.useState('total');
      const [copyState, setCopyState] = React.useState('idle');
      const panelRef = React.useRef(null);
      const copyTimerRef = React.useRef(null);
      const [position, setPosition] = React.useState(null);

      React.useLayoutEffect(() => {
        const button = anchor.current;
        if (button === null) return undefined;
        const place = () => {
          const rect = button.getBoundingClientRect();
          const margin = 8;
          const width = Math.min(340, window.innerWidth - margin * 2);
          const left = Math.min(Math.max(margin, rect.left), Math.max(margin, window.innerWidth - width - margin));
          const above = rect.top >= Math.min(window.innerHeight * 0.5, 460);
          const room = above ? rect.top - margin * 2 : window.innerHeight - rect.bottom - margin * 2;
          setPosition(above
            ? { left, top: rect.top - margin, transform: 'translateY(-100%)', maxHeight: Math.min(520, Math.max(180, room)) }
            : { left, top: rect.bottom + margin, maxHeight: Math.min(520, Math.max(180, room)) });
        };
        place();
        window.addEventListener('resize', place);
        window.addEventListener('scroll', place, true);
        return () => {
          window.removeEventListener('resize', place);
          window.removeEventListener('scroll', place, true);
        };
      }, [anchor]);

      React.useEffect(() => {
        const onKeyDown = (event) => {
          if (event.key === 'Escape') onClose();
        };
        const onPointerDown = (event) => {
          if (panelRef.current !== null && panelRef.current.contains(event.target)) return;
          if (anchor.current !== null && anchor.current.contains(event.target)) return;
          onClose();
        };
        document.addEventListener('keydown', onKeyDown);
        document.addEventListener('pointerdown', onPointerDown, true);
        return () => {
          document.removeEventListener('keydown', onKeyDown);
          document.removeEventListener('pointerdown', onPointerDown, true);
        };
      }, [anchor, onClose]);

      React.useEffect(() => () => {
        if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      }, []);

      React.useEffect(() => {
        if (panelRef.current !== null) panelRef.current.focus({ preventScroll: true });
        return () => {
          if (anchor.current !== null && typeof anchor.current.focus === 'function') {
            anchor.current.focus({ preventScroll: true });
          }
        };
      }, [anchor]);

      if (position === null) return null;

      const warnings = warningTexts(estimate, t);
      const modelLine = modelSummary(estimate, t);
      const rateText = peakLabel(estimate, t);
      const modelRows = ledger === null ? [] : ledger.byModel;
      const coverageText = estimate.itemized
        ? t('cost.modelsCoverageExact', { count: estimate.requestCount })
        : t('cost.modelsCoverage', { count: estimate.requestCount, percent: estimate.coveragePercent });

      const copy = () => {
        const text = summaryText(estimate, t);
        const settle = (state) => {
          setCopyState(state);
          if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
          copyTimerRef.current = window.setTimeout(() => setCopyState('idle'), 1600);
        };
        try {
          const clipboard = navigator.clipboard;
          if (clipboard !== undefined && typeof clipboard.writeText === 'function') {
            clipboard.writeText(text).then(() => settle('copied'), () => settle('failed'));
          } else {
            settle('failed');
          }
        } catch {
          settle('failed');
        }
      };

      const totalTab = [
        h('div', { className: 'tc-panel-total', key: 'total' }, t('cost.amount', { amount: money(estimate.usd) })),
        modelLine === '' && rateText === '' ? null : h('div', { className: 'tc-panel-model', key: 'model' }, [
          modelLine,
          rateText === '' ? null : h('span', { className: 'tc-panel-rate', key: 'rate' },
            `${modelLine === '' ? '' : ' · '}${rateText}`),
        ]),
        ...warnings.map((warning, index) =>
          h('div', { className: 'tc-panel-warning', key: `warning-${index}` }, warning)),
        h('div', { className: 'tc-panel-hint', key: 'coverage' },
          estimate.itemized ? t('cost.itemized', { count: estimate.requestCount }) : t('cost.coarse')),
        estimate.tieredRequests > 0
          ? h('div', { className: 'tc-panel-hint', key: 'tier' }, t('cost.tiered', { count: estimate.tieredRequests }))
          : null,
        h('div', { className: 'tc-panel-rows', key: 'rows' }, [
          h('div', { className: 'tc-panel-row tc-panel-row-head', key: 'head-row' }, [
            h('span', { className: 'tc-panel-row-label', key: 'label' }, ''),
            h('span', { className: 'tc-panel-row-tokens', key: 'tokens' }, t('cost.tokens')),
            h('span', { className: 'tc-panel-row-cost', key: 'cost' }, t('cost.cost')),
          ]),
          ...estimate.buckets.map((bucket) => h('div', { className: 'tc-panel-row', key: bucket.key }, [
            h('span', { className: 'tc-panel-row-label', key: 'label' }, t(`cost.bucket.${bucket.key}`)),
            h('span', { className: 'tc-panel-row-tokens', key: 'tokens' }, tokenCount(bucket.tokens)),
            h('span', { className: 'tc-panel-row-cost', key: 'cost' }, money(bucket.usd)),
          ])),
        ]),
      ];

      const modelsTab = [
        h('div', { className: 'tc-panel-hint', key: 'coverage' }, coverageText),
        h('div', { className: 'tc-panel-rows', key: 'rows' },
          modelRows.length === 0
            ? [h('div', { className: 'tc-panel-note', key: 'empty' }, t('cost.modelsEmpty'))]
            : [
              h('div', { className: 'tc-panel-row tc-panel-row-head', key: 'head-row' }, [
                h('span', { className: 'tc-panel-row-label', key: 'label' }, t('cost.modelColumn')),
                h('span', { className: 'tc-panel-row-tokens', key: 'tokens' }, t('cost.tokens')),
                h('span', { className: 'tc-panel-row-cost', key: 'cost' }, t('cost.cost')),
              ]),
              ...modelRows.map((row) => {
                const label = row.provider !== '' && row.model !== ''
                  ? `${row.provider}/${row.model}`
                  : row.model || row.provider || t('cost.unknownRoute');
                return h('div', { className: 'tc-panel-row', key: row.key }, [
                  h('span', { className: 'tc-panel-row-label', key: 'label', title: label }, label),
                  h('span', { className: 'tc-panel-row-tokens', key: 'tokens' }, tokenCount(sumBuckets(row.buckets))),
                  h('span', { className: 'tc-panel-row-cost', key: 'cost' }, money(row.usd)),
                ]);
              }),
            ]),
      ];

      const copyLabel = copyState === 'copied'
        ? t('cost.copied')
        : copyState === 'failed' ? t('cost.copyFailed') : t('cost.copy');

      return createPortal(h('div', {
        ref: panelRef,
        className: 'tc-panel',
        style: position,
        role: 'dialog',
        tabIndex: -1,
        'aria-label': t('cost.panelTitle'),
      }, [
        h('div', { className: 'tc-panel-head', key: 'head' }, [
          h('span', { className: 'tc-panel-title', key: 'title' }, t('cost.panelTitle')),
          h('div', {
            className: 'tc-tab-switch',
            key: 'switch',
            role: 'group',
            'aria-label': t('cost.tabLabel'),
          }, [
            h('button', {
              type: 'button',
              'aria-pressed': tab === 'total',
              onClick: () => setTab('total'),
              className: tab === 'total' ? 'active' : '',
            }, t('cost.tabTotal')),
            h('button', {
              type: 'button',
              'aria-pressed': tab === 'models',
              onClick: () => setTab('models'),
              className: tab === 'models' ? 'active' : '',
            }, t('cost.tabModels')),
          ]),
          h('button', {
            type: 'button',
            className: 'tc-panel-close',
            key: 'close',
            onClick: onClose,
            title: t('cost.close'),
            'aria-label': t('cost.close'),
          }, '×'),
        ]),
        tab === 'total' ? totalTab : modelsTab,
        h('div', { className: 'tc-panel-footer', key: 'footer' }, [
          h('button', {
            type: 'button',
            className: 'tc-copy',
            key: 'copy',
            onClick: copy,
          }, h('span', { key: 'label', 'aria-live': 'polite' }, copyLabel)),
          h('button', {
            type: 'button',
            className: 'tc-refresh',
            key: 'refresh',
            onClick: onRefresh,
            disabled: refreshing,
          }, [
            h(RefreshIcon, { key: 'icon' }),
            h('span', { key: 'label' }, refreshing
              ? t('cost.refreshing')
              : refreshed ? t('cost.refreshed') : t('cost.refresh')),
          ]),
        ]),
        error === null ? null : h('div', { className: 'tc-panel-error', key: 'error' }, error),
        h('div', { className: 'tc-panel-note', key: 'checked' },
          t('cost.pricingChecked', { date: PRICING_CHECKED })),
        h('div', { className: 'tc-panel-note', key: 'note' }, t('cost.note')),
        h('details', { className: 'tc-panel-detail', key: 'details' }, [
          h('summary', { key: 'summary' }, t('cost.how')),
          h('div', { className: 'tc-panel-note', key: 'body' }, t('cost.details')),
        ]),
      ]), document.body);
    }

    /**
     * Compact reading of the current session's estimated API cost. It renders
     * in the shipped composer statistics row between the activity and usage
     * controls; the shipped controls keep their own cells and dialogs.
     * @param props - session standard props (`useProjection`, `useSessions`,
     * `useTrajectory`, `sessionId`), the locale translator, and the projection
     * refresh callback.
     * @returns the statistics reading, or null while the session has no usage.
     */
    function SessionCostPill(props) {
      const t = translator(props.t);
      const [open, setOpen] = React.useState(false);
      const [refreshing, setRefreshing] = React.useState(false);
      const [refreshed, setRefreshed] = React.useState(false);
      const [refreshError, setRefreshError] = React.useState(null);
      const buttonRef = React.useRef(null);
      const refreshTimerRef = React.useRef(null);
      const usage = props.useProjection('tokenUsage');
      const selection = props.useProjection('modelSelection');
      const trajectory = props.useTrajectory((snapshot) => snapshot);
      const updatedAt = props.useSessions((state) => {
        const summary = state.byId[props.sessionId];
        return summary === undefined ? undefined : summary.updatedAt;
      });
      const referenceTime = typeof updatedAt === 'number' && Number.isFinite(updatedAt) && updatedAt > 0 ? updatedAt : Date.now();
      const ledger = React.useMemo(() => buildLedger(trajectory?.requests), [trajectory]);
      const estimate = React.useMemo(
        () => buildEstimate(usage, selection, referenceTime, ledger),
        [usage, selection, referenceTime, ledger],
      );
      const close = React.useCallback(() => setOpen(false), []);
      React.useEffect(() => () => {
        if (refreshTimerRef.current !== null) window.clearTimeout(refreshTimerRef.current);
      }, []);
      const refresh = React.useCallback(async () => {
        if (refreshing) return;
        setRefreshing(true);
        setRefreshError(null);
        setRefreshed(false);
        try {
          if (typeof props.refreshProjections === 'function') {
            await props.refreshProjections(props.sessionId);
          }
          setRefreshed(true);
          if (refreshTimerRef.current !== null) window.clearTimeout(refreshTimerRef.current);
          refreshTimerRef.current = window.setTimeout(() => setRefreshed(false), 1600);
        } catch {
          setRefreshError(t('cost.refreshFailed'));
        } finally {
          setRefreshing(false);
        }
      }, [props.refreshProjections, props.sessionId, refreshing, t]);
      if (estimate === null) return null;

      const amount = money(estimate.usd);
      const titleParts = [
        t('cost.title'),
        t('cost.open'),
        t('cost.approxNote'),
        ...warningTexts(estimate, t),
      ].filter((part) => part !== null);
      const title = titleParts.join(' — ');
      return h('span', {
        className: 'tc-stat',
        'data-composer-stat': 'session-cost',
      }, [
        h('style', { key: 'css' }, CSS),
        h('button', {
          type: 'button',
          className: 'tc-stat-pill',
          key: 'pill',
          ref: buttonRef,
          title,
          'aria-label': `${t('cost.title')}: ${t('cost.amount', { amount })}`,
          'aria-haspopup': 'dialog',
          'aria-expanded': open,
          onClick: () => setOpen((value) => !value),
        }, [
          h(CoinIcon, { key: 'icon' }),
          h('span', { className: 'tc-stat-amount', key: 'amount' }, t('cost.amount', { amount })),
          h('span', { className: 'tc-stat-tag', key: 'tag' }, t('cost.estimateTag')),
        ]),
        open ? h(CostPanel, {
          key: 'panel',
          t,
          estimate,
          ledger,
          anchor: buttonRef,
          onClose: close,
          onRefresh: refresh,
          refreshing,
          refreshed,
          error: refreshError,
        }) : null,
      ]);
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'turn-cost: copy');
        const refreshProjections = (sessionId) => {
          const sessions = ctx.get('sessions');
          return sessions === undefined ? Promise.resolve() : sessions.refreshProjections(sessionId);
        };
        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'session-cost',
          order: 0.5,
          locale: NS,
        }, (props) => h(SessionCostPill, { ...props, refreshProjections })));
      },
    };
  },
});

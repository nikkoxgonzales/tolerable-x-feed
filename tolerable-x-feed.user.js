// ==UserScript==
// @name         Tolerable X Feed
// @namespace    https://github.com/nikkoxgonzales
// @version      2.10.0
// @description  Makes your X/Twitter feed tolerable: hides engagement bait, promo posts, paid ads, politics and showbiz, using TypeSafe's Jev decision model (OpenRouter, TypeSafe, or self-hosted).
// @author       nikkoxgonzales
// @homepageURL  https://github.com/nikkoxgonzales/tolerable-x-feed
// @supportURL   https://github.com/nikkoxgonzales/tolerable-x-feed/issues
// @downloadURL  https://raw.githubusercontent.com/nikkoxgonzales/tolerable-x-feed/main/tolerable-x-feed.user.js
// @updateURL    https://raw.githubusercontent.com/nikkoxgonzales/tolerable-x-feed/main/tolerable-x-feed.user.js
// @license      MIT
// @match        https://x.com/*
// @match        https://twitter.com/*
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_registerMenuCommand
// @grant        GM_addStyle
// @connect      openrouter.ai
// @connect      api.typesafe.ai
// @connect      *
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  // ---------- config ----------
  const APP = 'Tolerable X Feed';
  const ISSUES_URL = 'https://github.com/nikkoxgonzales/tolerable-x-feed/issues';
  // All three speak the same System One request shape: { model, state, questions } -> { answers, usage }
  const PROVIDERS = {
    openrouter: {
      label: 'OpenRouter',
      url: 'https://openrouter.ai/api/v1/decisions',
      model: '~typesafe/jev-latest',
      keyHint: 'sk-or-…',
      keyLink: 'https://openrouter.ai/settings/keys',
    },
    typesafe: {
      label: 'TypeSafe',
      url: 'https://api.typesafe.ai/v1/systemone',
      model: 'jev-latest',
      keyHint: 'TypeSafe API key',
      keyLink: 'https://typesafe.ai',
    },
    custom: {
      label: 'Custom / self-hosted',
      url: '',
      model: 'jev-1.13',
      keyHint: 'Bearer token (optional)',
    },
  };
  const BATCH_SIZE = 32;         // max posts per request; tested up to 32 with no accuracy loss
  const FLUSH_DELAY_MS = 350;    // wait this long to fill a batch while scrolling
  const MAX_IN_FLIGHT = 2;
  const MAX_CHARS = 1000;
  const MIN_CHARS = 8;
  const CACHE_KEY = 'cache_v5';  // bump when the question set or what is read from a post changes
  const SAVE_DELAY_MS = 5000;
  const CACHE_MAX = 4000;
  const PENDING_MAX = 300;       // posts waiting to be classified; oldest dropped beyond this
  const COOLDOWN_MS = 60000;     // pause after a batch fails all retries, then try again
  const TOUCH_MS = 86400000;     // refresh a cached post's age on reuse at most once a day
  const CHECK_MS = 5000;         // how often to check that posts are still readable
  const WARN_MS = 86400000;      // say at most once a day that they are not

  // Few-shot examples, taken from twitter-bait-questions.txt
  const BAIT_EXAMPLES = [
    'Would you hire a developer who only knows vibe coding?',
    'You wake up in 1999 with a laptop, Wi-Fi, and a coding agent. What do you ship first?',
    'Name one company that has completely lost its vibe',
    'Tell me one thing you can do that CLAUDE cannot do yet',
    'If coding becomes free, what becomes expensive?',
    'Delete one from existence: Stack Overflow, GitHub, VS Code, or Docker.',
    'Be honest: are you using AI to code faster, or using AI because you forgot how to code?',
    "What's a software engineering opinion that would get you ratioed but you still believe?",
  ];

  // Each AI filter is one Jev "noul" (yes/no probability) question per post. The definition is sent
  // once per request in state.definitions and every question just points at it, and each post is one
  // compact string: 4x fewer tokens than the first version, same accuracy (see README "Efficiency").
  // Only enabled filters are asked; turning one on later asks just that question for cached posts.
  const FILTERS = {
    ad: {
      label: 'Ad',
      desc: 'Paid posts X marks as "Ad" or "Boosted". Detected from the page, no AI cost.',
      ai: false,
    },
    bait: {
      label: 'Bait',
      desc: '"Name one…", "You wake up in 1999…", "Be honest:…" reply farming.',
      ai: true,
      term: 'engagement_bait',
      definition: {
        means: 'A generic, open-ended prompt aimed at the whole audience (hypothetical, "name one", "would you rather", "be honest", hot-take poll, "what\'s the most overrated...") written mainly to farm replies, opinions, or debate, without sharing real information or asking for specific help.',
        is_not: 'News, work, an announcement, a personal update, a joke, or a specific, genuine question someone needs answered.',
        examples: BAIT_EXAMPLES,
      },
    },
    promo: {
      label: 'Promo',
      desc: 'Product launches, pricing, discount codes, webinars, "try it now" links.',
      ai: true,
      term: 'promotional_marketing',
      definition: {
        means: 'The author advertises something they or their company offer: a product, service, launch, feature release, pricing, sale, discount code, course, webinar or event signup, "try it now" link, or a request for upvotes or purchases. A verified organization account is a company or brand.',
        is_not: "News reporting, a personal update, an opinion, a joke, a technical discussion, research, or a question that is not trying to get the reader to buy, sign up for, or try the author's offering.",
      },
    },
    politics: {
      label: 'Politics',
      desc: 'US and world politics: elections, politicians, parties, government policy, geopolitics, wars.',
      ai: true,
      term: 'politics',
      definition: {
        means: 'Posts about American or international politics: politicians and political parties, elections, legislation and government policy, political commentary and culture-war arguments, geopolitics, diplomacy, sanctions, and political conflicts or wars.',
        is_not: 'Technology, software, science, business, sports, entertainment, a personal update, a joke, or a technical discussion that only mentions a country, company or regulation in passing.',
      },
    },
    showbiz: {
      label: 'Showbiz',
      desc: 'Celebrity gossip, movies, TV, music, streamers, award shows, entertainment news.',
      ai: true,
      term: 'showbiz',
      definition: {
        means: 'Posts about showbusiness and celebrity culture: celebrity gossip, relationships and drama, actors, singers, influencers and streamers, movies, TV shows, music releases, award shows, red carpets, and entertainment-industry news.',
        is_not: 'Technology, software, science, business, politics, sports results, a personal update, a joke, or a technical discussion that only mentions a film, show or artist in passing.',
      },
    },
  };
  const AI_KEYS = Object.keys(FILTERS).filter((k) => FILTERS[k].ai);

  // ---------- X page markers ----------
  // X restyles its pages often, so posts are read by structure and by the IDs X gives the parts of a
  // post for screen readers ("_r_1o_-author", "_r_1o_-text"...), not by styling classes. A post opened
  // on its own page has no such IDs, hence the fallbacks. data-testid is X's UI from before late 2026.
  const EMBED = '[data-slot="embedded-tweet-frame"]';   // a quoted post, itself an <article>
  const SEL = {
    post: `article[data-testid="tweet"], article:not(article article, ${EMBED} article):not([data-testid])`,
    author: '[id$="-author"]',
    text: '[id$="-text"]',
    attachments: '[id$="-attachments"]',
    textFallback: 'div.whitespace-pre-wrap[dir="auto"]',
    authorFallback: '[data-anchor-to-hovered-child]',
    profile: 'a[data-testid="AppTabBar_Profile_Link"], nav a[aria-label="Profile"]',
  };
  // matches inside this post, leaving out any post it quotes
  const own = (article, sel) => [...article.querySelectorAll(sel)]
    .filter((n) => n.closest('article') === article && !n.closest(EMBED));

  // ---------- X's own data ----------
  // X's page (React + Relay) keeps the data of every post it shows in memory. Read from there: whether
  // a post is paid and who is logged in, which the page itself only says in the viewer's language, and
  // how many followers an author has. X loads all of it anyway, so nothing extra is requested.
  // These are X's internals: any read can come up empty, and the labels on the page are the fallback.
  const attempt = (fn) => { try { return fn(); } catch { return undefined; } };
  function* fibersAbove(node, max) {
    const key = Object.keys(node).find((k) => k.startsWith('__reactFiber$'));
    for (let f = key && node[key]; f && max-- > 0; f = f.return) yield f;
  }
  const propsOf = (fiber) => [fiber.memoizedProps, fiber.alternate?.memoizedProps];
  const relayId = (postId) => btoa('Tweet:' + postId);

  // X's router sits above every post; its context has the data store and the logged-in account
  let router = null;
  let routerSoughtAt = 0;
  function xContext(article) {
    if (!router && Date.now() - routerSoughtAt > 1000) {
      routerSoughtAt = Date.now();
      router = attempt(() => {
        for (const fiber of fibersAbove(article, 5000)) {
          for (const props of propsOf(fiber)) {
            for (const r of [props?.router, props?.value]) {
              if (typeof r?.options?.context?.relayEnvironment?.getStore === 'function') return r;
            }
          }
        }
        return null;
      }) || null;
    }
    return router?.options?.context;
  }

  // 'promoted' | 'boosted' (someone paid for it), 'earned' | 'preroll' (nobody paid for this post), or undefined
  const promotionOf = (article) => attempt(() => {
    let id;
    for (const fiber of fibersAbove(article, 50)) {
      if (fiber.stateNode?.nodeName === 'LI') return undefined;   // the feed row: above it are other posts
      for (const props of propsOf(fiber)) {
        if (!props?.promotion?.type || !props.tweet) continue;
        id ??= getPostId(article);
        if (id && (props.tweet.rest_id === id || props.tweet.__id === relayId(id))) return props.promotion.type;
      }
    }
    return undefined;
  });

  const followersOf = (article, handle) => attempt(() => {
    const source = xContext(article)?.relayEnvironment.getStore().getSource();
    const id = source && handle && getPostId(article);
    if (!id) return undefined;
    // records point to each other: { __ref: '<record id>' }
    const at = (record, ...path) => path.reduce((r, field) => {
      const v = r?.[field];
      return v?.__ref ? source.get(v.__ref) : v;
    }, record);
    const user = at(source.get(relayId(id)), 'core', 'user_results', 'result');
    if ('@' + at(user, 'core', 'screen_name')?.toLowerCase() !== handle.toLowerCase()) return undefined;
    const n = Number(at(user, 'relationship_counts', 'followers') ?? NaN);
    return Number.isFinite(n) ? n : undefined;
  });

  const compactNumber = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

  // ---------- settings ----------
  const DEFAULT_FILTERS = { ad: { on: true }, bait: { on: true, threshold: 0.6 }, promo: { on: true, threshold: 0.6 }, politics: { on: true, threshold: 0.6 }, showbiz: { on: true, threshold: 0.6 } };
  const savedFilters = GM_getValue('filters', {});
  // per provider: { url, model, key, headers } — blank url/model fall back to the preset
  const savedProviders = GM_getValue('providers', {});
  const settings = {
    provider: GM_getValue('provider', 'openrouter'),
    providers: Object.fromEntries(Object.keys(PROVIDERS).map((p) => [p, { url: '', model: '', key: '', headers: '', ...savedProviders[p] }])),
    mode: GM_getValue('mode', 'collapse'),   // 'collapse' | 'hide'
    showScores: GM_getValue('showScores', false),
    showFollowers: GM_getValue('showFollowers', true),
    enabled: GM_getValue('enabled', true),
    filters: Object.fromEntries(Object.keys(FILTERS).map((k) => [k, { ...DEFAULT_FILTERS[k], ...savedFilters[k] }])),
  };
  // carry over the threshold and clean up storage from X Bait Post Filter 1.x
  if (GM_getValue('threshold', null) != null) {
    settings.filters.bait.threshold = GM_getValue('threshold');
    GM_setValue('filters', settings.filters);
    GM_deleteValue('threshold');
    GM_deleteValue('cache');
  }
  // carry over the single OpenRouter key from 2.0
  if (GM_getValue('apiKey', null) != null) {
    settings.providers.openrouter.key = GM_getValue('apiKey');
    GM_setValue('providers', settings.providers);
    GM_deleteValue('apiKey');
  }
  let stats = GM_getValue('stats', { posts: 0, cost: 0 });

  function endpoint(name = settings.provider, cfg = settings.providers[name]) {
    const preset = PROVIDERS[name];
    let headers = {};
    try { headers = cfg.headers ? JSON.parse(cfg.headers) : {}; } catch { /* validated in settings */ }
    return {
      name,
      label: preset.label,
      url: (cfg.url || preset.url).trim(),
      model: (cfg.model || preset.model).trim(),
      key: cfg.key.trim(),
      headers,
    };
  }

  // custom endpoints may run without auth; hosted ones need a key
  const isReady = (ep = endpoint()) => !!ep.url && (ep.name === 'custom' || !!ep.key);

  // ---------- cache ('id:<post id>' -> [{bait, promo, politics, showbiz}, last used]) ----------
  // Posts without a status link fall back to an author+text hash.
  for (const old of ['cache_v2', 'cache_v3', 'cache_v4']) GM_deleteValue(old);
  let cache = GM_getValue(CACHE_KEY, {});
  // new results since the last save; merged into storage so several open tabs don't overwrite each other
  let fresh = {};
  let statsDelta = { posts: 0, cost: 0 };
  let saveTimer = null;
  function saveCacheSoon() {
    if (saveTimer) return;
    saveTimer = setTimeout(() => {
      saveTimer = null;
      const stored = GM_getValue(CACHE_KEY, {});
      for (const [h, [sc, t]] of Object.entries(fresh)) stored[h] = [{ ...stored[h]?.[0], ...sc }, t];
      const keys = Object.keys(stored);
      if (keys.length > CACHE_MAX) {
        keys.sort((a, b) => stored[a][1] - stored[b][1]);
        for (const k of keys.slice(0, keys.length - CACHE_MAX)) delete stored[k];
      }
      GM_setValue(CACHE_KEY, stored);
      cache = stored;
      fresh = {};
      const st = GM_getValue('stats', { posts: 0, cost: 0 });
      stats = { posts: st.posts + statsDelta.posts, cost: st.cost + statsDelta.cost };
      GM_setValue('stats', stats);
      statsDelta = { posts: 0, cost: 0 };
    }, SAVE_DELAY_MS);
  }

  const enabledAiKeys = () => AI_KEYS.filter((k) => settings.filters[k].on);
  const missingScores = (sc) => enabledAiKeys().filter((k) => typeof sc?.[k] !== 'number');

  // a cache hit counts as use, so posts you keep seeing are not the first ones evicted
  function touch(key, entry) {
    const now = Date.now();
    if (now - entry[1] < TOUCH_MS) return;
    entry[1] = now;
    fresh[key] = entry;
    saveCacheSoon();
  }

  function hash(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(36) + ':' + str.length;
  }

  // ---------- styles ----------
  GM_addStyle(`
    .txf-bar {
      display: flex; align-items: center; gap: 8px;
      padding: 6px 16px; font: 13px/1.4 -apple-system, "Segoe UI", sans-serif;
      color: rgb(113,118,123); cursor: default;
    }
    /* State lives in data-* attributes: React rewrites the article's class list on every re-render.
       X's older design lays the article out as a flex row, so there each of our lines takes a full row.
       The newer one is a column: wrapping it would squash pictures. */
    article > .txf-bar, article > .txf-score { flex: none; box-sizing: border-box; min-width: 0; }
    article[data-testid="tweet"]:is([data-txf-state], [data-txf-scored]) { flex-wrap: wrap !important; }
    article[data-testid="tweet"] > :is(.txf-bar, .txf-score) { flex-basis: 100%; }
    article[data-txf-state="collapsed"] > :not(.txf-bar, .txf-score) { display: none !important; }
    [data-txf-removed] { display: none !important; }
    .txf-bar button {
      margin-left: auto; background: none; border: 1px solid rgba(113,118,123,.5);
      color: inherit; border-radius: 999px; padding: 2px 10px; cursor: pointer; font: inherit;
    }
    .txf-bar button:hover { background: rgba(113,118,123,.15); }
    .txf-bar .txf-label { flex: none; }
    .txf-bar .txf-who { display: flex; align-items: center; gap: 4px; min-width: 0; overflow: hidden; white-space: nowrap; }
    .txf-bar .txf-name { color: rgb(231,233,234); font-weight: 600; overflow: hidden; text-overflow: ellipsis; }
    .txf-light .txf-bar .txf-name { color: rgb(15,20,25); }
    .txf-bar .txf-check { width: 15px; height: 15px; flex: none; fill: rgb(29,155,240); }
    .txf-bar .txf-check.txf-org { fill: rgb(226,183,25); }
    .txf-bar .txf-handle { flex-shrink: 99999; overflow: hidden; text-overflow: ellipsis; }
    .txf-bar .txf-sep { flex: none; }
    .txf-bar .txf-followers { display: flex; align-items: center; gap: 8px; flex: none; }
    .txf-bar .txf-followers::before, .txf-bar .txf-followers::after { color: inherit; }
    /* A people icon and "12.3K", drawn by CSS after the @handle so X's own elements stay as X made them.
       Where space is short the @handle makes room first, then the name: half a number would be misleading.
       The icon is a shape, not an image, so X can't block it. */
    [data-txf-followers] {
      display: grid; grid-auto-flow: column; grid-template-columns: minmax(0, max-content); justify-content: start;
      flex-shrink: 99999; min-width: min-content; overflow: clip;
    }
    span:has(+ [data-txf-followers]) { flex-shrink: 1; }
    [data-txf-followers]::before, [data-txf-followers]::after {
      order: 1; flex: none; white-space: nowrap; color: var(--x-fg-secondary, rgb(113,118,123));   /* X's gray, as on the @handle */
    }
    [data-txf-followers]::before {
      content: ""; width: 18px; height: 14px; background: currentColor;
      clip-path: path("M6.5 1a3 3 0 1 1 0 6a3 3 0 1 1 0-6zM.5 13.5c0-3.4 2.5-5.3 6-5.3s6 1.9 6 5.3zM12.6 2a2.5 2.5 0 1 1 0 5a2.5 2.5 0 0 1-1.9-.9c.5-.6.7-1.3.7-2.1c0-.6-.2-1.1-.4-1.6c.45-.25 1-.4 1.6-.4zM14 13.5c0-2.2-.8-4-2.2-5.2c3.4-.3 5.7 1.7 5.7 5.2z");
    }
    [data-txf-followers]::after { content: attr(data-txf-followers); margin-inline-start: -4px; }
    article[data-txf-state="open"] { background-color: rgba(255,173,31,.07) !important; }
    .txf-bar.txf-open { color: rgb(255,173,31); }
    /* in-flow line above the post, or below the bar, so it never covers X's buttons */
    .txf-score {
      text-align: right; padding: 4px 16px 0;
      font: 11px monospace; color: rgb(113,118,123); pointer-events: none;
    }
    .txf-score.txf-hot { color: rgb(244,33,46); }

    .txf-overlay {
      position: fixed; inset: 0; z-index: 100000; background: rgba(91,112,131,.4);
      display: flex; align-items: center; justify-content: center; padding: 16px;
    }
    .txf-panel {
      --bg: rgb(0,0,0); --fg: rgb(231,233,234); --muted: rgb(113,118,123); --line: rgb(47,51,54); --accent: rgb(29,155,240);
      background: var(--bg); color: var(--fg); border-radius: 16px; width: 100%; max-width: 480px;
      max-height: 90vh; overflow: auto; padding: 20px 24px;
      font: 15px/1.4 -apple-system, "Segoe UI", sans-serif; box-shadow: 0 0 15px rgba(255,255,255,.2);
    }
    .txf-light .txf-panel { --bg: #fff; --fg: rgb(15,20,25); --muted: rgb(83,100,113); --line: rgb(239,243,244); box-shadow: 0 0 15px rgba(0,0,0,.2); }
    .txf-panel:focus { outline: none; }
    .txf-panel h2 { margin: 0 0 4px; font-size: 20px; }
    .txf-panel h3 { margin: 18px 0 8px; font-size: 13px; color: var(--muted); text-transform: uppercase; letter-spacing: .04em; }
    .txf-panel .txf-sub { color: var(--muted); font-size: 13px; margin: 0; }
    .txf-panel .txf-row { display: flex; gap: 12px; align-items: flex-start; padding: 10px 0; border-top: 1px solid var(--line); }
    .txf-panel .txf-row:first-of-type { border-top: none; }
    .txf-panel .txf-row > div { flex: 1; min-width: 0; }
    .txf-panel .txf-row small { display: block; color: var(--muted); font-size: 13px; }
    .txf-panel input[type=checkbox] { width: 18px; height: 18px; margin-top: 2px; accent-color: var(--accent); }
    .txf-panel input[type=range] { width: 100%; accent-color: var(--accent); }
    .txf-panel .txf-field { margin-top: 10px; }
    .txf-panel .txf-field label { display: block; font-size: 13px; color: var(--muted); margin-bottom: 4px; }
    .txf-panel > small.txf-sub { display: block; margin-top: 6px; }
    .txf-panel .txf-test { display: flex; gap: 10px; align-items: center; margin-top: 12px; font-size: 13px; color: var(--muted); }
    .txf-panel .txf-test button {
      flex: none; border-radius: 999px; padding: 6px 14px; font: 600 13px -apple-system, "Segoe UI", sans-serif;
      cursor: pointer; background: transparent; color: var(--accent); border: 1px solid var(--accent);
    }
    .txf-panel .txf-test button:disabled { opacity: .5; cursor: default; }
    .txf-panel .txf-test span { min-width: 0; overflow-wrap: anywhere; }
    .txf-panel input[type=text], .txf-panel input[type=password], .txf-panel select {
      width: 100%; box-sizing: border-box; background: transparent; color: var(--fg);
      border: 1px solid var(--line); border-radius: 6px; padding: 8px 10px; font: inherit;
    }
    .txf-panel select option { background: var(--bg); }
    .txf-panel .txf-thr { display: flex; justify-content: space-between; color: var(--muted); font-size: 13px; margin-top: 6px; }
    .txf-panel .txf-actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 18px; flex-wrap: wrap; }
    .txf-panel .txf-actions button {
      border-radius: 999px; padding: 8px 16px; font: 600 14px -apple-system, "Segoe UI", sans-serif; cursor: pointer;
      background: transparent; color: var(--fg); border: 1px solid var(--line);
    }
    .txf-panel .txf-actions .txf-primary { background: var(--fg); color: var(--bg); border-color: var(--fg); }
    .txf-panel .txf-actions .txf-left { margin-right: auto; }
    .txf-panel a { color: var(--accent); }
  `);

  // ---------- System One request ----------
  function callSystemOne(ep, body) {
    const headers = { 'Content-Type': 'application/json', ...ep.headers };
    if (ep.key) headers.Authorization = `Bearer ${ep.key}`;
    if (ep.name === 'openrouter') headers['X-Title'] = APP;
    return new Promise((resolve, reject) => {
      GM_xmlhttpRequest({
        method: 'POST',
        url: ep.url,
        timeout: 30000,
        headers,
        data: JSON.stringify({ model: ep.model, ...body }),
        onload: (res) => {
          if (res.status >= 200 && res.status < 300) {
            try {
              resolve(JSON.parse(res.responseText));
            } catch (e) {
              reject(Object.assign(new Error('Response is not JSON: ' + res.responseText.slice(0, 200)), { retry: false }));
            }
          } else {
            const retry = res.status === 429 || res.status >= 500 || res.status === 402;
            const after = /^retry-after:\s*(\d+)/im.exec(res.responseHeaders || '');
            reject(Object.assign(new Error(`${ep.label} ${res.status}: ${(res.responseText || '').slice(0, 300)}`),
              { retry, status: res.status, retryAfterMs: after ? +after[1] * 1000 : 0 }));
          }
        },
        onerror: () => reject(Object.assign(new Error(`Could not reach ${ep.url}`), { retry: true })),
        ontimeout: () => reject(Object.assign(new Error(`Timed out calling ${ep.url}`), { retry: true })),
      });
    });
  }

  // "Acme [verified organization]: text" — one string per post is ~15% fewer tokens than a JSON object
  // with named fields and scores the same. Posts must keep their own state keys: putting them in an
  // array and asking about `posts[3]` was cheaper but mixed posts up.
  const compactPost = (p) =>
    (p.author ? `${p.author}${p.account === 'unverified' ? '' : ` [${p.account}]`}: ` : '') + p.text;

  async function requestJev(posts, ep = endpoint(), keys = enabledAiKeys()) {
    const state = { definitions: Object.fromEntries(keys.map((k) => [FILTERS[k].term, FILTERS[k].definition])) };
    const questions = {};
    posts.forEach((p, i) => {
      state[`post_${i}`] = compactPost(p);
      for (const k of keys) {
        questions[`p${i}_${k}`] = { type: 'noul', instructions: `Is \`post_${i}\` \`definitions.${FILTERS[k].term}\`?` };
      }
    });
    const res = await callSystemOne(ep, { state, questions });
    if (!res || typeof res.answers !== 'object') {
      throw Object.assign(new Error('Response has no "answers" — is this a System One endpoint?'), { retry: false });
    }
    const scores = posts.map((_, i) => {
      const s = {};
      for (const k of keys) {
        const a = res.answers[`p${i}_${k}`];
        if (!a || typeof a.noul !== 'number') return null;
        s[k] = Math.round(a.noul * 1000) / 1000;
      }
      return s;
    });
    return { scores, cost: res.usage?.cost || 0, model: res.model || ep.model };
  }

  // ---------- queue ----------
  const pending = new Map();   // hash -> { post, articles:Set, sent }
  let inFlight = 0;
  let flushTimer = null;
  let authFailed = false;
  let lastErrorToast = 0;
  let cooldownUntil = 0;
  let unsent = 0;

  function enqueue(h, post, article) {
    let entry = pending.get(h);
    if (!entry) {
      pending.set(h, (entry = { post, articles: new Set(), sent: false }));
      unsent++;
      // scrolled far past while the endpoint is down: forget the oldest waiting posts
      if (pending.size > PENDING_MAX) {
        for (const [oh, oe] of pending) {
          if (oe.sent) continue;
          pending.delete(oh);
          unsent--;
          break;
        }
      }
    }
    entry.articles.add(article);
    if (unsent >= BATCH_SIZE) flush();   // a full batch is waiting, no need to wait for more
    else scheduleFlush();
  }

  function scheduleFlush(delay = FLUSH_DELAY_MS) {
    if (flushTimer) return;
    flushTimer = setTimeout(() => { flushTimer = null; flush(); }, delay);
  }

  function markUnsent(batch) {
    for (const [h, e] of batch) {
      if (pending.get(h) === e && e.sent) { e.sent = false; unsent++; }
    }
  }

  function flush() {
    if (authFailed || !isReady()) return;
    if (Date.now() < cooldownUntil) return scheduleFlush(cooldownUntil - Date.now());
    while (inFlight < MAX_IN_FLIGHT) {
      const batch = [];
      for (const [h, e] of pending) {
        if (e.sent) continue;
        e.sent = true;
        unsent--;
        batch.push([h, e]);
        if (batch.length >= BATCH_SIZE) break;
      }
      if (!batch.length) return;
      sendBatch(batch, 0);
    }
  }

  async function sendBatch(batch, attempt) {
    inFlight++;
    try {
      // only the questions some post in the batch still lacks (e.g. a filter was just turned on)
      const keys = enabledAiKeys().filter((k) => batch.some(([h]) => typeof cache[h]?.[0]?.[k] !== 'number'));
      if (!keys.length) { batch.forEach(([h]) => pending.delete(h)); inFlight--; return; }
      const { scores, cost } = await requestJev(batch.map(([, e]) => e.post), endpoint(), keys);
      statsDelta.posts += batch.length;
      statsDelta.cost += cost;
      batch.forEach(([h, e], i) => {
        pending.delete(h);
        if (!scores[i]) return;
        const merged = { ...cache[h]?.[0], ...scores[i] };
        cache[h] = fresh[h] = [merged, Date.now()];
        for (const a of e.articles) if (a.isConnected && a.dataset.txfKey === h) applyVerdict(a, merged);
      });
      saveCacheSoon();
    } catch (err) {
      console.warn(`[${APP}]`, err.message);
      if (err.status === 401 || err.status === 403) {
        if (!authFailed) toast(`${APP}: ${endpoint().label} rejected the API key. Fix it in Settings (Tampermonkey menu).`);
        authFailed = true;
        markUnsent(batch);   // re-sent once the key is fixed
      } else if (err.retry && attempt < 3) {
        inFlight--;
        setTimeout(() => sendBatch(batch, attempt + 1), err.retryAfterMs || 2000 * 2 ** attempt);
        return;
      } else {
        // endpoint is down or misconfigured: keep the posts and try again after a cooldown
        cooldownUntil = Date.now() + COOLDOWN_MS;
        markUnsent(batch);
        if (Date.now() - lastErrorToast > 60000) {
          lastErrorToast = Date.now();
          toast(`${APP}: ${err.message}`);
        }
      }
    }
    inFlight--;
    if (pending.size) scheduleFlush();
  }

  // ---------- reading posts ----------
  // walks the DOM instead of using innerText, which forces a layout on every call;
  // X draws emoji as <img alt="🚀">, so those are kept too
  function textRoot(article) {
    const old = article.querySelector('[data-testid="tweetText"]');
    if (old) {
      // old UI: a post that only quotes another has no text of its own; the first text then belongs
      // to the quoted post, which sits after the second author header
      const quotedAuthor = article.querySelectorAll('[data-testid="User-Name"]')[1];
      return quotedAuthor && quotedAuthor.compareDocumentPosition(old) & Node.DOCUMENT_POSITION_FOLLOWING ? null : old;
    }
    return own(article, SEL.text)[0]
      || own(article, SEL.textFallback).find((n) => !n.closest(SEL.attachments)) || null;
  }

  function getText(article) {
    const root = textRoot(article);
    if (!root) return '';
    let out = '';
    (function walk(node) {
      for (const c of node.childNodes) {
        if (c.nodeType === 3) out += c.nodeValue;
        else if (c.nodeName === 'IMG') out += c.alt || '';
        else if (c.nodeName === 'BR') out += '\n';
        else if (c.nodeType === 1) walk(c);
      }
    })(root);
    return out.trim().slice(0, MAX_CHARS);
  }

  // the post's own ID, from its timestamp link
  const STATUS_RE = /\/status\/(\d+)/;
  function getPostId(article) {
    for (const a of own(article, 'a[href*="/status/"]')) {
      const m = STATUS_RE.exec(a.getAttribute('href'));
      if (m) return m[1];
    }
    return STATUS_RE.exec(article.closest('[data-href]')?.dataset.href || '')?.[1] || null;
  }

  let ownHandle = null;
  function getOwnHandle(article) {
    if (!ownHandle) {
      const name = attempt(() => xContext(article)?.viewerScreenName)
        || document.querySelector(SEL.profile)?.getAttribute('href')?.replace(/^\//, '');
      if (name) ownHandle = '@' + name.toLowerCase();
    }
    return ownHandle;
  }

  const findHandleNode = (header) => [...header.querySelectorAll('span')].find((s) => /^@\w+$/.test(s.textContent.trim()));
  const findHandle = (header) => findHandleNode(header)?.textContent.trim() || '';

  function getAuthor(article) {
    const header = article.querySelector('[data-testid="User-Name"]')
      || own(article, SEL.author)[0]
      || own(article, SEL.authorFallback).find(findHandle);
    if (!header) return { name: '', handle: '', account: 'unverified' };
    const handleNode = findHandleNode(header);
    const handle = handleNode?.textContent.trim() || '';
    // the name is the first link that has text (the avatar link has none)
    const name = [...header.querySelectorAll('a')].map((a) => a.textContent.trim()).find((t) => t && t !== handle) || '';
    // gold check = organization; blue and gray (government) count as plain verified
    const icon = header.querySelector('use[href*="#icon-verified"]')?.getAttribute('href') || '';
    const oldBadge = header.querySelector('[data-testid="icon-verified"]');   // drawn with a gradient when gold
    const account = icon.includes('business') || oldBadge?.querySelector('linearGradient') ? 'verified organization'
      : icon || oldBadge ? 'verified' : 'unverified';
    return { name, handle, handleNode, account };
  }

  function showFollowers(article, { handle, handleNode }) {
    if (!settings.showFollowers || !handleNode) return;
    const box = handleNode.closest('a')?.parentElement || handleNode;   // the spot right after the @handle's link
    if (box.dataset.txfFollowersOf === handle) return;
    delete box.dataset.txfFollowers;   // X reused the element for another author
    delete box.dataset.txfFollowersOf;
    const n = followersOf(article, handle);
    if (n == null) return;
    box.dataset.txfFollowers = compactNumber.format(n);
    box.dataset.txfFollowersOf = handle;
  }

  // X's data says it in every language. Without it: X marks a paid post next to its author ("Ad"), above
  // it ("Boosted by ..."), or, when it links to a website, inside the link card ("Ad from example.com")
  const AD_LABEL = /^(Ad|Promoted|Boosted|Boosted by .+)$/;
  const AD_CARD_LABEL = /^Ad from \S+\.\S+$/;
  function isPaidAd(article) {
    const promotion = promotionOf(article);
    if (promotion) return promotion === 'promoted' || promotion === 'boosted';
    for (const n of article.querySelectorAll('a, span, div')) {
      if (n.childElementCount) continue;
      const t = n.textContent.trim();
      const label = AD_LABEL.test(t);
      if (!label && !AD_CARD_LABEL.test(t)) continue;
      if (n.closest('article') !== article || n.closest(`${EMBED}, [data-testid="User-Name"], ${SEL.author}, ${SEL.authorFallback}, .txf-bar, .txf-score`)) continue;
      const text = textRoot(article);
      if (text?.contains(n)) continue;
      // below the text, "Ad" can be a video's own pre-roll badge and "Boosted by..." a headline
      const below = n.closest(SEL.attachments) || (text && text.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING);
      if (label !== !!below) return true;
    }
    return false;
  }

  // ---------- applying verdicts ----------
  function hitsFor(scores) {
    return Object.keys(FILTERS)
      .filter((k) => settings.filters[k].on && scores[k] != null)
      .filter((k) => !FILTERS[k].ai || scores[k] >= settings.filters[k].threshold)
      .sort((a, b) => scores[b] - scores[a]);
  }

  const hitText = (k, scores) => FILTERS[k].ai ? `${FILTERS[k].label} (${Math.round(scores[k] * 100)}%)` : FILTERS[k].label;

  // the box that "remove completely" hides: the post itself, because a whole thread can share one feed row
  const getCell = (article) => article.closest('[data-testid="cellInnerDiv"]') || article.parentElement;

  function applyVerdict(article, scores) {
    const hits = hitsFor(scores);

    if (settings.showScores && !scores.ad) {
      let badge = article.querySelector(':scope > .txf-score');
      if (!badge) {
        badge = el('div', 'txf-score');
        article.prepend(badge);
        article.dataset.txfScored = '1';
      }
      badge.textContent = AI_KEYS.filter((k) => typeof scores[k] === 'number').map((k) => `${k} ${scores[k].toFixed(2)}`).join(' · ');
      badge.classList.toggle('txf-hot', hits.length > 0);
    }
    if (!hits.length) return;

    if (settings.mode === 'hide') {
      getCell(article).dataset.txfRemoved = '1';
      return;
    }
    if (article.querySelector(':scope > .txf-bar')) return;

    // The bar lives inside the article, so it goes away with it when X re-renders or recycles the node
    const what = hits.map((k) => hitText(k, scores)).join(' + ');
    const bar = el('div', 'txf-bar');
    const label = el('span', 'txf-label');
    const btn = el('button');
    btn.type = 'button';
    bar.append(label, authorInfo(article), btn);

    const setOpen = (open) => {
      article.dataset.txfState = open ? 'open' : 'collapsed';
      bar.classList.toggle('txf-open', open);
      label.textContent = open ? what : `${what} hidden`;
      btn.textContent = open ? 'Hide' : 'Show';
    };
    // keep clicks on the bar from opening the post: X's new UI makes the whole row a link that
    // reacts to pointer, mouse and key events, not just click
    for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'auxclick', 'keydown', 'keyup']) {
      bar.addEventListener(type, (ev) => ev.stopPropagation());
    }
    bar.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (ev.target === btn) {
        ev.preventDefault();
        setOpen(article.dataset.txfState === 'collapsed');
      }
    });
    article.prepend(bar);
    setOpen(false);
  }

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  // "· Display Name ✓ @handle", then the people icon and "12.3K"
  function authorInfo(article) {
    const wrap = el('span', 'txf-who');
    const { name, handle, account } = getAuthor(article);
    if (!name && !handle) return wrap;
    wrap.append(el('span', 'txf-sep', '·'));
    if (name) wrap.append(el('span', 'txf-name', name));
    if (account !== 'unverified') {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 22 22');
      svg.setAttribute('class', account === 'verified organization' ? 'txf-check txf-org' : 'txf-check');
      svg.setAttribute('aria-label', 'Verified');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M20.4 11c0-1.4-.9-2.7-2.1-3.3.5-1.3.2-2.8-.8-3.8s-2.5-1.3-3.8-.8C13.1 1.9 11.9 1 10.5 1S7.9 1.9 7.3 3.1c-1.3-.5-2.8-.2-3.8.8s-1.3 2.5-.8 3.8C1.5 8.3.6 9.6.6 11s.9 2.7 2.1 3.3c-.5 1.3-.2 2.8.8 3.8s2.5 1.3 3.8.8c.6 1.2 1.8 2.1 3.2 2.1s2.6-.9 3.2-2.1c1.3.5 2.8.2 3.8-.8s1.3-2.5.8-3.8c1.3-.6 2.1-1.9 2.1-3.3zm-11 4.6L5.8 12l1.3-1.3 2.3 2.3 5.4-5.6 1.4 1.3-6.8 6.9z');
      svg.append(path);
      wrap.append(svg);
    }
    if (handle) wrap.append(el('span', 'txf-handle', handle));
    const followers = settings.showFollowers ? followersOf(article, handle) : null;
    if (followers != null) {
      const count = el('span', 'txf-followers');
      count.dataset.txfFollowers = compactNumber.format(followers);
      count.title = `Followers: ${followers.toLocaleString('en')}`;
      wrap.append(count);
    }
    return wrap;
  }

  function resetArticle(article) {
    delete article.dataset.txfState;
    article.querySelector(':scope > .txf-bar')?.remove();
    article.querySelector(':scope > .txf-score')?.remove();
    delete article.dataset.txfScored;
    delete getCell(article).dataset.txfRemoved;
  }

  function processArticle(article) {
    if (!settings.enabled) return;
    const text = getText(article);
    const author = getAuthor(article);
    showFollowers(article, author);
    const ad = isPaidAd(article);
    // X recycles DOM nodes while scrolling and fills text in late, so the element is re-checked
    // whenever what it shows changes; the cache itself is keyed by post ID
    const sig = hash(`${author.name}\n${author.account}\n${text}`) + (ad ? ':ad' : '');
    if (article.dataset.txfId === sig) return;
    resetArticle(article);   // also un-hides a cell X reused for a new post in "remove" mode
    article.dataset.txfId = sig;
    const postId = getPostId(article);
    const key = postId ? 'id:' + postId : sig;
    article.dataset.txfKey = key;

    if (author.handle && author.handle.toLowerCase() === getOwnHandle(article)) return;   // never your own posts
    if (ad) return applyVerdict(article, { ad: 1 });
    if (text.length < MIN_CHARS || !enabledAiKeys().length) return;
    const hit = cache[key];
    if (hit && !missingScores(hit[0]).length) {
      touch(key, hit);
      applyVerdict(article, hit[0]);
    } else if (isReady()) enqueue(key, { author: author.name, account: author.account, text }, article);
    // without an endpoint the post is picked up by the rescan after settings are saved
  }

  let themeCheckedAt = 0;
  function syncTheme(force) {
    const now = Date.now();
    if (!force && now - themeCheckedAt < 1000) return;
    themeCheckedAt = now;
    const m = getComputedStyle(document.body).backgroundColor.match(/\d+/g);
    const light = m ? (+m[0] + +m[1] + +m[2]) / 3 > 128 : false;
    document.documentElement.classList.toggle('txf-light', light);
  }

  // X changes its page often. If the home feed has posts but none can be read, say so once, instead of
  // quietly doing nothing. Only the home feed: other pages list things that look like posts but have no author.
  let checkedAt = Date.now();
  let strikes = 0;
  function selfCheck(posts) {
    if (!settings.enabled || strikes > 2 || Date.now() - checkedAt < CHECK_MS) return;
    checkedAt = Date.now();
    const unreadable = location.pathname === '/home' && (posts.length
      ? posts.length > 3 && posts.every((a) => !getAuthor(a).handle)
      : document.querySelectorAll('main a[href*="/status/"]').length > 9);
    strikes = unreadable ? strikes + 1 : 0;   // three times in a row, so a page that is still loading doesn't count
    if (strikes < 3 || Date.now() - GM_getValue('warnedAt', 0) < WARN_MS) return;
    GM_setValue('warnedAt', Date.now());
    toast(`${APP} can't read the posts on this page. X probably changed it. Check for an update in Tampermonkey, or report it at `, ISSUES_URL);
  }

  function scan() {
    syncTheme();
    const posts = [...document.querySelectorAll(SEL.post)];
    posts.forEach(processArticle);
    selfCheck(posts);
  }

  let scanQueued = false;
  new MutationObserver(() => {
    if (scanQueued) return;
    scanQueued = true;
    requestAnimationFrame(() => { scanQueued = false; scan(); });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });

  function rescanAll() {
    document.querySelectorAll('[data-txf-followers]').forEach((n) => {
      delete n.dataset.txfFollowers;
      delete n.dataset.txfFollowersOf;
    });
    document.querySelectorAll(SEL.post).forEach((a) => {
      resetArticle(a);
      delete a.dataset.txfId;
    });
    scan();
  }

  // re-check only posts without a verdict, so posts you opened stay open
  function rescanUnclassified() {
    document.querySelectorAll(SEL.post).forEach((a) => {
      if (!a.dataset.txfState && !getCell(a).dataset.txfRemoved && !a.querySelector(':scope > .txf-score')) delete a.dataset.txfId;
    });
    scan();
  }

  // ---------- UI ----------
  function toast(msg, link) {
    const t = el('div', '', msg);
    if (link) {
      const a = Object.assign(el('a', '', link.replace(/^https:\/\//, '')), { href: link, target: '_blank', rel: 'noopener' });
      a.style.color = 'inherit';
      t.append(a);
    }
    Object.assign(t.style, {
      position: 'fixed', bottom: '20px', left: '50%', transform: 'translateX(-50%)',
      background: 'rgb(29,155,240)', color: '#fff', padding: '10px 16px', borderRadius: '8px',
      zIndex: 99999, font: '14px -apple-system, "Segoe UI", sans-serif', maxWidth: '90vw',
    });
    document.body.appendChild(t);
    setTimeout(() => t.remove(), link ? 20000 : 6000);
  }

  function openSettings() {
    if (document.querySelector('.txf-overlay')) return;
    syncTheme(true);
    const draft = JSON.parse(JSON.stringify(settings.filters));
    const overlay = el('div', 'txf-overlay');
    const panel = el('div', 'txf-panel');
    overlay.append(panel);

    panel.append(el('h2', '', APP));
    const checked = stats.posts + statsDelta.posts, spent = stats.cost + statsDelta.cost;
    panel.append(el('p', 'txf-sub', `${checked.toLocaleString()} posts checked so far` +
      (spent > 0 ? ` · $${spent.toFixed(4)} spent` : '')));

    panel.append(el('h3', '', 'Filters'));
    for (const [k, f] of Object.entries(FILTERS)) {
      const row = el('label', 'txf-row');
      const cb = el('input');
      cb.type = 'checkbox';
      cb.checked = draft[k].on;
      cb.addEventListener('change', () => { draft[k].on = cb.checked; });
      const body = el('div');
      body.append(el('strong', '', f.label), el('small', '', f.desc));
      if (f.ai) {
        const range = el('input');
        Object.assign(range, { type: 'range', min: '0.3', max: '0.95', step: '0.05', value: String(draft[k].threshold) });
        const thr = el('div', 'txf-thr');
        const val = el('span', '', `Hide at ${Math.round(draft[k].threshold * 100)}%+`);
        thr.append(el('span', '', 'stricter ←'), val, el('span', '', '→ looser'));
        range.addEventListener('input', () => {
          draft[k].threshold = parseFloat(range.value);
          val.textContent = `Hide at ${Math.round(draft[k].threshold * 100)}%+`;
        });
        body.append(range, thr);
      }
      row.append(cb, body);
      panel.append(row);
    }

    panel.append(el('h3', '', 'Display'));
    const modeRow = el('div', 'txf-row');
    const modeBody = el('div');
    const mode = el('select');
    mode.append(new Option('Collapse to a bar with Show / Hide', 'collapse'), new Option('Remove completely', 'hide'));
    mode.value = settings.mode;
    modeBody.append(mode);
    modeRow.append(modeBody);
    panel.append(modeRow);
    const toggle = (title, desc, on) => {
      const row = el('label', 'txf-row');
      const cb = el('input');
      cb.type = 'checkbox';
      cb.checked = on;
      const body = el('div');
      body.append(el('strong', '', title), el('small', '', desc));
      row.append(cb, body);
      panel.append(row);
      return cb;
    };
    const followersCb = toggle('Follower counts', 'Show how many followers each author has, next to their @handle.', settings.showFollowers);
    const scoreCb = toggle('Score badges', 'Show every post’s scores, handy for picking thresholds.', settings.showScores);

    // ---- AI provider ----
    panel.append(el('h3', '', 'AI provider'));
    const draftProviders = JSON.parse(JSON.stringify(settings.providers));
    let current = settings.provider;
    const provider = el('select');
    for (const [p, def] of Object.entries(PROVIDERS)) provider.append(new Option(def.label, p));
    provider.value = current;

    const field = (labelText, input) => {
      const wrap = el('div', 'txf-field');
      wrap.append(el('label', '', labelText), input);
      panel.append(wrap);
      return wrap;
    };
    const input = (type) => Object.assign(el('input'), { type, autocomplete: 'off', spellcheck: false });
    const url = input('text');
    const model = input('text');
    const key = input('password');
    const headers = input('text');
    field('Provider', provider);
    field('Endpoint URL', url);
    field('Model', model);
    field('API key', key);
    const headersField = field('Extra headers (JSON, optional)', headers);
    headers.placeholder = '{"X-Api-Key": "…"}';
    const keyHelp = el('small', 'txf-sub');
    panel.append(keyHelp);

    const loadProvider = (p) => {
      const def = PROVIDERS[p], cfg = draftProviders[p];
      url.value = cfg.url;
      url.placeholder = def.url || 'http://192.168.1.10:8224/v1/systemone';
      model.value = cfg.model;
      model.placeholder = def.model;
      key.value = cfg.key;
      key.placeholder = def.keyHint;
      headers.value = cfg.headers;
      headersField.style.display = p === 'custom' ? '' : 'none';
      keyHelp.textContent = '';
      if (def.keyLink) {
        keyHelp.append('Blank URL/model use the defaults. Get a key at ');
        const a = Object.assign(el('a', '', def.keyLink.replace(/^https:\/\//, '')), { href: def.keyLink, target: '_blank', rel: 'noopener' });
        keyHelp.append(a, '.');
      } else {
        keyHelp.append('Any server that speaks the System One API (POST { model, state, questions }). Tampermonkey will ask once to allow the host.');
      }
    };
    const storeProvider = (p) => {
      Object.assign(draftProviders[p], { url: url.value.trim(), model: model.value.trim(), key: key.value.trim(), headers: headers.value.trim() });
    };
    provider.addEventListener('change', () => {
      storeProvider(current);
      current = provider.value;
      loadProvider(current);
      testResult.textContent = '';
    });
    loadProvider(current);

    const headersValid = () => {
      if (!headers.value.trim()) return true;
      try {
        const h = JSON.parse(headers.value);
        return h && typeof h === 'object' && !Array.isArray(h);
      } catch { return false; }
    };

    const testRow = el('div', 'txf-test');
    const testBtn = el('button', '', 'Test connection');
    testBtn.type = 'button';
    const testResult = el('span');
    testRow.append(testBtn, testResult);
    panel.append(testRow);
    testBtn.addEventListener('click', async () => {
      storeProvider(current);
      if (!headersValid()) { testResult.textContent = '✗ Extra headers must be a JSON object.'; return; }
      const ep = endpoint(current, draftProviders[current]);
      if (!isReady(ep)) { testResult.textContent = ep.url ? '✗ Enter an API key first.' : '✗ Enter an endpoint URL first.'; return; }
      testBtn.disabled = true;
      testResult.textContent = 'Testing…';
      const t0 = performance.now();
      try {
        const { scores, model: served } = await requestJev([
          { author: 'Test', account: 'verified', text: 'Name one tool you could never code without.' },
          { author: 'Test', account: 'unverified', text: 'Had the best ramen of my life in Osaka today.' },
        ], ep, ['bait']);
        if (!scores[0] || !scores[1]) throw new Error('Answers are missing noul values.');
        testResult.textContent = `✓ ${served} · ${Math.round(performance.now() - t0)} ms · ` +
          `bait sample ${scores[0].bait.toFixed(2)}, normal sample ${scores[1].bait.toFixed(2)}`;
      } catch (err) {
        testResult.textContent = `✗ ${err.message}`;
      }
      testBtn.disabled = false;
    });

    const actions = el('div', 'txf-actions');
    const clear = el('button', 'txf-left', 'Clear cache');
    const cancel = el('button', '', 'Cancel');
    const save = el('button', 'txf-primary', 'Save');
    actions.append(clear, cancel, save);
    panel.append(actions);

    const close = () => overlay.remove();
    clear.addEventListener('click', () => {
      cache = {};
      fresh = {};
      GM_setValue(CACHE_KEY, cache);
      clear.textContent = 'Cache cleared';
      clear.disabled = true;
    });
    cancel.addEventListener('click', close);
    save.addEventListener('click', () => {
      storeProvider(current);
      if (!headersValid()) {
        testResult.textContent = '✗ Extra headers must be a JSON object.';
        headers.focus();
        return;
      }
      const displayKey = () => JSON.stringify([settings.filters, settings.mode, settings.showScores, settings.showFollowers]);
      const before = displayKey();
      settings.provider = current;
      settings.providers = draftProviders;
      authFailed = false;
      cooldownUntil = 0;
      settings.filters = draft;
      settings.mode = mode.value;
      settings.showScores = scoreCb.checked;
      settings.showFollowers = followersCb.checked;
      GM_setValue('provider', settings.provider);
      GM_setValue('providers', settings.providers);
      GM_setValue('filters', settings.filters);
      GM_setValue('mode', settings.mode);
      GM_setValue('showScores', settings.showScores);
      GM_setValue('showFollowers', settings.showFollowers);
      close();
      if (displayKey() !== before) rescanAll();
      else rescanUnclassified();
      flush();
    });
    // close on a backdrop click, but not when a text-selection drag ends outside the panel
    let downOnBackdrop = false;
    overlay.addEventListener('mousedown', (ev) => { downOnBackdrop = ev.target === overlay; });
    overlay.addEventListener('click', (ev) => { if (ev.target === overlay && downOnBackdrop) close(); });
    // keep X's keyboard shortcuts (j, k, l, n...) from firing while typing in the panel
    overlay.addEventListener('keydown', (ev) => {
      ev.stopPropagation();
      if (ev.key === 'Escape') close();
    });
    document.body.append(overlay);
    panel.tabIndex = -1;
    if (!isReady()) (url.value || PROVIDERS[current].url ? key : url).focus();
    else panel.focus();
  }

  GM_registerMenuCommand('Settings', openSettings);
  GM_registerMenuCommand('Pause / resume', () => {
    settings.enabled = !settings.enabled;
    GM_setValue('enabled', settings.enabled);
    toast(`${APP}: ${settings.enabled ? 'on' : 'paused'}`);
    rescanAll();
  });

  // ---------- start ----------
  if (!isReady()) setTimeout(openSettings, 800);
  scan();
})();

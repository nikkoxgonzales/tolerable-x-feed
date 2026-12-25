<div align="center">

<h1><img src="docs/banner.jpg" width="100%" alt="Tolerable X Feed: folds away bait, promo, ads, politics and showbiz on X"></h1>

**Folds away the posts on X that only want your reply, your money or your outrage.**

**English** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md)

[![Version](https://img.shields.io/badge/dynamic/regex?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnikkoxgonzales%2Ftolerable-x-feed%2Fmain%2Ftolerable-x-feed.user.js&search=%40version%5Cs%2B%28%5B%5Cd.%5D%2B%29&replace=%241&label=version&color=1D9BF0&style=flat)](https://raw.githubusercontent.com/nikkoxgonzales/tolerable-x-feed/main/tolerable-x-feed.user.js)
[![Last update](https://img.shields.io/github/last-commit/nikkoxgonzales/tolerable-x-feed?style=flat&label=updated)](https://github.com/nikkoxgonzales/tolerable-x-feed/commits/main)
[![License: MIT](https://img.shields.io/github/license/nikkoxgonzales/tolerable-x-feed?style=flat&label=license)](LICENSE)
[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-userscript-00485B?style=flat&logo=tampermonkey&logoColor=white)](#install)
[![AI: Jev by TypeSafe](https://img.shields.io/badge/AI-Jev-7C5CFF?style=flat)](https://docs.typesafe.ai)

**5 filters** · one script · **about 1 cent per 1,000 posts** · **your own key** · **no telemetry**

[**Install**](#install) ·
[What it hides](#what-it-hides) ·
[Settings](#settings) ·
[How it works](#how-it-works) ·
[Efficiency](#efficiency) ·
[Privacy](#privacy) ·
[Known limits](#known-limits)

</div>

<a id="install"></a>

## Quick install

1. Get **[Tampermonkey](https://www.tampermonkey.net/)** for your browser (or Violentmonkey). In Chrome and Edge, give it one permission: right-click its icon, choose *Manage extension*, and turn on *Allow User Scripts*.
2. Click this button, then **Install** on the page that opens:

   [![Install Tolerable X Feed](https://img.shields.io/badge/Install-Tolerable%20X%20Feed-1D9BF0?style=for-the-badge&logo=tampermonkey&logoColor=white)](https://raw.githubusercontent.com/nikkoxgonzales/tolerable-x-feed/main/tolerable-x-feed.user.js)

3. Open [x.com](https://x.com). The settings open by themselves. Paste an [OpenRouter key](https://openrouter.ai/settings/keys) (the account needs a little credit), click **Test connection**, then **Save**.

That is all. Tampermonkey installs updates by itself. No *Allow User Scripts* switch? Turn on *Developer mode* on the extensions page instead ([Tampermonkey's help](https://www.tampermonkey.net/faq.php?q=Q209)). No OpenRouter? See the [other providers](#providers).

<p align="center"><img src="docs/screenshots/feed.png" width="600" alt="An X feed in dark mode: three normal posts, and between them six folded posts, each one a single line such as "Bait (94%) hidden", with the author and a Show button"></p>

<p align="center"><sub>The screenshots show the real script with made-up posts, accounts and scores.</sub></p>

## What it hides

Are you tired of pretentious engagement-bait posts on X?

> *"You wake up in 1999 with a laptop and a coding agent. What do you ship first?"*<br>
> *"Name one engineer who writes better code than an LLM."*<br>
> *"Major release is live today 🚀 $0.11 per 1M tokens, try it now →"*

Same here. Each filter has its own switch:

| Filter | Catches | How |
|---|---|---|
| **Bait** | "Name one…", "You wake up in 1999…", "Be honest:…", would-you-rather and hot-take polls | AI |
| **Promo** | Product launches, pricing drops, discount codes, webinars, Product Hunt begging, "try it now" links | AI |
| **Politics** | US and world politics: elections, politicians, parties, government policy, geopolitics, wars | AI |
| **Showbiz** | Celebrity gossip, movies, TV, music, streamers, award shows, entertainment news | AI |
| **Ad** | Paid posts ("Ad" and "Boosted"), in every language of X | Read from the page, free |

## Highlights

**It reads the meaning, not keywords.** [Jev](https://docs.typesafe.ai), TypeSafe's System One decision model, scores each post from 0 to 1 for each filter. The filters are written to keep real questions, news, research and jokes in your feed.

**Folded, not gone.** Click **Show** to open a post. It gets a light amber tint, so you know that it was flagged. **Hide** folds it again.

<p align="center"><img src="docs/screenshots/opened.png" width="600" alt="An opened bait post with an amber tint, its score and a Hide button, above a normal question that was not flagged"></p>

**You can see every score.** Turn on *Score badges* and pick your limits from your own feed.

<p align="center"><img src="docs/screenshots/scores.png" width="600" alt="Two normal posts with their scores for bait, promo, politics and showbiz above them"></p>

## How it compares

| | Tolerable X Feed | [Control Panel for Twitter](https://github.com/insin/control-panel-for-twitter) | [BlueNoise](https://github.com/rokcso/bluenoise) | [OwnYourTimeline](https://github.com/raghavio/ownyourtimeline) |
|---|---|---|---|---|
| Type | Userscript | Extension, desktop and mobile | Extension | Extension, built from source |
| How it picks posts | AI, by meaning | By type of post | Your keywords and accounts, community lists | AI, one instruction in your words |
| Ready-made bait, promo, politics and showbiz filters | ✓ | | | |
| Hides paid ads | ✓ | ✓ | ✓ (optional) | |
| Hides a post before you see it | | | | ✓ |
| Looks at images | | | | ✓ |
| Cleans up the rest of X | | ✓ | ✓ | |
| Cost | Your own AI key, about 1 cent per 1,000 posts | Free | Free | Your own AI key |

This table shows what we know of these projects in December 2026.

## Features

- **Three ways to reach the AI:** OpenRouter, TypeSafe's own API, or a server of your own.
- **Shows who posted it.** The folded line has the author's name, @handle, blue or gold check, and follower count.
- **Follower counts on every post,** next to the @handle. X already loads these numbers, so this sends no extra requests to X.
- **Fold or remove.** Keep a thin line, or take the post out of the feed.
- **Threads stay readable.** Only the flagged post in a thread is hidden.
- **Leaves you alone.** Your own posts are never checked or hidden.
- **Never pays twice.** Scores are saved by post, also after a reload. Paid ads never reach the AI.
- **Fails open.** If the AI service is down, your feed looks normal, and the waiting posts are sent again later.
- **Tells you when X breaks it.** If X changes its page and the script cannot read your home feed, you get a message.

## Settings

Open *Tampermonkey menu › Settings* on x.com. *Pause / resume* in the same menu switches everything off without an uninstall.

| Filters | Display and AI provider |
|---|---|
| ![Settings: a switch for each of the five filters, and a slider from stricter to looser for each AI filter](docs/screenshots/settings-filters.png) | ![Settings: collapse or remove, follower counts, score badges, and the provider, endpoint, model and API key fields](docs/screenshots/settings-provider.png) |

- **Filters:** a post is hidden when its score is at or above the slider. The default is 60%. Lower means stricter.
- **Display:** *Collapse* keeps a thin line with Show and Hide. *Remove completely* takes the post out of the feed.
- **Follower counts:** show a people icon and the number, such as `12.3K`, next to each author's @handle.
- **Score badges:** show `bait 0.12 · promo 0.03` above every post, and below every folded line.
- **AI provider:** provider, endpoint, model, key and extra headers, with **Test connection** and **Clear cache**.

### Providers

All three use the same System One request (`POST { model, state, questions }`), so the filters behave the same everywhere.

| Provider | Default endpoint | Default model | Key |
|---|---|---|---|
| **OpenRouter** (default) | `https://openrouter.ai/api/v1/decisions` | `~typesafe/jev-latest` (always the newest Jev) | [openrouter.ai/settings/keys](https://openrouter.ai/settings/keys) |
| **TypeSafe** | `https://api.typesafe.ai/v1/systemone` | `jev-latest` | [typesafe.ai](https://typesafe.ai) |
| **Custom / self-hosted** | Any, for example `http://192.168.1.10:8224/v1/systemone` | `jev-1.13` | Optional Bearer token |

- Each provider keeps its own URL, model and key, so you can switch without losing anything. Leave the URL or model blank to use the default.
- **Custom** also takes **extra headers** as JSON, for example `{"X-Api-Key": "…"}`, for a server behind a proxy or gateway.
- The first time that the script calls a custom host, Tampermonkey asks for permission. Choose **Always allow**.

### Tuning

- Turn on **Score badges**, see where the posts in your feed land, and move the sliders.
- To change what a filter means, edit its `definition` (or `BAIT_EXAMPLES`) near the top of the script. A new AI filter is one more entry in `FILTERS`: a label, a term and a definition. Keep a copy, because an update can replace your changes.

## How it works

1. A `MutationObserver` watches the page for posts. The script finds the author and the text by the IDs that X gives each part of a post for screen readers (`…-author`, `…-text`), not by styling classes, which change often. The `data-testid` markers of X's older design still work as a fallback.
2. Posts that X marks as paid are folded right away. The script reads this mark, your own @handle and the follower counts from the data that X's page keeps in memory, so they work in every language. If it cannot read that data, it looks for X's English labels: "Ad" next to the author, "Boosted by …" above the post, or "Ad from example.com" in the link card.
3. Every other post waits in a queue and goes out in batches of up to 32. A full batch goes out immediately. Otherwise the script sends what it has after 350 ms.
4. Each post is one compact string with the author's display name and account type: `Acme [verified organization]: Introducing…`
5. The request holds the definition of each *enabled* filter once. Each post gets one short yes/no (`noul`) question per filter: ``Is `post_3` `definitions.engagement_bait`?``
6. Jev returns a probability for each post and filter. The script saves the scores by post ID (up to 4,000 posts, least recently seen dropped first). If you turn on a filter later, only the missing question is asked for posts that it already knows.
7. If the endpoint is down or rejects the key, the posts stay visible. The script sends them again after 60 seconds, or when you fix the settings.

## Efficiency

**The AI.** Jev bills input tokens only: the definitions, the posts and every question. All layouts below were tested on the same 82 labeled posts (62 bait from [`twitter-bait-questions.txt`](twitter-bait-questions.txt), 10 promo, 10 ordinary) at the default 60%, when the script had two AI filters, bait and promo:

| Layout | Tokens / post | $ / 1k posts | Bait caught | Promo caught | False flags |
|---|---:|---:|---:|---:|---:|
| Full definition in every question, 8 posts/request (v2.0) | 436 | $0.018 | 62/62 | 10/10 | 1 |
| Definitions once per request, 16 posts/request (v2.2) | 144 | $0.006 | 62/62 | 10/10 | 0 |
| + each post as one compact string | 126 | $0.0053 | 62/62 | 10/10 | 0 |
| **+ up to 32 posts/request (current)** | **103** | **$0.0043** | **62/62** | **10/10** | **0** |

With all four AI filters on, the same layout needs about 165 tokens per post in full batches and about 330 in batches of 4. That is $0.007 to $0.014 per 1,000 posts. These numbers are an estimate from the size of the requests, and long posts cost more. To pay less, turn off a filter that you do not need: its definition and questions leave every request.

Prices use Jev's list price of $0.042 per 1M tokens. On December 25, 2026, the newest Jev was at half that price on OpenRouter.

<details>
<summary>Layouts that we tried and rejected</summary>

| Layout | Tokens / post | Bait caught | Promo caught | False flags | Why it was rejected |
|---|---:|---:|---:|---:|---|
| Posts in an array, questions ask about `posts[3]` | 120 | 61/62 | 9/10 | 5 | Jev mixes up which post is meant |
| Same, 24 or 32 per request | 96–104 | 61/62 | 5–8/10 | 9–12 | Worse still |
| Compact strings without the bait examples | 115 | 62/62 | 10/10 | 1 | Weaker bait signal (lowest bait score 0.80 → 0.65) |
| Full definition, 1 post per request | 798 | 61/62 | 10/10 | 1 | Most expensive |

</details>

**The page.** When X changes something on the page, the script reads the posts again, at most once per frame. That takes about 1 ms with 15 posts on the page and 2 ms with 30 (median, v2.9.0, Edge on a Ryzen 7 5800X, on a saved copy of X's page).

## Privacy

- The script sends the post text, the author's display name and the type of check to the provider that you choose. It does not send the author's @handle or follower count, your account or your browsing data. OpenRouter also gets the name of this script.
- Your keys stay in Tampermonkey's storage in your browser. The script sends a key only to its own endpoint.
- No telemetry and no server of ours.

## Known limits

- Follower counts come from data that X's page keeps for itself. If X changes that data, the counts disappear, and the script recognizes paid ads and your own posts only when X is in English.
- On a narrow screen or beside a long name, the @handle and then the name get shorter to make room for the follower count.
- We tested the AI filters with English posts only.
- It depends on how X builds its page. If X changes that and posts or ads get through, please [open an issue](https://github.com/nikkoxgonzales/tolerable-x-feed/issues).
- A new post can be visible for a moment before its score arrives.
- The AI reads the text of the post only: no images, no videos, no quoted posts, and nothing after the first 1,000 characters.
- The settings are in English only.

## Uninstall

Delete *Tolerable X Feed* in the Tampermonkey dashboard. You can also delete the key on your provider's site.

## License

[MIT](LICENSE) © 2026 Nikko Gonzales

<div align="center">

<h1><img src="docs/banner.jpg" width="100%" alt="Tolerable X Feed：折叠 X 上的钓鱼帖、推广、广告、政治与娱乐八卦"></h1>

**折叠 X 上那些只想骗您回复、掏钱或生气的帖子。**

[English](README.md) · **简体中文** · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md)

[![版本](https://img.shields.io/badge/dynamic/regex?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnikkoxgonzales%2Ftolerable-x-feed%2Fmain%2Ftolerable-x-feed.user.js&search=%40version%5Cs%2B%28%5B%5Cd.%5D%2B%29&replace=%241&label=%E7%89%88%E6%9C%AC&color=1D9BF0&style=flat)](https://raw.githubusercontent.com/nikkoxgonzales/tolerable-x-feed/main/tolerable-x-feed.user.js)
[![最近更新](https://img.shields.io/github/last-commit/nikkoxgonzales/tolerable-x-feed?style=flat&label=%E6%9B%B4%E6%96%B0)](https://github.com/nikkoxgonzales/tolerable-x-feed/commits/main)
[![许可证：MIT](https://img.shields.io/github/license/nikkoxgonzales/tolerable-x-feed?style=flat&label=%E8%AE%B8%E5%8F%AF%E8%AF%81)](LICENSE)
[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-userscript-00485B?style=flat&logo=tampermonkey&logoColor=white)](#install)
[![AI：TypeSafe 的 Jev](https://img.shields.io/badge/AI-Jev-7C5CFF?style=flat)](https://docs.typesafe.ai)

**5 个过滤器** · 单个脚本 · **每 1,000 条帖子约 1 美分** · **使用您自己的密钥** · **无遥测**

[**安装**](#install) ·
[隐藏哪些内容](#what-it-hides) ·
[设置](#settings) ·
[工作原理](#how-it-works) ·
[效率](#efficiency) ·
[隐私](#privacy) ·
[已知限制](#known-limits)

</div>

<a id="install"></a>

## 快速安装

1. 为您的浏览器安装 **[Tampermonkey](https://www.tampermonkey.net/)**（或 Violentmonkey）。在 Chrome 与 Edge 中需要开启一项权限：右键点击它的图标，打开扩展管理页面（*Manage extension*），并开启 *Allow User Scripts*。
2. 点击下面的按钮，然后在打开的页面上点击 **安装**：

   [![安装 Tolerable X Feed](https://img.shields.io/badge/%E5%AE%89%E8%A3%85-Tolerable%20X%20Feed-1D9BF0?style=for-the-badge&logo=tampermonkey&logoColor=white)](https://raw.githubusercontent.com/nikkoxgonzales/tolerable-x-feed/main/tolerable-x-feed.user.js)

3. 打开 [x.com](https://x.com)，设置面板会自动出现。粘贴 [OpenRouter 密钥](https://openrouter.ai/settings/keys)（账户中需有少量余额），点击 **Test connection**，再点击 **Save**。

这样就完成了。Tampermonkey 会自动安装更新。找不到 *Allow User Scripts*？请改为在扩展程序页面开启开发者模式（[Tampermonkey 帮助，英文](https://www.tampermonkey.net/faq.php?q=Q209)）。不使用 OpenRouter？请看[其他服务商](#providers)。

<p align="center"><img src="docs/screenshots/feed.png" width="600" alt="深色模式下的 X 时间线：三条普通帖子之间有六条被折叠的帖子，每条只占一行，例如“Bait (94%) hidden”，并显示作者与 Show 按钮"></p>

<p align="center"><sub>截图来自真实运行的脚本，其中的帖子、账号与分数均为虚构。</sub></p>

脚本的设置面板只有英文。欢迎母语者指正翻译：[提交 issue](https://github.com/nikkoxgonzales/tolerable-x-feed/issues)。

<a id="what-it-hides"></a>

## 隐藏哪些内容

您是否也厌倦了 X 上故作高深、只为骗互动的帖子？

> *“你带着一台笔记本电脑和一个编程智能体在 1999 年醒来。你会先做什么？”*<br>
> *“说出一位写代码比 LLM 更好的工程师。”*<br>
> *“重大版本今天上线 🚀 每 100 万 token 仅 $0.11，立即试用 →”*

我们也是。每个过滤器都有自己的开关：

| 过滤器 | 识别内容 | 方式 |
|---|---|---|
| **Bait** | 只为骗回复的提问：“说出一个……”“你在 1999 年醒来……”“说实话……”，以及二选一与争议观点投票 | AI |
| **Promo** | 产品发布、降价、折扣码、网络研讨会、Product Hunt 拉票、“立即试用”链接 | AI |
| **Politics** | 美国与国际政治：选举、政治人物、政党、政府政策、地缘政治、战争 | AI |
| **Showbiz** | 明星八卦、电影、电视、音乐、主播、颁奖礼、娱乐新闻 | AI |
| **Ad** | 付费帖子（“Ad”与“Boosted”），适用于 X 的所有语言 | 直接读取页面，免费 |

## 亮点

**按含义判断，而不是按关键词。** [Jev](https://docs.typesafe.ai) 是 TypeSafe 的 System One 决策模型，它会针对每个过滤器给每条帖子打 0 到 1 的分数。过滤器的定义力求保留真正的提问、新闻、研究与笑话。

**只是折叠，没有消失。** 点击 **Show** 即可展开帖子。展开后会有淡淡的琥珀色底色，提醒您它曾被标记。点击 **Hide** 可再次折叠。

<p align="center"><img src="docs/screenshots/opened.png" width="600" alt="一条展开的钓鱼帖，带有琥珀色底色、分数与 Hide 按钮；下方是一条未被标记的普通提问"></p>

**每个分数都看得见。** 开启 *Score badges*，根据您自己的时间线来决定界线。

<p align="center"><img src="docs/screenshots/scores.png" width="600" alt="两条普通帖子，上方显示 bait、promo、politics 与 showbiz 的分数"></p>

## 对比

| | Tolerable X Feed | [Control Panel for Twitter](https://github.com/insin/control-panel-for-twitter) | [BlueNoise](https://github.com/rokcso/bluenoise) | [OwnYourTimeline](https://github.com/raghavio/ownyourtimeline) |
|---|---|---|---|---|
| 类型 | 用户脚本 | 扩展程序，桌面与移动端 | 扩展程序 | 扩展程序，需自行构建 |
| 如何选出帖子 | AI，按含义 | 按帖子类型 | 您的关键词与账号、社区名单 | AI，一条您自己写的指令 |
| 现成的钓鱼、推广、政治、娱乐过滤器 | ✓ | | | |
| 隐藏付费广告 | ✓ | ✓ | ✓（可选） | |
| 在您看到之前就隐藏帖子 | | | | ✓ |
| 分析图片 | | | | ✓ |
| 清理 X 的其他界面 | | ✓ | ✓ | |
| 费用 | 您自己的 AI 密钥，每 1,000 条约 1 美分 | 免费 | 免费 | 您自己的 AI 密钥 |

此表基于我们在 2026 年 12 月对这些项目的了解。

## 功能

- **三种接入 AI 的方式：** OpenRouter、TypeSafe 官方 API，或您自己的服务器。
- **显示发帖人。** 折叠后的一行仍有作者名称、@用户名、蓝色或金色认证标记，以及粉丝数。
- **每条帖子都显示粉丝数，** 位于 @用户名旁边。X 本来就会加载这些数字，因此不会向 X 发送额外请求。
- **折叠或移除。** 保留一行，或把帖子完全移出时间线。
- **不影响串文阅读。** 只隐藏串文中被标记的那一条。
- **不打扰您。** 您自己的帖子不会被检查，也不会被隐藏。
- **不重复付费。** 分数按帖子保存，重新加载后仍然有效。付费广告不会发送给 AI。
- **出错时照常显示。** 如果 AI 服务不可用，时间线保持原样，等待中的帖子稍后会重新发送。
- **X 改版导致失效时会提醒您。** 如果 X 改变页面，脚本无法读取您的主页时间线，您会看到一条提示。

<a id="settings"></a>

## 设置

在 x.com 上打开 *Tampermonkey 菜单 › Settings*。同一菜单中的 *Pause / resume* 可暂停或恢复全部功能，无需卸载。

| 过滤器 | 显示与 AI 服务商 |
|---|---|
| ![设置：五个过滤器各有开关，每个 AI 过滤器还有从严格到宽松的滑块](docs/screenshots/settings-filters.png) | ![设置：折叠或移除、粉丝数、分数标签，以及服务商、端点、模型与 API 密钥](docs/screenshots/settings-provider.png) |

- **Filters：** 分数达到或超过滑块的值时，帖子会被隐藏。默认为 60%，数值越低越严格。
- **Display：** *Collapse* 保留一行并带有 Show 与 Hide；*Remove completely* 将帖子移出时间线。
- **Follower counts：** 在每位作者的 @用户名旁显示人像图标与数字，例如 `12.3K`。
- **Score badges：** 在每条帖子上方以及折叠后的一行下方显示 `bait 0.12 · promo 0.03`。
- **AI provider：** 服务商、端点、模型、密钥与额外请求头，以及 **Test connection** 与 **Clear cache**。

<a id="providers"></a>

### 服务商

三者使用相同的 System One 请求（`POST { model, state, questions }`），因此过滤器的行为一致。

| 服务商 | 默认端点 | 默认模型 | 密钥 |
|---|---|---|---|
| **OpenRouter**（默认） | `https://openrouter.ai/api/v1/decisions` | `~typesafe/jev-latest`（始终为最新的 Jev） | [openrouter.ai/settings/keys](https://openrouter.ai/settings/keys) |
| **TypeSafe** | `https://api.typesafe.ai/v1/systemone` | `jev-latest` | [typesafe.ai](https://typesafe.ai) |
| **自定义 / 自托管** | 任意地址，例如 `http://192.168.1.10:8224/v1/systemone` | `jev-1.13` | 可选的 Bearer token |

- 每个服务商都单独保存 URL、模型与密钥，切换时不会丢失。URL 或模型留空则使用默认值。
- **自定义**还支持 JSON 格式的**额外请求头**，例如 `{"X-Api-Key": "…"}`，适用于代理或网关后面的服务器。
- 脚本首次访问自定义主机时，Tampermonkey 会请求许可。请选择 **始终允许**。

### 调整

- 开启 **Score badges**，看看您时间线中的帖子得分如何，再移动滑块。
- 要改变过滤器的含义，请编辑脚本开头附近的 `definition`（或 `BAIT_EXAMPLES`）。新增 AI 过滤器只需在 `FILTERS` 中加一项：名称、术语与定义。请自行备份，因为更新可能会覆盖您的改动。

<a id="how-it-works"></a>

## 工作原理

1. `MutationObserver` 监视页面上的帖子。脚本通过 X 为屏幕阅读器给帖子各部分设置的 ID（`…-author`、`…-text`）找到作者与正文，而不依赖经常变化的样式类名。X 旧版设计的 `data-testid` 标记仍可作为后备。
2. X 标为付费的帖子会立即折叠。脚本从 X 页面保存在内存中的数据里读取付费标记、您自己的 @用户名与粉丝数，因此适用于所有语言。如果无法读取这些数据，脚本会改为查找 X 的英文标签：作者旁的“Ad”、帖子上方的“Boosted by …”，或链接卡片中的“Ad from example.com”。
3. 其他帖子进入队列，每批最多 32 条。满一批立即发送，否则在 350 毫秒后发送已有的帖子。
4. 每条帖子是一个紧凑的字符串，包含作者显示名称与账号类型：`Acme [verified organization]: Introducing…`
5. 每个请求只包含一次*已启用*过滤器的定义。每条帖子对每个过滤器各有一个简短的是非题（`noul`）：``Is `post_3` `definitions.engagement_bait`?``
6. Jev 为每条帖子与每个过滤器返回一个概率。脚本按帖子 ID 保存分数（最多 4,000 条，最久未见的先删除）。如果您之后开启某个过滤器，对已知帖子只会补问缺少的问题。
7. 如果端点不可用或拒绝密钥，帖子会保持可见。脚本会在 60 秒后，或在您修正设置后重新发送。

<a id="efficiency"></a>

## 效率

**AI。** Jev 只按输入 token 计费：定义、帖子与每个问题。以下方案都用同样的 82 条已标注帖子测试（62 条钓鱼帖来自 [`twitter-bait-questions.txt`](twitter-bait-questions.txt)，10 条推广，10 条普通帖子），阈值为默认的 60%。当时脚本只有 bait 与 promo 两个 AI 过滤器：

| 方案 | token / 帖 | 美元 / 1,000 帖 | 识别出的钓鱼帖 | 识别出的推广 | 误报 |
|---|---:|---:|---:|---:|---:|
| 每个问题都带完整定义，每次 8 帖（v2.0） | 436 | $0.018 | 62/62 | 10/10 | 1 |
| 每个请求只写一次定义，每次 16 帖（v2.2） | 144 | $0.006 | 62/62 | 10/10 | 0 |
| + 每条帖子为一个紧凑字符串 | 126 | $0.0053 | 62/62 | 10/10 | 0 |
| **+ 每次最多 32 帖（当前）** | **103** | **$0.0043** | **62/62** | **10/10** | **0** |

开启全部四个 AI 过滤器时，同一方案在满批时每帖约需 165 个 token，每批 4 帖时约需 330 个，即每 1,000 条帖子 $0.007 到 $0.014。这些数字是根据请求大小估算的，长帖子费用更高。想省钱，可关闭不需要的过滤器：它的定义与问题会从所有请求中移除。

价格按 Jev 的标价计算，即每 100 万 token $0.042。2026 年 12 月 25 日，最新的 Jev 在 OpenRouter 上为半价。

<details>
<summary>试过但放弃的方案</summary>

| 方案 | token / 帖 | 识别出的钓鱼帖 | 识别出的推广 | 误报 | 放弃原因 |
|---|---:|---:|---:|---:|---|
| 帖子放入数组，用 `posts[3]` 提问 | 120 | 61/62 | 9/10 | 5 | Jev 会混淆所指的帖子 |
| 同上，每次 24 或 32 帖 | 96–104 | 61/62 | 5–8/10 | 9–12 | 更差 |
| 紧凑字符串，但不带钓鱼帖示例 | 115 | 62/62 | 10/10 | 1 | 钓鱼信号变弱（最低分从 0.80 降到 0.65） |
| 完整定义，每次 1 帖 | 798 | 61/62 | 10/10 | 1 | 费用最高 |

</details>

**页面。** 当 X 改变页面内容时，脚本会重新读取帖子，每帧最多一次。页面上有 15 条帖子时约需 1 毫秒，30 条时约需 2 毫秒（中位数，v2.9.0，Edge，Ryzen 7 5800X，使用保存下来的 X 页面测量）。

<a id="privacy"></a>

## 隐私

- 脚本会将帖子正文、作者显示名称与认证类型发送给您选择的服务商。它不会发送作者的 @用户名或粉丝数，也不会发送您的账号或浏览数据。OpenRouter 还会收到此脚本的名称。
- 您的密钥保存在浏览器的 Tampermonkey 存储中，只会发送到对应的端点。
- 无遥测，也没有我们自己的服务器。

<a id="known-limits"></a>

## 已知限制

- 粉丝数来自 X 页面供自身使用的数据。如果 X 改变这些数据，粉丝数会消失，并且只有在 X 界面为英文时，脚本才能识别付费广告与您自己的帖子。
- 在窄屏幕上或名称较长时，会先缩短 @用户名，再缩短名称，以便显示粉丝数。
- 我们只用英文帖子测试过 AI 过滤器。
- 脚本依赖 X 的页面结构。如果 X 作出改动，导致帖子或广告漏网，请[提交 issue](https://github.com/nikkoxgonzales/tolerable-x-feed/issues)。
- 新帖子可能会在分数返回前短暂显示。
- AI 只读取帖子正文：不读图片、视频与引用的帖子，也不读前 1,000 个字符之后的内容。
- 设置面板只有英文。

## 卸载

在 Tampermonkey 的管理面板中删除 *Tolerable X Feed*。您也可以在服务商网站上删除密钥。

## 许可证

[MIT](LICENSE) © 2026 Nikko Gonzales

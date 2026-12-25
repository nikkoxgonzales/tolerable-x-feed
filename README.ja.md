<div align="center">

<h1><img src="docs/banner.jpg" width="100%" alt="Tolerable X Feed: X の釣り投稿、宣伝、広告、政治、芸能の投稿を折りたたみます"></h1>

**返信、お金、怒りだけを狙う X の投稿を折りたたみます。**

[English](README.md) · [简体中文](README.zh-CN.md) · **日本語** · [Deutsch](README.de.md) · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md)

[![バージョン](https://img.shields.io/badge/dynamic/regex?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnikkoxgonzales%2Ftolerable-x-feed%2Fmain%2Ftolerable-x-feed.user.js&search=%40version%5Cs%2B%28%5B%5Cd.%5D%2B%29&replace=%241&label=%E3%83%90%E3%83%BC%E3%82%B8%E3%83%A7%E3%83%B3&color=1D9BF0&style=flat)](https://raw.githubusercontent.com/nikkoxgonzales/tolerable-x-feed/main/tolerable-x-feed.user.js)
[![最終更新](https://img.shields.io/github/last-commit/nikkoxgonzales/tolerable-x-feed?style=flat&label=%E6%9B%B4%E6%96%B0)](https://github.com/nikkoxgonzales/tolerable-x-feed/commits/main)
[![ライセンス: MIT](https://img.shields.io/github/license/nikkoxgonzales/tolerable-x-feed?style=flat&label=%E3%83%A9%E3%82%A4%E3%82%BB%E3%83%B3%E3%82%B9)](LICENSE)
[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-userscript-00485B?style=flat&logo=tampermonkey&logoColor=white)](#install)
[![AI: TypeSafe の Jev](https://img.shields.io/badge/AI-Jev-7C5CFF?style=flat)](https://docs.typesafe.ai)

**5 つのフィルター** · 1 つのスクリプト · **1,000 件あたり約 1 セント (米ドル)** · **自分の API キー** · **利用状況の収集なし**

[**インストール**](#install) ·
[非表示にするもの](#what-it-hides) ·
[主な機能](#features) ·
[制限事項](#known-limits) ·
[詳しい説明 (英語)](README.md)

</div>

スクリプトの設定画面は英語のみです。翻訳の間違いや不自然な表現があれば、[Issue](https://github.com/nikkoxgonzales/tolerable-x-feed/issues) でお知らせください。

<a id="install"></a>

## インストール

1. ブラウザーに **[Tampermonkey](https://www.tampermonkey.net/)** (または Violentmonkey) を入れます。Chrome と Edge では許可が 1 つ必要です。アイコンを右クリックして拡張機能の管理画面 (*Manage extension*) を開き、*Allow User Scripts* をオンにします。
2. 次のボタンをクリックし、開いたページで **インストール** を選びます。

   [![Tolerable X Feed をインストール](https://img.shields.io/badge/%E3%82%A4%E3%83%B3%E3%82%B9%E3%83%88%E3%83%BC%E3%83%AB-Tolerable%20X%20Feed-1D9BF0?style=for-the-badge&logo=tampermonkey&logoColor=white)](https://raw.githubusercontent.com/nikkoxgonzales/tolerable-x-feed/main/tolerable-x-feed.user.js)

3. [x.com](https://x.com) を開くと、設定画面が自動で表示されます。[OpenRouter の API キー](https://openrouter.ai/settings/keys) (アカウントに少額のクレジットが必要) を貼り付け、**Test connection**、**Save** の順にクリックします。

更新は Tampermonkey が自動で行います。*Allow User Scripts* が見つからない場合は、拡張機能のページでデベロッパー モードをオンにしてください ([Tampermonkey のヘルプ (英語)](https://www.tampermonkey.net/faq.php?q=Q209))。

<p align="center"><img src="docs/screenshots/feed.png" width="600" alt="ダーク モードの X のタイムライン: 通常の投稿 3 件の間に、折りたたまれた投稿が 6 件あります。それぞれ「Bait (94%) hidden」のような 1 行で、投稿者名と Show ボタンが付いています"></p>

<p align="center"><sub>画像は実際のスクリプトの画面です。投稿、アカウント、スコアは架空のものです。</sub></p>

<a id="what-it-hides"></a>

## 非表示にするもの

| フィルター | 対象 | 判定方法 |
|---|---|---|
| **Bait** | 返信を集めるだけの質問:「1 つ挙げるなら…」「1999 年に目覚めたら…」「正直に答えて…」 | AI |
| **Promo** | 新製品の告知、価格、割引コード、ウェビナー、「今すぐ試す」のリンク | AI |
| **Politics** | 政治: 選挙、政治家、政党、政策、国際情勢、戦争 | AI |
| **Showbiz** | 芸能ゴシップ、映画、ドラマ、音楽、配信者、授賞式 | AI |
| **Ad** | 有料の投稿 (「Ad」と「Boosted」)。X のどの表示言語でも動作します | ページから判定 (無料) |

<a id="features"></a>

## 主な機能

- **キーワードではなく意味で判定:** AI モデル [Jev](https://docs.typesafe.ai) が、フィルターごとに各投稿へ 0 から 1 のスコアを付けます。
- **折りたたむだけ:** **Show** で投稿を開き、**Hide** で元に戻します。完全に取り除く設定もあります。
- **基準は自分で決める:** フィルターごとにオンとオフを切り替えられます。AI のフィルターは、スライダーで基準も変えられます。*Score badges* をオンにすると、すべての投稿のスコアが見えます。
- **フォロワー数の表示:** すべての投稿で、@ユーザー名の横にフォロワー数を表示します。X がもともと読み込んでいる数字なので、X への通信は増えません。
- **AI の接続先は 3 種類:** OpenRouter、TypeSafe の API、自分のサーバー。
- **費用を抑える:** スコアを保存するので、再読み込みしても同じ投稿に二度課金されません。有料広告は AI に送りません。
- **プライバシー:** 投稿の本文、投稿者の表示名、認証バッジの種類を、選んだ接続先に送ります。あなたのアカウント情報や閲覧履歴は送りません。

設定は Tampermonkey のメニューの *Settings* から開きます。*Pause / resume* で全体を停止、再開できます。

<a id="known-limits"></a>

## 制限事項

- フォロワー数は、X のページが内部で使うデータから読み取ります。X がこのデータを変更すると、フォロワー数は表示されなくなり、有料広告と自分の投稿を見分けられるのは X の表示言語が英語のときだけになります。
- AI のフィルターのテストは、英語の投稿でのみ行いました。
- 新しい投稿は、スコアが届くまで一瞬表示されることがあります。
- AI が読むのは本文だけです。画像と動画は読みません。

## 詳しい説明

接続先、設定、仕組み、費用、プライバシー、ほかのプロジェクトとの比較については、[英語の README](README.md) をご覧ください。

## アンインストール

Tampermonkey のダッシュボードで *Tolerable X Feed* を削除します。

## ライセンス

[MIT](LICENSE) © 2026 Nikko Gonzales

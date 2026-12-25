<div align="center">

<h1><img src="docs/banner.jpg" width="100%" alt="Tolerable X Feed: klappt Bait, Werbung, Anzeigen, Politik und Showbiz auf X ein"></h1>

**Klappt die Posts auf X ein, die nur Ihre Antwort, Ihr Geld oder Ihre Empörung wollen.**

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · **Deutsch** · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md)

[![Version](https://img.shields.io/badge/dynamic/regex?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnikkoxgonzales%2Ftolerable-x-feed%2Fmain%2Ftolerable-x-feed.user.js&search=%40version%5Cs%2B%28%5B%5Cd.%5D%2B%29&replace=%241&label=Version&color=1D9BF0&style=flat)](https://raw.githubusercontent.com/nikkoxgonzales/tolerable-x-feed/main/tolerable-x-feed.user.js)
[![Letzte Änderung](https://img.shields.io/github/last-commit/nikkoxgonzales/tolerable-x-feed?style=flat&label=aktualisiert)](https://github.com/nikkoxgonzales/tolerable-x-feed/commits/main)
[![Lizenz: MIT](https://img.shields.io/github/license/nikkoxgonzales/tolerable-x-feed?style=flat&label=Lizenz)](LICENSE)
[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-userscript-00485B?style=flat&logo=tampermonkey&logoColor=white)](#install)
[![KI: Jev von TypeSafe](https://img.shields.io/badge/KI-Jev-7C5CFF?style=flat)](https://docs.typesafe.ai)

**5 Filter** · ein Skript · **etwa 1 Cent pro 1.000 Posts** · **Ihr eigener Schlüssel** · **keine Telemetrie**

[**Installation**](#install) ·
[Was ausgeblendet wird](#what-it-hides) ·
[Funktionen](#features) ·
[Einschränkungen](#known-limits) ·
[Alle Details (Englisch)](README.md)

</div>

Die Einstellungen des Skripts gibt es nur auf Englisch. Korrekturen von Muttersprachlern sind willkommen: [Issue öffnen](https://github.com/nikkoxgonzales/tolerable-x-feed/issues).

<a id="install"></a>

## Installation

1. Installieren Sie **[Tampermonkey](https://www.tampermonkey.net/)** (oder Violentmonkey) für Ihren Browser. In Chrome und Edge braucht es eine Berechtigung: Klicken Sie mit der rechten Maustaste auf das Symbol, öffnen Sie die Verwaltung der Erweiterung (*Manage extension*), und schalten Sie *Allow User Scripts* ein.
2. Klicken Sie auf diese Schaltfläche und dann auf der neuen Seite auf **Installieren**:

   [![Tolerable X Feed installieren](https://img.shields.io/badge/Installieren-Tolerable%20X%20Feed-1D9BF0?style=for-the-badge&logo=tampermonkey&logoColor=white)](https://raw.githubusercontent.com/nikkoxgonzales/tolerable-x-feed/main/tolerable-x-feed.user.js)

3. Öffnen Sie [x.com](https://x.com). Die Einstellungen erscheinen von selbst. Fügen Sie einen [OpenRouter-Schlüssel](https://openrouter.ai/settings/keys) ein (das Konto braucht ein kleines Guthaben), klicken Sie auf **Test connection** und dann auf **Save**.

Updates installiert Tampermonkey von selbst. Fehlt der Schalter *Allow User Scripts*? Schalten Sie stattdessen auf der Seite der Erweiterungen den Entwicklermodus ein ([Hilfe von Tampermonkey, Englisch](https://www.tampermonkey.net/faq.php?q=Q209)).

<p align="center"><img src="docs/screenshots/feed.png" width="600" alt="Ein X-Feed im dunklen Modus: drei normale Posts und dazwischen sechs eingeklappte Posts, jeder nur eine Zeile wie „Bait (94%) hidden“ mit dem Autor und der Schaltfläche Show"></p>

<p align="center"><sub>Das Bild zeigt das echte Skript mit erfundenen Posts, Konten und Werten.</sub></p>

<a id="what-it-hides"></a>

## Was ausgeblendet wird

| Filter | Erkennt | Wie |
|---|---|---|
| **Bait** | Fragen, die nur Antworten sammeln sollen: „Nenne einen …“, „Du wachst 1999 auf …“, „Sei ehrlich: …“ | KI |
| **Promo** | Produktstarts, Preise, Rabattcodes, Webinare, „Jetzt testen“-Links | KI |
| **Politics** | Politik: Wahlen, Politiker, Parteien, Gesetze, Geopolitik, Kriege | KI |
| **Showbiz** | Promi-Klatsch, Filme, Serien, Musik, Streamer, Preisverleihungen | KI |
| **Ad** | Bezahlte Posts („Ad“ und „Boosted“), in jeder Sprache von X | Aus der Seite gelesen, kostenlos |

<a id="features"></a>

## Funktionen

- **Versteht den Sinn, nicht nur Stichwörter:** Das Modell [Jev](https://docs.typesafe.ai) bewertet jeden Post für jeden Filter mit 0 bis 1.
- **Eingeklappt, nicht gelöscht:** **Show** öffnet einen Post, **Hide** klappt ihn wieder ein. Auf Wunsch verschwinden die Posts ganz.
- **Sie bestimmen die Grenze:** Jeder Filter hat einen eigenen Schalter, jeder KI-Filter auch einen Regler. *Score badges* zeigt die Werte aller Posts.
- **Zahl der Follower:** Sie steht bei jedem Post neben dem @Namen. X lädt diese Zahlen ohnehin, deshalb gibt es keine zusätzlichen Anfragen an X.
- **Drei Wege zur KI:** OpenRouter, die API von TypeSafe oder ein eigener Server.
- **Sparsam:** Das Skript speichert die Werte, auch nach dem Neuladen. Bezahlte Anzeigen gehen nie an die KI.
- **Datenschutz:** Der Text des Posts, der Anzeigename und die Art des Häkchens gehen an den Anbieter, den Sie wählen. Ihr Konto und Ihr Surfverhalten werden nicht gesendet.

Die Einstellungen öffnen Sie im Tampermonkey-Menü unter *Settings*. *Pause / resume* schaltet alles aus und wieder ein.

<a id="known-limits"></a>

## Bekannte Einschränkungen

- Die Zahl der Follower stammt aus Daten, die X für die eigene Seite nutzt. Wenn X diese Daten ändert, verschwinden die Zahlen, und das Skript erkennt bezahlte Anzeigen und Ihre eigenen Posts nur noch, wenn X auf Englisch eingestellt ist.
- Die KI-Filter haben wir nur mit englischen Posts getestet.
- Ein neuer Post kann kurz sichtbar sein, bevor seine Bewertung da ist.
- Die KI liest nur den Text, keine Bilder und Videos.

## Weitere Informationen

Anbieter, Einstellungen, Funktionsweise, Kosten, Datenschutz und der Vergleich mit anderen Projekten stehen in der [englischen README](README.md).

## Deinstallation

Löschen Sie *Tolerable X Feed* in der Übersicht von Tampermonkey (*Dashboard*).

## Lizenz

[MIT](LICENSE) © 2026 Nikko Gonzales

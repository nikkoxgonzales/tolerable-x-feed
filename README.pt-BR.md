<div align="center">

<h1><img src="docs/banner.jpg" width="100%" alt="Tolerable X Feed: recolhe iscas, promoções, anúncios, política e fofoca de famosos no X"></h1>

**Recolhe os posts do X que só querem sua resposta, seu dinheiro ou sua indignação.**

[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Español](README.es.md) · **Português (Brasil)**

[![Versão](https://img.shields.io/badge/dynamic/regex?url=https%3A%2F%2Fraw.githubusercontent.com%2Fnikkoxgonzales%2Ftolerable-x-feed%2Fmain%2Ftolerable-x-feed.user.js&search=%40version%5Cs%2B%28%5B%5Cd.%5D%2B%29&replace=%241&label=vers%C3%A3o&color=1D9BF0&style=flat)](https://raw.githubusercontent.com/nikkoxgonzales/tolerable-x-feed/main/tolerable-x-feed.user.js)
[![Última alteração](https://img.shields.io/github/last-commit/nikkoxgonzales/tolerable-x-feed?style=flat&label=atualizado)](https://github.com/nikkoxgonzales/tolerable-x-feed/commits/main)
[![Licença: MIT](https://img.shields.io/github/license/nikkoxgonzales/tolerable-x-feed?style=flat&label=licen%C3%A7a)](LICENSE)
[![Tampermonkey](https://img.shields.io/badge/Tampermonkey-userscript-00485B?style=flat&logo=tampermonkey&logoColor=white)](#install)
[![IA: Jev da TypeSafe](https://img.shields.io/badge/IA-Jev-7C5CFF?style=flat)](https://docs.typesafe.ai)

**5 filtros** · um único script · **cerca de 1 centavo de dólar por 1.000 posts** · **sua própria chave** · **sem telemetria**

[**Instalação**](#install) ·
[O que ele oculta](#what-it-hides) ·
[Recursos](#features) ·
[Limitações](#known-limits) ·
[Todos os detalhes (em inglês)](README.md)

</div>

As configurações do script estão disponíveis apenas em inglês. Correções de falantes nativos são bem-vindas: [abra uma issue](https://github.com/nikkoxgonzales/tolerable-x-feed/issues).

<a id="install"></a>

## Instalação

1. Instale o **[Tampermonkey](https://www.tampermonkey.net/)** (ou o Violentmonkey) no seu navegador. No Chrome e no Edge, ele precisa de uma permissão: clique com o botão direito no ícone, abra o gerenciamento da extensão (*Manage extension*) e ative *Allow User Scripts*.
2. Clique neste botão e depois em **Instalar** na página que se abre:

   [![Instalar o Tolerable X Feed](https://img.shields.io/badge/Instalar-Tolerable%20X%20Feed-1D9BF0?style=for-the-badge&logo=tampermonkey&logoColor=white)](https://raw.githubusercontent.com/nikkoxgonzales/tolerable-x-feed/main/tolerable-x-feed.user.js)

3. Abra [x.com](https://x.com). As configurações aparecem sozinhas. Cole uma [chave do OpenRouter](https://openrouter.ai/settings/keys) (a conta precisa de um pequeno saldo), clique em **Test connection** e depois em **Save**.

O Tampermonkey instala as atualizações sozinho. A opção *Allow User Scripts* não aparece? Ative o modo do desenvolvedor na página de extensões ([ajuda do Tampermonkey, em inglês](https://www.tampermonkey.net/faq.php?q=Q209)).

<p align="center"><img src="docs/screenshots/feed.png" width="600" alt="Um feed do X no modo escuro: três posts normais e, entre eles, seis posts recolhidos em uma única linha, como “Bait (94%) hidden”, com o autor e um botão Show"></p>

<p align="center"><sub>A imagem mostra o script real com posts, contas e pontuações inventadas.</sub></p>

<a id="what-it-hides"></a>

## O que ele oculta

| Filtro | Detecta | Como |
|---|---|---|
| **Bait** | Perguntas que só querem respostas: “Cite um…”, “Você acorda em 1999…”, “Seja sincero:…” | IA |
| **Promo** | Lançamentos, preços, cupons de desconto, webinars, links de “experimente agora” | IA |
| **Politics** | Política: eleições, políticos, partidos, leis, geopolítica, guerras | IA |
| **Showbiz** | Fofoca de famosos, filmes, séries, música, streamers, premiações | IA |
| **Ad** | Posts pagos (“Ad” e “Boosted”), em todos os idiomas do X | Lido da página, grátis |

<a id="features"></a>

## Recursos

- **Entende o sentido, não só palavras-chave:** o modelo [Jev](https://docs.typesafe.ai) dá a cada post uma pontuação de 0 a 1 para cada filtro.
- **Recolhidos, não apagados:** **Show** abre um post e **Hide** o recolhe de novo. Se preferir, os posts somem por completo.
- **Você define o limite:** cada filtro tem seu próprio botão liga/desliga, e cada filtro de IA também tem um controle deslizante. *Score badges* mostra as pontuações de todos os posts.
- **Número de seguidores:** aparece em cada post, ao lado do @usuário. O X já carrega esses números, então não há solicitações extras ao X.
- **Três formas de usar a IA:** OpenRouter, a API da TypeSafe ou um servidor seu.
- **Gasta pouco:** as pontuações ficam salvas, mesmo depois de recarregar a página. Anúncios pagos nunca vão para a IA.
- **Privacidade:** o texto do post, o nome de exibição do autor e o tipo de verificação são enviados ao provedor que você escolher. Sua conta e sua navegação não são enviadas.

Abra as configurações no menu do Tampermonkey, em *Settings*. *Pause / resume* desliga e liga tudo.

<a id="known-limits"></a>

## Limitações conhecidas

- O número de seguidores vem de dados que o X usa na própria página. Se o X mudar esses dados, os números somem, e o script só reconhece os anúncios pagos e os seus próprios posts quando o X está em inglês.
- Só testamos os filtros de IA com posts em inglês.
- Um post novo pode aparecer por um instante antes de a pontuação chegar.
- A IA lê apenas o texto, não as imagens nem os vídeos.

## Mais informações

Os provedores, as configurações, o funcionamento, os custos, a privacidade e a comparação com outros projetos estão no [README em inglês](README.md).

## Desinstalação

Exclua o *Tolerable X Feed* no painel do Tampermonkey (*Dashboard*).

## Licença

[MIT](LICENSE) © 2026 Nikko Gonzales

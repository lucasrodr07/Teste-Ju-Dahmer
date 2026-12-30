# Ju Dahmer Ateliê — Loja Oficial

Loja online oficial do **Ju Dahmer Ateliê**, projetada exclusivamente para a experiência das clientes — catálogo aquamórfico imediato no celular e desktop, campanha personalizável, seleção de peças e pedido direto pelo WhatsApp `(41) 98836-7660`.

- **Loja oficial (clientes):** https://lucasrodr07.github.io/Teste-Ju-Dahmer/
- **Painel de cadastro separado (dono da loja):** https://lucasrodr07.github.io/ju-dahmer-cadastro/
- **Repositório de dados e cadastro:** https://github.com/lucasrodr07/ju-dahmer-cadastro

---

## Arquitetura separada em 2 repositórios

1. **`Teste-Ju-Dahmer` (este repositório)** — Apenas a vitrine para clientes:
   - Identidade autoral aquamórfica (*Orvalho & Cordão*) com botões 100% sólidos (sem degradê).
   - Catálogo imediato logo ao abrir no celular (`390×844`) e desktop (`1440×900`), com busca, filtros por estilo/preço, ordenação, modal ampliado, seleção de peças e pedido pré-preenchido no WhatsApp.
   - Consome automaticamente `produtos.json`, `campanha.json` e `config.json` do repositório público `lucasrodr07/ju-dahmer-cadastro`, mantendo espelho local (`data/` e `fallback-data.js`) caso a rede falhe.
   - Aceita prévia rápida de campanha via URL, por exemplo `?campanha=natal` ou `?campanha=dia-dos-namorados`.

2. **`ju-dahmer-cadastro` (cadastrador separado + banco de dados)** — Ferramenta própria da loja publicada em https://lucasrodr07.github.io/ju-dahmer-cadastro/:
   - Cadastro guiado em 3 passos (**1 Foto → 2 Dados → 3 Pronto**) com conversor automático `3:4` (WebP + JPG), prévia ao vivo do card, lista **Minhas peças** e personalizador de **Campanha**.
   - Bloco **Avançado** recolhido com SKU automático (`JD-027`), JSON pronto e arquivos para atualizar o repositório.

---

## Como atualizar produtos, fotos ou campanha

1. Acesse o cadastrador separado em **https://lucasrodr07.github.io/ju-dahmer-cadastro/** no celular ou computador.
2. Cadastre ou edite peças (ou troque o tema na aba **Campanha**) e baixe os arquivos prontos (`produtos.json`, `campanha.json` e/ou a foto otimizada).
3. Suba os arquivos na branch `main` de **https://github.com/lucasrodr07/ju-dahmer-cadastro**.
4. A loja oficial reflete automaticamente as mudanças sem precisar editar o código de `Teste-Ju-Dahmer`.

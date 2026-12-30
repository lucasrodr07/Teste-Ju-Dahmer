# Ju Dahmer Ateliê — Catálogo, Cadastrador & Conversor de Imagem

Catálogo editorial mobile-first da **Ju Dahmer Ateliê**, publicado no GitHub Pages:

- **Catálogo da loja:** https://lucasrodr07.github.io/Teste-Ju-Dahmer/
- **Cadastrador + Conversor de Imagem + Gerador de Código:** https://lucasrodr07.github.io/Teste-Ju-Dahmer/?cadastro=1
- **Personalizar Campanha (6 presets):** https://lucasrodr07.github.io/Teste-Ju-Dahmer/?studio=1
- **Repositório de cadastro (banco de dados JSON):** https://github.com/lucasrodr07/ju-dahmer-cadastro

---

## O que tem dentro do site

1. **Catálogo imediato no celular e desktop**: produtos visíveis logo ao abrir (sem hero gigante), busca por nome ou código (`JD-001`..`JD-026`), filtros por estilo e faixa de valor, modal ampliável com zoom e pedido direto no WhatsApp (`41988367660`).
2. **Área da Loja / Cadastrador** (botão **Cadastrar produto** no topo ou `?cadastro=1`):
   - Cadastro completo: código/SKU automático (`JD-027` em diante), nome, preço, categoria, descrição, destaque e status ativo/oculto.
   - Lista com todos os produtos cadastrados para **Editar**, **Duplicar** ou **Excluir**.
   - Salva rascunho automático no aparelho (`localStorage`) para testar no catálogo antes de publicar.
3. **Conversor de Imagem 3:4 integrado**:
   - Envie foto direto do celular (`JPG`, `PNG`, `WebP`, `JFIF` e `HEIC` quando suportado pelo navegador).
   - Recorte e enquadre em **3:4** (zoom + arrastar ou controles horizontal/vertical), redimensione (`600×800`, `900×1200` ou `1200×1600`) e converta em **WebP e JPG otimizados** mostrando o peso antes/depois.
   - Baixe o arquivo já nomeado no padrão correto para a pasta `imagens/` de `ju-dahmer-cadastro`.
4. **Gerador de Código (SKU + JSON)**:
   - Gera automaticamente o SKU (`JD-027`) e o bloco JSON pronto para colar, com botões **Copiar código**, **Copiar produtos.json**, **Baixar produtos.json** e **Baixar imagem**.
5. **Campanhas personalizáveis (6 presets)**:
   - `dia-das-maes`, `dia-dos-namorados`, `natal`, `aniversario`, `colecao-nova` e `perene`.

---

## Como publicar um produto novo (3 passos pelo celular)

1. Abra o **Cadastrador** pelo botão **Cadastrar** no topo (ou em `?cadastro=1`).
2. Envie a foto no **Conversor de imagem (3:4)**, ajuste o enquadramento e toque em **Baixar WebP** (ou **Baixar JPG**).
3. Preencha nome e preço, toque em **Salvar no rascunho** e depois em **Baixar produtos.json** (ou **Copiar código**).
4. No repositório [`lucasrodr07/ju-dahmer-cadastro`](https://github.com/lucasrodr07/ju-dahmer-cadastro):
   - Suba a imagem baixada na pasta `imagens/`.
   - Atualize `produtos.json` e faça commit na branch `main`.

> **Segurança (Fallback automático):** o site consome os JSONs públicos de `lucasrodr07/ju-dahmer-cadastro`, mas mantém um espelho local idêntico (`data/*.json` + `fallback-data.js`) caso o GitHub esteja temporariamente inacessível (testável via `?fallback=1`).

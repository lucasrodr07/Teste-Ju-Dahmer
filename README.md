# Ju Dahmer Ateliê — Loja Editorial

Catálogo editorial da **Ju Dahmer Ateliê**, publicado no GitHub Pages em:
**https://lucasrodr07.github.io/Teste-Ju-Dahmer/**

---

## Como funciona a arquitetura (Site + Repositório de Cadastro)

O site separa **visual/código** de **dados da loja**:

- **Este repositório (`lucasrodr07/Teste-Ju-Dahmer`)**: contém o design editorial, as fotos originais da coleção (`imagem 1.jfif` a `imagem 26.jfif`, `logo.png`), miniaturas WebP otimizadas e o espelho local de segurança (`data/*.json` + `fallback-data.js`).
- **Repositório de cadastro (`lucasrodr07/ju-dahmer-cadastro`)**: funciona como o **banco de dados público** (`produtos.json`, `campanha.json` e `config.json`). Ao abrir o site, o catálogo busca automaticamente os arquivos mais recentes de:
  `https://raw.githubusercontent.com/lucasrodr07/ju-dahmer-cadastro/main/`
- **Fallback automático**: se o fetch remoto falhar ou estiver indisponível, o site carrega imediatamente o espelho local idêntico sem erro e sem interromper a navegação. (Para testar o modo fallback diretamente, abra `?fallback=1`).

---

## Como cadastrar/editar produtos e preços

Você **não precisa mexer no código deste repositório**:

1. Acesse o repositório **[`lucasrodr07/ju-dahmer-cadastro`](https://github.com/lucasrodr07/ju-dahmer-cadastro)**.
2. Edite **`produtos.json`** para alterar nome, preço, categoria ou remover peças.
3. Para **novas peças**, suba a foto em `ju-dahmer-cadastro/imagens/` (ex.: `imagens/colar-novo.jpg`) e adicione o item em `produtos.json` apontando para `"imagem": "imagens/colar-novo.jpg"`.
4. Faça commit na `main`. O site lerá os dados atualizados automaticamente.

> Para alterar o número de WhatsApp (`41988367660`) ou a mensagem padrão, edite **`config.json`** no repositório `ju-dahmer-cadastro`.

---

## Como trocar ou personalizar a campanha

O site conta com **6 presets prontos de campanha**, alterando títulos, subtítulos, cor sólida de destaque, peças em destaque no hero, texto editorial e frase de fechamento — **sem tocar no código do catálogo**:

| Preset (`campanhaAtiva`) | Campanha |
| --- | --- |
| `"dia-das-maes"` | Dia das Mães *(padrão)* |
| `"dia-dos-namorados"` | Dia dos Namorados |
| `"natal"` | Natal |
| `"aniversario"` | Aniversário / Presente |
| `"colecao-nova"` | Coleção Nova |
| `"perene"` | Sem campanha / Perene |

### Passo a passo rápido
1. **Prévia ao vivo no próprio site**: clique em **Personalizar campanha** no rodapé da loja (ou abra `https://lucasrodr07.github.io/Teste-Ju-Dahmer/?studio=1`).
2. Teste os 6 presets, ajuste textos, cor sólida ou peça principal em destaque se desejar, e clique em **Copiar JSON** ou **Baixar JSON**.
3. Cole/substitua o conteúdo em **`campanha.json`** no repositório [`lucasrodr07/ju-dahmer-cadastro`](https://github.com/lucasrodr07/ju-dahmer-cadastro) e faça commit na `main`.

> **Prévia por link:** você também pode abrir qualquer preset diretamente pela URL, por exemplo:
> - `?campanha=dia-dos-namorados`
> - `?campanha=natal`
> - `?campanha=aniversario`
> - `?campanha=colecao-nova`
> - `?campanha=perene`

---

## Publicação

Publicado via **GitHub Pages** direto da branch `main` (pasta raiz `/`), sem etapa de build necessária.

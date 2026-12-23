# Desapego nômade

Aprendendo a viver com menos.

Site de desapego do Carlos e da Gi, publicado no GitHub Pages.

## Como funciona

- `data/itens.json`: a lista de itens. Item vendido sai da lista.
- `fotos/<id-do-item>/`: as fotos de cada item.
- `data/config.json`: título, avisos e o WhatsApp de cada dono.
- A cada push na `main`, o GitHub Actions roda `node scripts/build.mjs` e publica a pasta `_site`, com uma página por item (`/itens/<id>/`) e os metadados de compartilhamento.

## Formato de um item

```json
{
  "id": "poltrona-de-leitura",
  "nome": "Poltrona de leitura",
  "preco": 350,
  "condicao": "marcas de uso",
  "dono": "carlos",
  "etiquetas": ["sala", "móveis"],
  "descricao": "Texto livre.",
  "medidas": "80 x 90 x 100 cm",
  "fotos": ["fotos/poltrona-de-leitura/1.jpg"],
  "referencia": "https://link-do-produto-novo",
  "reservado": false,
  "adicionado": "2026-12-22"
}
```

- `dono`: `carlos` ou `gi`. O item mostra um botão só, para o dono.
- `reservado`: `true` mostra o carimbo de reservado.
- `medidas`, `descricao` e `referencia` são opcionais. `referencia` mostra o link "ver o produto novo na loja", sem o preço da loja.
- `doacao: true` marca o item como doação: no lugar do preço aparece "Doação", e a mensagem do WhatsApp fala em doação, sem valor. `preco` pode ficar de fora.
- `precoNovo` (número) é opcional e mostra "Preço novo aproximado para referência: R$ X" abaixo do preço. Use o preço normal, nunca o de promoção. `precoNovoRotulo` troca esse texto quando a referência é outro produto.

Para testar localmente: `node scripts/build.mjs` e abrir `_site/index.html`.

# Favoritos — app instalável (PWA)

Casca do app. Nenhum dado fica aqui: tudo vem da planilha, pela API do Apps Script, com chave de acesso.

Arquivos: index.html (app), manifest.webmanifest (instalação), sw.js (abre offline), icon-192.png / icon-512.png.

Como publicar: subir esta pasta em qualquer hospedagem estática (GitHub Pages, Netlify, Cloudflare Pages).
Link para quem vai usar: <endereço>/#k=<chave>  — a chave fica salva no aparelho.
Para trocar a chave: rodar apiGerarChave() no Apps Script e mandar um link novo.

## Pasta novo/ (demonstração do app novo)

Endereço: <endereço>/novo/ — abre sem chave. É um retrato parado dos dados, só para mostrar o app novo. Não serve para apostar: não atualiza sozinho e não traz banca nem apostas de ninguém. O app da raiz continua igual.

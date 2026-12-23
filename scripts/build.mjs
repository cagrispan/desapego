// Gera o site estatico em _site/ a partir de data/config.json e data/itens.json.
// Uso: node scripts/build.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const saida = join(raiz, '_site');
const config = JSON.parse(readFileSync(join(raiz, 'data/config.json'), 'utf8'));
const itensBrutos = JSON.parse(readFileSync(join(raiz, 'data/itens.json'), 'utf8'));
const siteUrl = (process.env.SITE_URL || config.siteUrl).replace(/\/?$/, '/');
const versao = (process.env.GITHUB_SHA || String(Date.now())).slice(0, 8); // evita cache velho de CSS e JS

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reais = (n) => 'R$ ' + Number(n).toLocaleString('pt-BR', { minimumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2, maximumFractionDigits: 2 });
const valorDe = (it) => (it.doacao ? 'Doação' : reais(it.preco));

// Validacao basica, para um erro no JSON nao publicar um site quebrado
const ids = new Set();
const itens = itensBrutos.map((it, i) => {
  const onde = `item ${i + 1} (${it.id || 'sem id'})`;
  if (!it.id || !/^[a-z0-9-]+$/.test(it.id)) throw new Error(`${onde}: id deve ter so letras minusculas, numeros e hifen`);
  if (ids.has(it.id)) throw new Error(`${onde}: id repetido`);
  ids.add(it.id);
  if (!it.nome) throw new Error(`${onde}: falta nome`);
  if (!it.doacao && typeof it.preco !== 'number') throw new Error(`${onde}: preco deve ser numero`);
  if (!config.donos[it.dono]) throw new Error(`${onde}: dono deve ser um de ${Object.keys(config.donos).join(', ')}`);
  for (const f of it.fotos || []) if (!existsSync(join(raiz, f))) throw new Error(`${onde}: foto nao encontrada: ${f}`);
  if (it.precoNovo !== undefined && typeof it.precoNovo !== 'number') throw new Error(`${onde}: precoNovo deve ser numero`);
  if (it.referencia && !/^https:\/\/[^\s"<>]+$/.test(it.referencia)) throw new Error(`${onde}: referencia deve ser um link https`);
  return { etiquetas: [], fotos: [], descricao: '', condicao: '', reservado: false, ...it };
});

const icone = {
  busca: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  voltar: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
  compartilhar: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v13M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>',
  zap: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z"/></svg>',
  pino: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  foto: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/></svg>',
};

const avisoTopo = `<div class="aviso">${esc(config.aviso)}</div>
<script>(function(){var a=document.querySelector('.aviso');function m(){document.documentElement.style.setProperty('--aviso-h',a.offsetHeight+'px')}m();addEventListener('resize',m)})()</script>`;
const caixaRetirada = (classe = '') => `<p class="retirada ${classe}">${icone.pino}<span>${esc(config.avisoLongo)}</span></p>`;

function cabecaHtml({ titulo, descricao, url, imagem, base }) {
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${esc(config.titulo)}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(imagem)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(titulo)}">
<meta name="twitter:description" content="${esc(descricao)}">
<meta name="twitter:image" content="${esc(imagem)}">
<meta name="theme-color" content="#D6B48A">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%23D6B48A'/%3E%3Crect x='6' y='10' width='20' height='16' fill='none' stroke='%232B1D10' stroke-width='2.5'/%3E%3Cpath d='M6 14h20M16 10v4' stroke='%232B1D10' stroke-width='2.5'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;700;900&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${base}assets/style.css?v=${versao}">
</head>
<body>
`;
}

function cardHtml(it) {
  const dono = config.donos[it.dono];
  const thumb = it.fotos[0]
    ? `<img class="thumb" src="${esc(it.fotos[0])}" alt="" loading="lazy" width="92" height="92">`
    : `<span class="thumb" style="display:flex;align-items:center;justify-content:center">${icone.foto}</span>`;
  const busca = [it.nome, it.descricao, it.condicao, dono.nome, ...it.etiquetas].join(' ');
  return `<li data-busca="${esc(busca)}" data-etiquetas="${esc(it.etiquetas.join(' '))}" data-preco="${it.doacao ? 0 : it.preco}" data-data="${esc(it.adicionado || '')}">
<a class="card" href="itens/${it.id}/">${thumb}<span class="info"><span class="nome">${esc(it.nome)}</span><span class="cond">${esc(it.condicao)}</span><span class="preco">${esc(valorDe(it))}</span></span>${it.reservado ? '<span class="carimbo">RESERVADO</span>' : ''}</a>
<button type="button" class="btn-card" data-compartilhar="${esc(siteUrl + 'itens/' + it.id + '/')}" data-titulo="${esc(it.doacao ? it.nome + ' (doação)' : it.nome + ' por ' + reais(it.preco))}" aria-label="Compartilhar ${esc(it.nome)}">${icone.compartilhar}</button>
</li>`;
}

function paginaInicial() {
  const todas = [...new Set(itens.flatMap((it) => it.etiquetas))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const ordenados = [...itens].sort((a, b) => String(b.adicionado || '').localeCompare(String(a.adicionado || '')));
  const conteudo = itens.length
    ? `<div class="ferramentas">
  <label for="busca" class="sr">Buscar itens</label>
  <div class="busca">${icone.busca}<input id="busca" type="search" placeholder="buscar na caixa..." autocomplete="off"></div>
  ${todas.length ? `<div class="etiquetas" role="group" aria-label="Filtrar por etiqueta">${todas.map((e) => `<button type="button" data-etiqueta="${esc(e)}" aria-pressed="false">${esc(e)}</button>`).join('')}</div>` : ''}
</div>
<div class="barra"><span id="contagem" aria-live="polite"></span><label>ordem <select id="ordem"><option value="recentes">mais recentes</option><option value="menor">menor preço</option><option value="maior">maior preço</option></select></label></div>
<ul class="lista" id="lista">
${ordenados.map(cardHtml).join('\n')}
</ul>
<p class="vazio" id="nada" hidden><strong>Nada por aqui</strong>Nenhum item com essa busca. Tente outra palavra ou limpe a etiqueta.</p>`
    : `<p class="vazio"><strong>A caixa está sendo arrumada</strong>Os primeiros itens chegam em breve. Volte daqui a pouco.</p>`;

  return cabecaHtml({ titulo: `${config.titulo}: ${config.subtitulo.toLowerCase()}`, descricao: config.descricao, url: siteUrl, imagem: siteUrl + 'assets/og-site.jpg', base: '' }) +
`${avisoTopo}
<main class="wrap">
<header class="topo">
  <figure class="polaroid" style="margin:0"><img src="assets/capa.jpg?v=${versao}" alt="Carlos e Gi na praia ao pôr do sol" width="960" height="720"><figcaption>${esc(config.legendaFoto)}</figcaption></figure>
  <h1>Desapego<br>nômade</h1>
  <p class="subtitulo">${esc(config.subtitulo)}</p>
  <p>${esc(config.apresentacao)}</p>
  <button type="button" class="btn-borda btn-site" data-compartilhar="${esc(siteUrl)}" data-titulo="${esc(config.titulo)}">${icone.compartilhar}compartilhar o site</button>
  ${caixaRetirada()}
</header>
${conteudo}
<footer class="rodape">${esc(config.avisoLongo)}<br>Item vendido sai do site.</footer>
</main>
${itens.length ? '<script src="assets/app.js?v=${versao}"></script>' : ''}
<script src="assets/compartilhar.js?v=${versao}"></script>
</body>
</html>
`;
}

function paginaItem(it) {
  const dono = config.donos[it.dono];
  const url = `${siteUrl}itens/${it.id}/`;
  const titulo = `${it.doacao ? it.nome + ' (doação)' : it.nome + ' por ' + reais(it.preco)}${it.reservado ? ' (reservado)' : ''}`;
  const cond = it.condicao ? it.condicao.charAt(0).toUpperCase() + it.condicao.slice(1) : '';
  const descricao = [cond, config.aviso].filter(Boolean).join('. ').replace(/\.\./g, '.');
  const imagem = it.fotos[0] ? siteUrl + it.fotos[0] : siteUrl + 'assets/og-site.jpg';
  const msg = it.doacao
    ? `Oi, ${dono.nome}! Vi no Desapego nômade e tenho interesse na doação de: ${it.nome}. ${url}`
    : `Oi, ${dono.nome}! Vi no Desapego nômade e tenho interesse em: ${it.nome} (${reais(it.preco)}). ${url}`;
  const zap = `https://wa.me/${dono.whatsapp}?text=${encodeURIComponent(msg)}`;
  const fotos = it.fotos.map((f) => '../../' + f);
  const galeria = fotos.length
    ? `<img class="principal" id="principal" src="${esc(fotos[0])}" alt="${esc(it.nome)}, foto 1 de ${fotos.length}">
${fotos.length > 1 ? `<div class="miniaturas">${fotos.map((f, i) => `<button type="button" data-src="${esc(f)}" data-alt="${esc(it.nome)}, foto ${i + 1} de ${fotos.length}" aria-label="Ver foto ${i + 1}"${i === 0 ? ' aria-current="true"' : ''}><img src="${esc(f)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}`
    : `<div class="principal" style="display:flex;align-items:center;justify-content:center">${icone.foto}</div>`;
  const linhas = [
    ['condição', it.condicao],
    ['medidas', it.medidas],
    ['retirada', 'pessoalmente, em Curitiba'],
  ].filter(([, v]) => v);

  return cabecaHtml({ titulo: `${titulo} | ${config.titulo}`, descricao, url, imagem, base: '../../' }) +
`${avisoTopo}
<main class="wrap">
<nav class="topo-item"><a href="../../">${icone.voltar}voltar à caixa</a><button type="button" class="btn-borda" data-compartilhar="${esc(url)}" data-titulo="${esc(titulo)}">${icone.compartilhar}compartilhar</button></nav>
<div class="galeria">${galeria}${it.reservado ? '<span class="carimbo">RESERVADO</span>' : ''}</div>
<article class="ficha">
  <div class="cabeca"><span>${dono.artigo === 'a' ? 'da' : 'do'} ${esc(dono.nome)}</span><span>${esc(it.etiquetas.join(' / '))}</span></div>
  <h1>${esc(it.nome)}</h1>
  <span class="valor">${esc(valorDe(it))}</span>
  ${!it.doacao && typeof it.precoNovo === 'number' ? `<p class="preco-novo">${esc(it.precoNovoRotulo || 'Preço novo aproximado para referência')}: ${reais(it.precoNovo)}</p>` : ''}
  <dl>${linhas.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  ${it.descricao ? `<p class="descricao">${esc(it.descricao)}</p>` : ''}
  ${it.referencia ? `<a class="referencia" href="${esc(it.referencia)}" target="_blank" rel="noopener noreferrer">ver o produto novo na loja ↗</a>` : ''}
</article>
<div class="contato">
  ${it.reservado ? `<p class="nota"><strong>Este item está reservado.</strong> Se a reserva cair, ele volta a ficar disponível. Dá para chamar ${dono.artigo} ${esc(dono.nome)} para entrar na fila.</p>` : ''}
  <a class="btn-zap" href="${esc(zap)}" target="_blank" rel="noopener">${icone.zap}Falar com ${dono.artigo} ${esc(dono.nome)}</a>
  <p class="nota">Quem negocia este item é ${dono.artigo} ${esc(dono.nome)}. O WhatsApp abre com o nome do item e o link já escritos.</p>
  <button type="button" class="btn-borda btn-largo" data-compartilhar="${esc(url)}" data-titulo="${esc(titulo)}">${icone.compartilhar}compartilhar este item</button>
</div>
${caixaRetirada('retirada-item')}
<footer class="rodape">${esc(config.avisoLongo)}</footer>
</main>
<script src="../../assets/item.js?v=${versao}"></script>
<script src="../../assets/compartilhar.js?v=${versao}"></script>
</body>
</html>
`;
}

// Monta _site
rmSync(saida, { recursive: true, force: true });
mkdirSync(saida, { recursive: true });
cpSync(join(raiz, 'assets'), join(saida, 'assets'), { recursive: true });
if (existsSync(join(raiz, 'fotos'))) cpSync(join(raiz, 'fotos'), join(saida, 'fotos'), { recursive: true });
writeFileSync(join(saida, '.nojekyll'), '');
writeFileSync(join(saida, 'index.html'), paginaInicial());
for (const it of itens) {
  const dir = join(saida, 'itens', it.id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), paginaItem(it));
}
writeFileSync(join(saida, '404.html'), cabecaHtml({ titulo: `Não encontrado | ${config.titulo}`, descricao: config.descricao, url: siteUrl, imagem: siteUrl + 'assets/og-site.jpg', base: `${new URL(siteUrl).pathname}` }) +
`${avisoTopo}
<main class="wrap"><p class="vazio" style="margin-top:40px"><strong>Esse item saiu da caixa</strong>Provavelmente já foi vendido. <a href="${esc(new URL(siteUrl).pathname)}">Ver o que ainda tem</a>.</p></main>
</body>
</html>
`);
console.log(`Site gerado em _site/ com ${itens.length} item(ns). Endereço: ${siteUrl}`);

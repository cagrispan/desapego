// Busca, filtro por etiqueta e ordenacao da lista (pagina inicial)
(function () {
  var lista = document.getElementById('lista');
  if (!lista) return;
  var itens = Array.prototype.slice.call(lista.children);
  var busca = document.getElementById('busca');
  var ordem = document.getElementById('ordem');
  var contagem = document.getElementById('contagem');
  var nada = document.getElementById('nada');
  var botoes = Array.prototype.slice.call(document.querySelectorAll('[data-etiqueta]'));
  var params = new URLSearchParams(location.search);
  var etiqueta = params.get('etiqueta') || '';
  if (params.get('q')) busca.value = params.get('q');

  function normal(s) {
    return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function atualizar() {
    var termos = normal(busca.value).split(/\s+/).filter(Boolean);
    var visiveis = 0;
    itens.forEach(function (li) {
      var texto = normal(li.getAttribute('data-busca'));
      var tags = (li.getAttribute('data-etiquetas') || '').split(' ');
      var ok = termos.every(function (t) { return texto.indexOf(t) !== -1; }) &&
        (!etiqueta || tags.indexOf(etiqueta) !== -1);
      li.hidden = !ok;
      if (ok) visiveis++;
    });
    botoes.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-etiqueta') === etiqueta)); });
    contagem.textContent = (visiveis < 10 ? '0' : '') + visiveis + (visiveis === 1 ? ' item' : ' itens');
    nada.hidden = visiveis !== 0;
    var url = new URL(location.href);
    if (etiqueta) url.searchParams.set('etiqueta', etiqueta); else url.searchParams.delete('etiqueta');
    if (busca.value) url.searchParams.set('q', busca.value); else url.searchParams.delete('q');
    history.replaceState(null, '', url);
  }

  function ordenar() {
    var modo = ordem.value;
    itens.sort(function (a, b) {
      var pa = Number(a.getAttribute('data-preco')), pb = Number(b.getAttribute('data-preco'));
      if (modo === 'menor') return pa - pb;
      if (modo === 'maior') return pb - pa;
      return (b.getAttribute('data-data') || '').localeCompare(a.getAttribute('data-data') || '');
    });
    itens.forEach(function (li) { lista.appendChild(li); });
  }

  busca.addEventListener('input', atualizar);
  ordem.addEventListener('change', ordenar);
  botoes.forEach(function (b) {
    b.addEventListener('click', function () {
      var e = b.getAttribute('data-etiqueta');
      etiqueta = etiqueta === e ? '' : e;
      atualizar();
    });
  });
  atualizar();
})();

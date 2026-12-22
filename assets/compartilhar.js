// Botoes de compartilhar: folha nativa no celular, senao copia o link
(function () {
  var aviso = document.createElement('div');
  aviso.className = 'toast';
  aviso.setAttribute('role', 'status');
  document.body.appendChild(aviso);
  var tempo;
  function mostrar(t) {
    aviso.textContent = t;
    aviso.classList.add('ver');
    clearTimeout(tempo);
    tempo = setTimeout(function () { aviso.classList.remove('ver'); }, 2200);
  }
  function copiar(url) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(url).then(function () { mostrar('Link copiado'); }, function () { prompt('Copie o link:', url); });
    } else {
      prompt('Copie o link:', url);
    }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-compartilhar]');
    if (!b) return;
    e.preventDefault();
    var dados = { title: b.getAttribute('data-titulo') || document.title, url: b.getAttribute('data-compartilhar') };
    if (navigator.share) {
      navigator.share(dados).catch(function (err) { if (err && err.name !== 'AbortError') copiar(dados.url); });
    } else {
      copiar(dados.url);
    }
  });
})();

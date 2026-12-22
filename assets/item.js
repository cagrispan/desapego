// Galeria de fotos e botao de compartilhar (pagina do item)
(function () {
  var principal = document.getElementById('principal');
  Array.prototype.forEach.call(document.querySelectorAll('.miniaturas button'), function (b, _, todos) {
    b.addEventListener('click', function () {
      principal.src = b.getAttribute('data-src');
      principal.alt = b.getAttribute('data-alt');
      Array.prototype.forEach.call(document.querySelectorAll('.miniaturas button'), function (x) { x.removeAttribute('aria-current'); });
      b.setAttribute('aria-current', 'true');
    });
  });
  var botao = document.getElementById('compartilhar');
  var aviso = document.getElementById('copiado');
  if (!botao) return;
  botao.addEventListener('click', function () {
    var dados = { title: botao.getAttribute('data-titulo'), url: botao.getAttribute('data-url') };
    if (navigator.share) {
      navigator.share(dados).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(dados.url).then(function () { aviso.textContent = 'Link copiado.'; });
    } else {
      prompt('Copie o link:', dados.url);
    }
  });
})();

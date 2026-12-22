// Galeria de fotos (pagina do item)
(function () {
  var principal = document.getElementById('principal');
  var botoes = document.querySelectorAll('.miniaturas button');
  Array.prototype.forEach.call(botoes, function (b) {
    b.addEventListener('click', function () {
      principal.src = b.getAttribute('data-src');
      principal.alt = b.getAttribute('data-alt');
      Array.prototype.forEach.call(botoes, function (x) { x.removeAttribute('aria-current'); });
      b.setAttribute('aria-current', 'true');
    });
  });
})();

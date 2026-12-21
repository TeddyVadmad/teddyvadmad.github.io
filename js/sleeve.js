// Slides the record out on load, builds the email link, and prints the CV.
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  window.addEventListener('load', function () {
    requestAnimationFrame(function () { root.classList.add('loaded'); });
  });

  // Email is assembled here so it isn't sitting in the HTML for spam bots.
  document.querySelectorAll('.js-mail').forEach(function (a) {
    var addr = a.dataset.u + '@' + a.dataset.d;
    a.href = 'mailto:' + addr;
    a.textContent = addr;
  });

  document.querySelectorAll('.js-print').forEach(function (b) {
    b.addEventListener('click', function () { window.print(); });
  });
})();

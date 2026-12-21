// Fills "The crate" from data/discogs.json, which a scheduled GitHub Action
// refreshes from Discogs (see .github/workflows/discogs-sync.yml).
(function () {
  var grid = document.getElementById('crate-grid');
  if (!grid) return;
  var meta = document.getElementById('crate-meta');
  var empty = document.getElementById('crate-empty');
  var more = document.getElementById('crate-more');
  var SHOW = 24;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  fetch('data/discogs.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      var releases = (data.releases || []).slice(0, SHOW);
      if (!releases.length) return;
      empty.hidden = true;

      releases.forEach(function (rel) {
        var li = el('li');
        var a = el('a');
        a.href = rel.url;
        a.target = '_blank';
        a.rel = 'noopener';
        var cover = el('div', 'crate-cover');
        if (rel.cover) {
          var img = new Image();
          img.loading = 'lazy';
          img.alt = rel.artist + ', ' + rel.title;
          img.src = rel.cover;
          img.onerror = function () { cover.classList.add('no-art'); img.remove(); };
          cover.appendChild(img);
        } else {
          cover.classList.add('no-art');
        }
        a.appendChild(cover);
        a.appendChild(el('p', 'crate-artist', rel.artist));
        a.appendChild(el('p', 'crate-title', rel.title));
        a.appendChild(el('p', 'crate-year', [rel.year || null, rel.format || null].filter(Boolean).join(' · ')));
        li.appendChild(a);
        grid.appendChild(li);
      });

      var when = data.updated ? new Date(data.updated).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
      meta.textContent = 'Latest ' + releases.length + ' of ' + data.total + ' records in my collection' + (when ? ' · synced from Discogs ' + when : '');
      if (data.username) {
        more.href = 'https://www.discogs.com/user/' + encodeURIComponent(data.username) + '/collection';
        more.hidden = false;
      }
    })
    .catch(function () { /* keep the "being filled" message */ });
})();

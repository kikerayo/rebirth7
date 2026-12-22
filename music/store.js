// Rebirth Music: free music from the Internet Archive, inside Windows Media Player 12. Plain old JavaScript: the player uses Internet Explorer's engine.
(function () {
  var es = /^es/i.test(navigator.userLanguage || navigator.language || '') || /[?&](user)?locale=0?c0a/i.test(location.search);
  function T(a, b) { return es ? b : a; }
  function $(i) { return document.getElementById(i); }
  function el(tag, cls, text, to) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.appendChild(document.createTextNode(text)); if (to) to.appendChild(e); return e; }
  function one(v) { return v && v.join ? v.join(', ') : v == null ? '' : String(v); }
  var A = 'https://archive.org/', GENRES = [['', 'Popular', 'Popular'], ['ambient', 'Ambient', 'Ambient'], ['electronic', 'Electronic', 'Electrónica'], ['chiptune', 'Chiptune', 'Chiptune'], ['techno', 'Techno', 'Techno'], ['hip hop', 'Hip hop', 'Hip hop'], ['rock', 'Rock', 'Rock'], ['jazz', 'Jazz', 'Jazz'], ['folk', 'Folk', 'Folk'], ['classical', 'Classical', 'Clásica']];
  var turn = 0, m = $('m');
  function get(url, ok) {
    var my = ++turn, x = new XMLHttpRequest(); m.innerHTML = ''; el('div', 'msg', T('Loading...', 'Cargando...'), m);
    function bad() { if (my !== turn) return; m.innerHTML = ''; el('div', 'msg', T('The Internet Archive isn\'t answering. Check your internet and try again.', 'Internet Archive no responde. Revisa tu internet y prueba otra vez.'), m); }
    x.open('GET', url, true); x.timeout = 25000; x.onerror = x.ontimeout = bad;
    x.onload = function () { if (my !== turn) return; var d; try { d = JSON.parse(x.responseText); } catch (e) { return bad(); } m.innerHTML = ''; ok(d); };
    x.send();
  }
  // only albums whose license lets everyone share them
  function list(genre, words, page) {
    var q = 'collection:netlabels AND mediatype:audio AND licenseurl:*creativecommons.org*';
    if (genre) q += ' AND subject:"' + genre + '"';
    if (words) q += ' AND (' + words.replace(/[^\w\u00c0-\u024f ]+/g, ' ').replace(/\b(AND|OR|NOT|TO)\b/g, ' ').replace(/^\s+|\s+$/g, '').split(/\s+/).join(' AND ') + ')';
    var u = A + 'advancedsearch.php?q=' + encodeURIComponent(q) + '&fl[]=identifier&fl[]=title&fl[]=creator&sort[]=' + 'downloads+desc&rows=30&page=' + page + '&output=json';
    get(u, function (d) {
      var docs = d.response && d.response.docs || [], i;
      if (!docs.length) el('div', 'msg', T('Nothing found.', 'No se encontró nada.'), m);
      for (i = 0; i < docs.length; i++) (function (r) {
        var b = el('div', 'al', null, m), im = el('img', '', null, b); im.src = A + 'services/img/' + encodeURIComponent(r.identifier); im.alt = '';
        el('div', 't', one(r.title), b); el('div', 'a', one(r.creator), b); b.onclick = function () { album(r.identifier); };
      })(docs[i]);
      var nav = el('div', '', null, m);
      if (page > 1) el('button', '', T('Back', 'Atrás'), nav).onclick = function () { list(genre, words, page - 1); };
      if (docs.length === 30) { nav.appendChild(document.createTextNode(' ')); el('button', '', T('More', 'Más'), nav).onclick = function () { list(genre, words, page + 1); }; }
      window.scrollTo(0, 0);
    });
  }
  function time(v) { v = String(v || ''); if (/:/.test(v)) return v; v = Math.round(parseFloat(v)); return v > 0 ? Math.floor(v / 60) + ':' + ('0' + v % 60).slice(-2) : ''; }
  // plays in the player's own controls. Outside Windows Media Player the link just opens.
  var ocx = null; try { ocx = new ActiveXObject('WMPlayer.OCX'); } catch (e) { }
  function play(url) { if (!ocx) return true; try { ocx.openPlayer(url); return false; } catch (e) { return true; } }
  function link(text, url, to) { var a = el('a', '', text, to); a.href = url; return a; }
  function album(id) {
    get(A + 'metadata/' + encodeURIComponent(id), function (d) {
      var md = d.metadata || {}, info = el('div', '', null, m), r = el('div', '', null, m), i, n = 0, seen = {}, tr; info.id = 'info'; r.id = 'r';
      var im = el('img', '', null, info); im.id = 'big'; im.src = A + 'services/img/' + encodeURIComponent(id);
      el('h2', '', one(md.title) || id, r); el('div', 'a', one(md.creator) + (md.date ? ' · ' + String(md.date).slice(0, 4) : ''), r);
      var lic = one(md.licenseurl); if (/^https?:\/\/creativecommons\.org\//.test(lic)) { var l = el('p', '', T('License: ', 'Licencia: '), info); link('Creative Commons ' + (lic.split('/')[4] || '').toUpperCase(), lic, l).target = '_blank'; }
      link(T('See it on the Internet Archive', 'Ver en Internet Archive'), A + 'details/' + encodeURIComponent(id), el('p', '', null, info)).target = '_blank';
      var files = d.files || [], tb = el('tbody', '', null, el('table', '', null, r)), mp3 = [];
      for (i = 0; i < files.length; i++) if (/\.mp3$/i.test(files[i].name)) mp3.push(files[i]);
      mp3.sort(function (a, b) { return (parseInt(a.track, 10) || 999) - (parseInt(b.track, 10) || 999) || (a.name < b.name ? -1 : 1); });
      for (i = 0; i < mp3.length; i++) {
        var f = mp3[i], key = String(f.original && f.source !== 'original' ? f.original : f.name).replace(/\.[^.]+$/, '').replace(/_(64kb|vbr)$/i, ''); if (seen[key]) continue; seen[key] = 1;
        var url = A + 'download/' + encodeURIComponent(id) + '/' + f.name.split('/').map(encodeURIComponent).join('/');
        tr = el('tr', '', null, tb); el('td', 'n', String(++n), tr); var a = link(f.title || key, url, el('td', '', null, tr)); a.title = T('Play', 'Reproducir'); a.onclick = function () { return play(this.href); }; el('td', 'd', time(f.length), tr);
      }
      if (n > 1 && ocx) el('button', '', T('Play album', 'Reproducir álbum'), info).onclick = function () { play(A + 'download/' + encodeURIComponent(id) + '/' + encodeURIComponent(id) + '_vbr.m3u'); };
      if (!n) el('div', 'msg', T('This album has no MP3 songs.', 'Este álbum no tiene canciones MP3.'), r);
      window.scrollTo(0, 0);
    });
  }
  var gs = [];
  function genre(k) { for (var j = 0; j < gs.length; j++) gs[j].className = j === k ? 'on' : ''; if (k >= 0) { $('q').value = ''; list(GENRES[k][0], '', 1); } }
  for (var i = 0; i < GENRES.length; i++) (function (k) { var a = el('a', '', T(GENRES[k][1], GENRES[k][2]), $('g')); a.href = '#'; a.onclick = function () { genre(k); return false; }; gs.push(a); })(i);
  $('sub').appendChild(document.createTextNode(T('Free music you can listen to and share. No account, nothing to buy.', 'Música libre para escuchar y compartir. Sin cuenta y sin nada que comprar.')));
  $('go').appendChild(document.createTextNode(T('Search', 'Buscar')));
  $('foot').appendChild(document.createTextNode(T('Made by Rebirth 7. It isn\'t a Microsoft store. The music comes from the Internet Archive and belongs to its artists.', 'Hecho por Rebirth 7. No es una tienda de Microsoft. La música viene de Internet Archive y es de sus artistas.')));
  $('home').onclick = function () { genre(0); };
  $('f').onsubmit = function () { var w = $('q').value; if (/\S/.test(w)) { genre(-1); list('', w, 1); } return false; };
  genre(0);
})();

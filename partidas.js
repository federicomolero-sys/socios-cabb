/* Partidas de Lichess: las últimas y qué dicen. La usan la app del socio y la de la comisión.
 * Pide las partidas a lichess.org desde el propio aparato; no pasan por la planilla ni se guardan. */
(function () {
  function e(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML.replace(/"/g, '&quot;'); }
  function cant(n, u, v) { return n + ' ' + (n === 1 ? u : v); }
  var css = document.createElement('style');
  css.textContent = '.pl-s{display:flex;background:var(--crema);border-radius:10px;padding:3px;margin-bottom:10px}.pl-s button{flex:1;min-height:42px;border:0;background:none;border-radius:8px;font-size:14px;font-weight:600;color:var(--gris)}.pl-s .on{background:#fff;color:var(--verde);box-shadow:0 1px 3px rgba(0,0,0,.14)}' +
    '.pl-f{display:flex;align-items:center;gap:10px;width:100%;padding:10px 0;border:0;border-top:1px solid var(--linea);background:none;text-align:left;color:var(--tinta);font-size:14px}.pl-f:first-child{border-top:0}.pl-r{flex:none;width:30px;height:30px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;color:#fff;background:#6b7280}.pl-r.g{background:var(--ok,#2e7d4f)}.pl-r.p{background:var(--mal,#b3372f)}.pl-i{flex:1;min-width:0}.pl-i b,.pl-i small{display:block}.pl-i b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pl-i small{color:var(--gris);font-size:12.5px;line-height:1.4}.pl-v{color:var(--gris);transition:transform .15s}.pl-f[aria-expanded=true] .pl-v{transform:rotate(90deg)}' +
    '.pl-b{display:flex;gap:8px;padding:2px 0 12px}.pl-b button,.pl-b a{flex:1;min-height:44px;border:1px solid var(--verde);background:#fff;color:var(--verde);border-radius:10px;font-size:14px;font-weight:600;text-decoration:none;display:flex;align-items:center;justify-content:center;text-align:center;padding:6px}.pl-b button{background:var(--verde);color:#fff}' +
    '.pl-c{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}.pl-c button{min-height:38px;padding:6px 13px;border:1px solid var(--linea);border-radius:999px;background:#fff;font-size:13.5px;font-weight:600;color:var(--tinta)}.pl-c .on{background:var(--verde);border-color:var(--verde);color:#fff}' +
    '.pl-k{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.pl-k div{background:var(--crema);border-radius:10px;padding:10px 4px;text-align:center;font-size:12px;color:var(--gris)}.pl-k b{display:block;font-size:20px;color:var(--verde)}.pl-h{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--gris);margin:18px 0 6px}' +
    '.pl-l{margin-bottom:12px;font-size:14px}.pl-l .a{display:flex;justify-content:space-between;gap:10px;margin-bottom:4px}.pl-l .a b{min-width:0}.pl-l .a span{flex:none;font-weight:700}.pl-l small{color:var(--gris);font-size:12.5px}.pl-g{display:flex;gap:2px;height:9px;margin-bottom:3px}.pl-g i{display:block;border-radius:3px;background:#a3a9b3}.pl-g .g{background:var(--ok,#2e7d4f)}.pl-g .p{background:var(--mal,#b3372f)}.pl-n{background:#fdf6e6;border-left:3px solid #c9a85a;border-radius:0 10px 10px 0;padding:10px 12px;font-size:14px;line-height:1.45;margin-top:8px}.pl-m{background:none;border:0;color:var(--verde2,var(--verde));font-weight:600;min-height:44px;padding:8px 0;font-size:14px}';
  document.head.appendChild(css);

  /* ---------- Nombres de aperturas en castellano (los que no están quedan como los da Lichess) ---------- */
  var AP = {}; ("Sicilian Defense=Defensa Siciliana|French Defense=Defensa Francesa|Caro-Kann Defense=Defensa Caro-Kann|Scandinavian Defense=Defensa Escandinava|Pirc Defense=Defensa Pirc|Modern Defense=Defensa Moderna|Alekhine Defense=Defensa Alekhine|Philidor Defense=Defensa Philidor|Petrov's Defense=Defensa Petrov|Russian Game=Defensa Petrov|Nimzowitsch Defense=Defensa Nimzowitsch|Owen Defense=Defensa Owen|St. George Defense=Defensa San Jorge|" +
    "Italian Game=Apertura Italiana|Ruy Lopez=Apertura Española|Scotch Game=Apertura Escocesa|Vienna Game=Apertura Vienesa|Four Knights Game=Cuatro Caballos|Three Knights Opening=Tres Caballos|Bishop's Opening=Apertura de Alfil|Ponziani Opening=Apertura Ponziani|Center Game=Apertura del Centro|Danish Gambit=Gambito Danés|Danish Gambit Accepted=Gambito Danés Aceptado|King's Gambit=Gambito de Rey|King's Gambit Accepted=Gambito de Rey Aceptado|King's Gambit Declined=Gambito de Rey Rehusado|King's Pawn Game=Peón de Rey|King's Pawn Opening=Peón de Rey|King's Knight Opening=Apertura de Caballo de Rey|Elephant Gambit=Gambito Elefante|Latvian Gambit=Gambito Letón|Two Knights Defense=Defensa de los Dos Caballos|" +
    "Queen's Gambit=Gambito de Dama|Queen's Gambit Declined=Gambito de Dama Rehusado|Queen's Gambit Accepted=Gambito de Dama Aceptado|Slav Defense=Defensa Eslava|Semi-Slav Defense=Defensa Semieslava|Tarrasch Defense=Defensa Tarrasch|King's Indian Defense=India de Rey|Queen's Indian Defense=India de Dama|Nimzo-Indian Defense=Defensa Nimzoindia|Bogo-Indian Defense=Defensa Bogoindia|Old Indian Defense=India Antigua|Indian Defense=Defensa India|Indian Game=Defensa India|Grünfeld Defense=Defensa Grünfeld|Neo-Grünfeld Defense=Defensa Neogrünfeld|Benoni Defense=Defensa Benoni|Benko Gambit=Gambito Benko|Benko Gambit Accepted=Gambito Benko Aceptado|Benko Gambit Declined=Gambito Benko Rehusado|Budapest Defense=Gambito Budapest|Dutch Defense=Defensa Holandesa|Englund Gambit=Gambito Englund|Horwitz Defense=Defensa Horwitz|Rat Defense=Defensa de la Rata|" +
    "Catalan Opening=Apertura Catalana|English Opening=Apertura Inglesa|English Defense=Defensa Inglesa|Réti Opening=Apertura Réti|Zukertort Opening=Apertura Zukertort|Queen's Pawn Game=Peón de Dama|London System=Sistema Londres|Colle System=Sistema Colle|Torre Attack=Ataque Torre|Trompowsky Attack=Ataque Trompowsky|Richter-Veresov Attack=Ataque Veresov|Rapport-Jobava System=Sistema Jobava|Blackmar-Diemer Gambit=Gambito Blackmar-Diemer|King's Indian Attack=Ataque Indio de Rey|Nimzo-Larsen Attack=Ataque Nimzo-Larsen|Bird Opening=Apertura Bird|Polish Opening=Apertura Polaca|Grob Opening=Apertura Grob|Hungarian Opening=Apertura Húngara|Van't Kruijs Opening=Apertura Van't Kruijs|Mieses Opening=Apertura Mieses|Saragossa Opening=Apertura Zaragoza|Anderssen's Opening=Apertura Anderssen|Barnes Opening=Apertura Barnes|Amar Opening=Apertura Amar|Ware Opening=Apertura Ware|Van Geet Opening=Apertura Van Geet|Kádas Opening=Apertura Kádas|Clemenz Opening=Apertura Clemenz")
    .split('|').forEach(function (x) { var p = x.split('='); AP[p[0]] = p[1]; });
  function apertura(n) { if (!n) return ''; var f = String(n).split(':')[0].split(',')[0].trim(); return AP[f] || f; }
  var RIT = { ultraBullet: 'Ultrabala', bullet: 'Bala', blitz: 'Blitz', rapid: 'Rápida', classical: 'Clásica', correspondence: 'Por correo' }, MES = 'ene feb mar abr may jun jul ago sep oct nov dic'.split(' ');
  function fecha(t) { var d = new Date(t), h = new Date(); return d.toDateString() === h.toDateString() ? 'hoy' : d.getDate() + ' ' + MES[d.getMonth()] + (d.getFullYear() === h.getFullYear() ? '' : ' ' + d.getFullYear()); }

  function larga(t) { var d = new Date(t); return d.getDate() + ' ' + MES[d.getMonth()] + (d.getFullYear() === new Date().getFullYear() ? '' : ' ' + d.getFullYear()); }

  /* ---------- Traer ---------- */
  var MEM = {};
  function leer(txt, u) {
    u = u.toLowerCase(); var l = [];
    txt.split('\n').forEach(function (r) {
      if (!r.trim()) return; var g; try { g = JSON.parse(r); } catch (x) { return; }
      var b = g.players && g.players.white || {}, n = g.players && g.players.black || {}, yoB = !!b.user && String(b.user.name || b.user.id).toLowerCase() === u, yoN = !!n.user && String(n.user.name || n.user.id).toLowerCase() === u;
      if ((!yoB && !yoN) || /^(created|started|aborted|noStart)$/.test(g.status) || !/^[a-zA-Z0-9]{8,12}$/.test(g.id)) return;
      var yo = yoB ? b : n, el = yoB ? n : b;
      l.push({ id: g.id, t: g.createdAt, bl: yoB, r: g.winner ? ((g.winner === 'white') === yoB ? 1 : 0) : .5, fin: g.status, rit: g.speed, std: g.variant === 'standard', ap: apertura(g.opening && g.opening.name), con: el.user ? el.user.name || el.user.id : el.aiLevel ? 'Computadora nivel ' + el.aiLevel : 'Anónimo', maq: !!el.aiLevel, rt: el.rating || 0, mio: yo.rating || 0, dif: yo.ratingDiff || 0, porP: !!g.rated, mov: g.moves || '' });
    });
    return l.sort(function (x, y) { return y.t - x.t; });
  }
  function traer(u, de0) {
    var k = u.toLowerCase(), m = MEM[k]; if (m && !de0 && Date.now() - m.t < 300000) return m.p;
    var p = fetch('https://lichess.org/api/games/user/' + encodeURIComponent(u) + '?max=100&opening=true&finished=true', { headers: { Accept: 'application/x-ndjson' }, credentials: 'omit' }).then(function (r) {
      if (r.status === 404) throw new Error('No encontramos ese usuario en Lichess. Fijate si está bien escrito.'); if (r.status === 429) throw new Error('Lichess pide esperar un minuto antes de volver a preguntar.'); if (!r.ok) throw new Error('Lichess no contestó. Probá de nuevo en un ratito.');
      return r.text();
    }, function () { throw new Error('No pudimos llegar a Lichess. Fijate la conexión.'); }).then(function (t) { return leer(t, u); });
    MEM[k] = { t: Date.now(), p: p }; p.catch(function () { delete MEM[k]; }); return p;
  }

  /* ---------- Cuentas ---------- */
  function suma(l) { var x = { n: l.length, g: 0, t: 0, p: 0 }; l.forEach(function (j) { x[j.r === 1 ? 'g' : j.r ? 't' : 'p']++; }); x.pc = l.length ? Math.round((x.g + x.t / 2) * 100 / l.length) : 0; return x; }
  function porApertura(l) { var m = {}; l.forEach(function (j) { if (j.ap) (m[j.ap] = m[j.ap] || []).push(j); }); return Object.keys(m).map(function (k) { return Object.assign({ ap: k }, suma(m[k])); }).sort(function (a, b) { return b.n - a.n || b.pc - a.pc; }); }
  function resumen(l) { // l: de la más nueva a la más vieja
    var B = l.filter(function (j) { return j.bl; }), N = l.filter(function (j) { return !j.bl; }), P = l.filter(function (j) { return j.r === 0; }), fin = function (r) { return P.filter(function (j) { return r.test(j.fin); }).length; }, R = {};
    l.forEach(function (j) { if (j.porP && j.mio) (R[j.rit] = R[j.rit] || []).push(j); });
    var rv = l.filter(function (j) { return j.rt; }), cand = porApertura(B).map(function (x) { x.bl = true; return x; }).concat(porApertura(N)).filter(function (x) { return x.n >= 4; }).sort(function (a, b) { return b.pc - a.pc || b.n - a.n; });
    return { todo: suma(l), b: suma(B), n: suma(N), aB: porApertura(B).filter(function (x) { return x.n > 1; }).slice(0, 5), aN: porApertura(N).filter(function (x) { return x.n > 1; }).slice(0, 5), rival: rv.length ? Math.round(rv.reduce(function (s, j) { return s + j.rt; }, 0) / rv.length) : 0,
      rat: Object.keys(R).map(function (k) { var q = R[k]; return { rit: k, n: q.length, hoy: q[0].mio + q[0].dif, cam: q[0].mio + q[0].dif - q[q.length - 1].mio }; }).sort(function (a, b) { return b.n - a.n; }),
      pier: { n: P.length, tiempo: fin(/^outoftime$/), mate: fin(/^mate$/), abandono: fin(/^resign$/) }, mejor: cand.length > 1 && cand[0].pc >= 55 ? cand[0] : null, peor: cand.length > 1 && cand[cand.length - 1].pc <= 45 ? cand[cand.length - 1] : null };
  }
  window.PartidasCuentas = { leer: leer, resumen: resumen, apertura: apertura };

  /* ---------- Dibujar ----------
   * o: { nombre: '' si es el propio socio, repasar: función(jugadas, conNegras) opcional } */
  window.PartidasLichess = function (cont, usuario, o) {
    o = o || {}; var L = null, ver = 'ult', cuantas = 5, abierta = '', rit = '', vos = !o.nombre;
    cont.innerHTML = '<div class="muted" role="status">Buscando ' + (vos ? 'tus' : 'sus') + ' partidas en Lichess…</div>';
    function linea(t, x) {
      return '<div class="pl-l"><div class="a"><b>' + e(t) + '</b><span>' + x.pc + '%</span></div><div class="pl-g" aria-hidden="true">' + [['g', x.g], ['', x.t], ['p', x.p]].map(function (y) { return y[1] ? '<i class="' + y[0] + '" style="flex:' + y[1] + '"></i>' : ''; }).join('') + '</div><small>' + cant(x.n, 'partida', 'partidas') + ': ' + cant(x.g, 'ganada', 'ganadas') + ', ' + cant(x.t, 'empatada', 'empatadas') + ', ' + cant(x.p, 'perdida', 'perdidas') + '</small></div>';
    }
    function ultimas() {
      return L.slice(0, cuantas).map(function (j) {
        var ab = abierta === j.id, res = j.r === 1 ? 'Ganada' : j.r ? 'Tablas' : 'Perdida';
        return '<button type="button" class="pl-f" data-g="' + j.id + '" aria-expanded="' + ab + '"><span class="pl-r ' + (j.r === 1 ? 'g' : j.r ? '' : 'p') + '" aria-label="' + res + '">' + (j.r === 1 ? '1' : j.r ? '½' : '0') + '</span><span class="pl-i"><b>' + e(j.con) + (j.rt ? ' <span style="font-weight:400;color:var(--gris)">(' + j.rt + ')</span>' : '') + '</b><small>' + (j.bl ? 'Con blancas' : 'Con negras') + ' · ' + (RIT[j.rit] || e(j.rit)) + ' · ' + fecha(j.t) + (j.ap ? '<br>' + e(j.ap) : '') + '</small></span><span class="pl-v" aria-hidden="true">›</span></button>' +
          (ab ? '<div class="pl-b">' + (o.repasar && j.std && j.mov ? '<button type="button" data-rep="' + j.id + '">Repasarla acá</button>' : '') + '<a target="_blank" rel="noopener" href="https://lichess.org/' + j.id + '/' + (j.bl ? 'white' : 'black') + '">Abrir en Lichess ↗</a></div>' : '');
      }).join('') + (L.length > cuantas ? '<button type="button" class="pl-m" data-mas>Ver más</button>' : '');
    }
    function tendencias() {
      var base = L.filter(function (j) { return j.std && !j.maq; }), hay = {}; base.forEach(function (j) { hay[j.rit] = (hay[j.rit] || 0) + 1; });
      var rs = Object.keys(RIT).filter(function (k) { return hay[k]; }); if (rit && !hay[rit]) rit = ''; var l = base.filter(function (j) { return !rit || j.rit === rit; });
      if (!l.length) return '<div class="muted">Todavía no hay partidas contra otras personas para sacar cuentas.</div>';
      var r = resumen(l), p = r.pier, h = '';
      if (rs.length > 1) h += '<div class="pl-c"><button type="button" data-rit="" class="' + (rit ? '' : 'on') + '">Todas</button>' + rs.map(function (k) { return '<button type="button" data-rit="' + k + '" class="' + (rit === k ? 'on' : '') + '">' + RIT[k] + '</button>'; }).join('') + '</div>';
      h += '<div class="pl-k"><div><b>' + r.todo.n + '</b>' + (r.todo.n === 1 ? 'partida' : 'partidas') + '</div><div><b>' + r.todo.pc + '%</b>de los puntos</div><div><b>' + (r.rival || '—') + '</b>rival promedio</div></div><div class="muted" style="margin-top:6px">' + 'Jugadas entre el ' + larga(l[l.length - 1].t) + ' y el ' + larga(l[0].t) + '.' + (l.length < 20 ? ' Son pocas: tomalo como una pista.' : '') + '</div>';
      if (r.mejor || r.peor) h += '<div class="pl-n">' + [r.mejor ? '👍 Lo que más ' + (vos ? 'te' : 'le') + ' rinde: <b>' + e(r.mejor.ap) + '</b> ' + (r.mejor.bl ? 'con blancas' : 'con negras') + ' (' + r.mejor.pc + '%).' : '', r.peor ? '📚 Para repasar: <b>' + e(r.peor.ap) + '</b> ' + (r.peor.bl ? 'con blancas' : 'con negras') + ' (' + r.peor.pc + '%).' : ''].filter(Boolean).join('<br>') + '</div>';
      h += '<div class="pl-h">Por color</div>' + (r.b.n ? linea('Con blancas', r.b) : '') + (r.n.n ? linea('Con negras', r.n) : '');
      if (r.aB.length) h += '<div class="pl-h">Aperturas con blancas</div>' + r.aB.map(function (x) { return linea(x.ap, x); }).join('');
      if (r.aN.length) h += '<div class="pl-h">Aperturas con negras</div>' + r.aN.map(function (x) { return linea(x.ap, x); }).join('');
      if (p.n) h += '<div class="pl-h">Cómo ' + (vos ? 'perdiste' : 'perdió') + '</div><div class="pl-k"><div><b>' + p.tiempo + '</b>por tiempo</div><div><b>' + p.mate + '</b>por mate</div><div><b>' + p.abandono + '</b>por abandono</div></div>' + (p.n >= 5 && p.tiempo / p.n >= .33 ? '<div class="pl-n">⏱️ ' + p.tiempo + ' de ' + p.n + ' derrotas fueron por tiempo. ' + (vos ? 'Probá' : 'Convendría probar') + ' un ritmo con más segundos por jugada.</div>' : '');
      if (r.rat.length) h += '<div class="pl-h">Rating</div>' + r.rat.map(function (x) { return '<div class="pl-l" style="margin-bottom:6px"><div class="a"><b>' + (RIT[x.rit] || e(x.rit)) + '</b><span>' + x.hoy + (x.cam ? ' <small style="color:var(--' + (x.cam > 0 ? 'ok' : 'mal') + ')">' + (x.cam > 0 ? '▲ ' : '▼ ') + Math.abs(x.cam) + '</small>' : '') + '</span></div></div>'; }).join('') + '<div class="muted">La flecha es el cambio a lo largo de estas partidas.</div>';
      return h;
    }
    function pintar() {
      if (!L.length) { cont.innerHTML = '<div class="muted">' + e(usuario) + ' todavía no tiene partidas en Lichess.</div>'; return; }
      cont.innerHTML = '<div class="pl-s"><button type="button" data-ver="ult" aria-pressed="' + (ver === 'ult') + '" class="' + (ver === 'ult' ? 'on' : '') + '">Últimas</button><button type="button" data-ver="ten" aria-pressed="' + (ver === 'ten') + '" class="' + (ver === 'ten' ? 'on' : '') + '">Tendencias</button></div>' + (ver === 'ult' ? ultimas() : tendencias()) + '<div class="muted" style="margin-top:10px;font-size:11.5px">Últimas ' + L.length + ' partidas de ' + e(usuario) + ' en lichess.org</div>';
    }
    cont.onclick = function (ev) {
      var b = ev.target.closest('[data-ver],[data-g],[data-mas],[data-rit],[data-rep],[data-otra]'); if (!b || !cont.contains(b)) return; var d = b.dataset;
      if (d.otra !== undefined) { cargar(true); return; }
      if (d.rep) { var j = L.filter(function (x) { return x.id === d.rep; })[0]; o.repasar(j.mov, !j.bl); return; }
      if (d.ver) ver = d.ver; else if (d.g) abierta = abierta === d.g ? '' : d.g; else if (d.mas !== undefined) cuantas += 10; else rit = d.rit;
      pintar();
    };
    function cargar(x) { traer(usuario, x).then(function (l) { L = l; pintar(); }, function (x) { cont.innerHTML = '<div class="muted">' + e(x.message) + '</div><button type="button" class="pl-m" data-otra>Probar de nuevo</button>'; }); }
    cargar();
  };
})();

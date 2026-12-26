/* Socios CABB — pestaña Ajedrez: problema del día, mis torneos, analizar una posición y jugar en Lichess. */
(function () {
  var caja = document.getElementById('sec-ajedrez'); if (!caja) return;
  function $id(i) { return document.getElementById(i); }
  function e(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML.replace(/"/g, '&quot;'); }
  function num(n) { return String(n).replace('.', ',').replace(/,5$/, '½').replace(/^0½$/, '½'); }
  function cant(n, u, v) { return n + ' ' + (n === 1 ? u : v); }
  var css = document.createElement('style');
  css.textContent = '.aj-t{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}.aj-t h2{margin:0}.aj-ra{background:#fdf1d8;color:#7a5200;border-radius:999px;padding:4px 10px;font-size:12.5px;font-weight:700;white-space:nowrap}.aj-m{text-align:center;font-size:15px;font-weight:600;margin:12px 0 4px;min-height:22px}.aj-m.ok{color:var(--ok)}.aj-m.mal{color:var(--mal)}' +
    '.aj-b{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}.aj-b button,.aj-b a{flex:1;min-width:0;min-height:44px;border:1px solid var(--linea);background:#fff;color:var(--verde);border-radius:10px;padding:9px 6px;font-size:14px;font-weight:600;text-align:center;text-decoration:none;display:flex;align-items:center;justify-content:center}.aj-b .p{background:var(--verde);color:#fff;border-color:var(--verde)}' +
    '.aj-f{display:flex;align-items:center;gap:10px;width:100%;padding:11px 0;border:0;border-top:1px solid var(--linea);background:none;text-align:left;color:var(--tinta);font-size:14px;text-decoration:none}.aj-f:first-child{border-top:0}.aj-f .i{flex:1;min-width:0}.aj-f b{display:block}.aj-f small{color:var(--gris);font-size:12.5px}.aj-f .n{font-weight:700;color:var(--verde);white-space:nowrap}.aj-f.yo{background:#eef5ec;margin:0 -8px;padding:11px 8px;width:calc(100% + 16px);border-radius:8px}' +
    '.aj-kp{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:8px}.aj-kp div{background:var(--crema);border-radius:10px;padding:10px 4px;text-align:center;font-size:12px;color:var(--gris)}.aj-kp b{display:block;font-size:20px;color:var(--verde)}.aj-fr{border-left:3px solid #c9a85a;padding:2px 0 2px 12px;font-family:Georgia,serif;font-size:16px;line-height:1.45}.aj-fr small{display:block;font:12.5px/1.4 -apple-system,"Segoe UI",Roboto,sans-serif;color:var(--gris);margin-top:6px}' +
    '.aj-d{border:1px solid var(--linea);background:#fff;border-radius:12px;padding:12px;margin-bottom:10px;font-size:14px}.aj-d b{display:block;font-size:15px}.aj-d .aj-u{display:inline;font-size:inherit}.aj-d small{color:var(--gris);font-size:13px}.aj-d.ya{border:2px solid #c9a85a;background:#fffaf0}.aj-d.ok{border-color:var(--ok);background:#f1f7f2}.aj-x{border:1px solid var(--verde);background:#fff;color:var(--verde);border-radius:9px;min-height:44px;padding:8px 14px;font-weight:600}.aj-ri{background:var(--crema);border-radius:12px;padding:10px 12px;margin-bottom:8px}.aj-ri .aj-b button{min-width:54px}.aj-ri small{display:block;font-weight:400;color:var(--gris);font-size:11.5px}.aj-ri button:disabled{opacity:.5}#ajCar{position:fixed;left:12px;right:12px;top:calc(10px + env(safe-area-inset-top));max-width:460px;margin:0 auto;background:#1f3d2b;color:#fff;border-radius:14px;padding:12px 8px 12px 16px;display:flex;align-items:center;gap:6px;z-index:80;box-shadow:0 6px 20px rgba(0,0,0,.3);transform:translateY(-160%);visibility:hidden;transition:transform .25s,visibility .25s;font-size:14px}#ajCar.si{transform:none;visibility:visible}#ajCar span{flex:1;min-width:0}#ajCar b{display:block}#ajCar button{border:0;background:none;color:#fff;min-width:44px;min-height:44px;font-weight:700}#ajCar [data-v]{background:#fff;color:#1f3d2b;border-radius:9px;padding:8px 14px}@media (prefers-reduced-motion:reduce){#ajCar{transition:none}}' +
    '.aj-co{border-top:1px solid var(--linea);margin-top:14px;padding-top:12px;font-size:14px}.aj-sw{display:flex!important;align-items:center;gap:12px;min-height:52px;margin:0!important;font-weight:600;cursor:pointer;color:var(--tinta)!important;font-size:14.5px!important;position:relative}.aj-sw span{flex:1;min-width:0}.aj-sw small{display:block;font-weight:400;color:var(--gris);font-size:12.5px}.aj-sw input{position:absolute;right:0;width:50px;height:30px;opacity:0;margin:0}.aj-sw i{flex:none;width:50px;height:30px;border-radius:999px;background:#b9bec6;position:relative;transition:background .15s}.aj-sw i:after{content:"";position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .15s}.aj-sw input:checked+i{background:var(--ok)}.aj-sw input:checked+i:after{transform:translateX(20px)}.aj-sw input:focus-visible+i{outline:3px solid #c9a85a;outline-offset:2px}.aj-sw input:disabled+i{opacity:.5}' +
    '.aj-ev{height:10px;border-radius:6px;background:#2b2b2b;overflow:hidden;margin:12px 0 6px}.aj-ev i{display:block;height:100%;background:#f3ecd9;transition:width .25s}.aj-l{font-size:14px;line-height:1.6;min-height:44px}.aj-cr{font-size:11.5px;color:var(--gris);margin-top:10px}';
  document.head.appendChild(css);
  caja.insertAdjacentHTML('beforeend', '<div class="card" id="ajP"></div><div class="card oculto" id="ajG"></div><div class="card oculto" id="ajM"></div><div class="card oculto" id="ajL"></div><div class="card" id="ajA"><h2>🔍 Analizar una posición</h2><div class="muted">Arrastrá las piezas o pegá una partida, y el motor te dice cuál es la mejor jugada.</div><button type="button" class="btn sec" id="ajAb">Abrir el tablero</button></div>');
  var enJuego = false, D = null, T = null, pedido = 0;

  /* ---------- Un problema: sirve para el del día y para practicar ---------- */
  function montar(cont, p, fin) {
    var paso = 0, err = 0; if (cont.id === 'ajPc') enJuego = false; var listo = false, bl = p.fen.split(' ')[1] === 'w';
    cont.innerHTML = '<div class="aj-tb"></div><div class="aj-m" role="status">Juegan las ' + (bl ? 'blancas' : 'negras') + '. Encontrá la mejor jugada.</div><div class="muted" style="text-align:center">Arrastrá la pieza, o tocala y después tocá la casilla.</div><div class="aj-b"><button type="button" data-p="pista">💡 Pista</button><button type="button" data-p="sol">Ver la solución</button></div>';
    var m = cont.querySelector('.aj-m'), bot = cont.querySelector('.aj-b');
    function dice(t, c) { m.textContent = t; m.className = 'aj-m ' + (c || ''); }
    function partes(u) { return { from: u.slice(0, 2), to: u.slice(2, 4), promotion: u.slice(4) || undefined }; }
    function termina(ok) { listo = true; tb.quieto(true); bot.innerHTML = '<a href="https://lichess.org/training/' + encodeURIComponent(p.id) + '" target="_blank" rel="noopener">Ver en Lichess ↗</a>'; dice(ok ? (err ? '¡Bien! La sacaste.' : '¡Excelente, a la primera! 🎉') : 'Esa era la idea. ¡Mañana va mejor!', ok ? 'ok' : ''); fin(ok, err); }
    var tb = Tablero(cont.querySelector('.aj-tb'), { fen: p.fen, girado: !bl, alMover: function (j) {
      var u = j.from + j.to + (j.promotion || ''), bien = u === p.sol[paso];
      if (!bien) { var g = new AjedrezReglas.Chess(tb.g.fen()); g.move(j); bien = g.isCheckmate(); if (bien) paso = p.sol.length - 1; }
      if (cont.id === 'ajPc') enJuego = true; if (!bien) { err++; dice('Esa no es. Probá otra.', 'mal'); return false; }
      return true;
    }, despues: function () {
      paso++; if (paso >= p.sol.length) { termina(true); return; }
      dice('¡Bien! Seguí…', 'ok'); tb.quieto(true); setTimeout(function () { tb.jugar(partes(p.sol[paso])); paso++; if (paso >= p.sol.length) termina(true); else tb.quieto(false); }, 550);
    } });
    if (p.last) tb.marcar(p.last.slice(0, 2), p.last.slice(2, 4));
    bot.addEventListener('click', function (ev) {
      var q = ev.target.dataset.p; if (!q || listo) return;
      if (q === 'pista') { err++; tb.pista(p.sol[paso].slice(0, 2)); dice('Movés la pieza marcada.'); return; }
      listo = true; tb.quieto(true); err++; bot.innerHTML = ''; (function sigue() { if (paso >= p.sol.length) { termina(false); return; } tb.jugar(partes(p.sol[paso++])); setTimeout(sigue, 800); })();
    });
    return tb;
  }
  function pintarP() {
    var p = D.problema, c = $id('ajP'); c.classList.toggle('oculto', !p); if (!p) return;
    c.innerHTML = '<div class="aj-t"><h2>🧩 Problema del día</h2>' + (p.racha > 1 ? '<span class="aj-ra">🔥 ' + p.racha + ' días seguidos</span>' : '') + '</div>' + (p.nota ? '<div class="muted" style="margin:-4px 0 10px">' + e(p.nota) + '</div>' : '') + '<div id="ajPc"></div><div id="ajPt"></div>' +
      '<details style="margin-top:12px"><summary style="cursor:pointer;font-weight:600;color:var(--verde2);font-size:14px">Practicar más</summary><div class="aj-b"><button type="button" data-n="easiest">Fácil</button><button type="button" data-n="normal">Medio</button><button type="button" data-n="hardest">Difícil</button></div><div class="muted" style="margin-top:6px">Los que quieras. Estos no suman puntos.</div><div id="ajPr" style="margin-top:12px"></div></details><div class="aj-cr">Problemas de lichess.org</div>';
    var pc = $id('ajPc');
    if (!p.p) pc.innerHTML = '<div class="muted">No pudimos traer el problema de hoy. Probá más tarde.</div>';
    else if (p.hecho !== null) { pc.innerHTML = '<div class="aj-m ' + (p.hecho ? 'ok' : '') + '">' + (p.hecho === 3 ? '¡Resuelto a la primera! +3 puntos' : p.hecho ? 'Resuelto. +1 punto' : 'Hoy viste la solución') + '</div><div class="muted" style="text-align:center">Mañana hay uno nuevo.</div><div class="aj-b"><button type="button" data-n="ver">Verlo otra vez</button></div>'; }
    else montar(pc, p.p, function (ok, err) {
      enJuego = true; api('problemaResultado', token, D.hoy, ok, err).then(function () { return api('ajedrezSocio', token); }).then(function (r) { D = r; aviso(); tabla(); var x = c.querySelector('.aj-t'); if (r.problema && r.problema.racha > 1) { var s = x.querySelector('.aj-ra') || x.appendChild(Object.assign(document.createElement('span'), { className: 'aj-ra' })); s.textContent = '🔥 ' + r.problema.racha + ' días seguidos'; } })
        .catch(function (x) { if (!sesionVencida(x)) c.querySelector('.aj-m').insertAdjacentHTML('afterend', '<div class="error">No se guardó el resultado: ' + e(msgError(x)) + '</div>'); });
    });
    tabla();
  }
  function tabla() {
    var p = D.problema, t = $id('ajPt'); if (!p || !p.conTabla) { t.innerHTML = ''; return; }
    t.innerHTML = '<details style="margin-top:12px"' + (p.hecho !== null ? ' open' : '') + '><summary style="cursor:pointer;font-weight:600;color:var(--verde2);font-size:14px">🏅 Tabla del mes</summary>' + (p.tabla.length ? p.tabla.map(function (x) { return '<div class="aj-f' + (x.yo ? ' yo' : '') + '"><span style="width:24px;color:var(--gris)">' + (x.pos < 4 ? ['🥇', '🥈', '🥉'][x.pos - 1] : x.pos + 'º') + '</span><span class="i"><b>' + (x.yo ? 'Vos' : e(x.n)) + '</b></span><span class="n">' + cant(x.pts, 'punto', 'puntos') + '</span></div>'; }).join('') : '<div class="muted" style="padding:8px 0">Todavía no jugó nadie este mes. ¡Estrenala vos!</div>') + '<div class="muted">3 puntos si sale sin errores, 1 si te costó.</div></details>';
  }
  $id('ajP').addEventListener('click', function (ev) {
    var n = ev.target.dataset && ev.target.dataset.n; if (!n) return;
    if (n === 'ver') { montar($id('ajPc'), D.problema.p, function () {}); return; }
    var c = $id('ajPr'); c.innerHTML = '<div class="muted">Buscando uno…</div>';
    fetch('https://lichess.org/api/puzzle/next?difficulty=' + n, { headers: { Accept: 'application/json' }, credentials: 'omit' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (r) {
      var p = r.puzzle; montar(c, { id: p.id, fen: p.fen, last: p.lastMove, sol: p.solution }, function () { c.querySelector('.aj-b').insertAdjacentHTML('beforeend', '<button type="button" class="p" data-n="' + n + '">Otro</button>'); }); c.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }).catch(function () { c.innerHTML = '<div class="muted">Lichess no contestó. Probá de nuevo en un ratito.</div>'; });
  });

  /* ---------- Mis partidas y compartirlas con la clase ---------- */
  var usuG = null, vistoG = false;
  function pintarG() {
    var l = D.lichess, c = $id('ajG'); c.classList.toggle('oculto', !l); if (!l) { usuG = null; return; }
    if (usuG !== l.mio || !$id('ajGc')) {
      usuG = l.mio; c.innerHTML = '<h2>♟️ Mis partidas</h2><div id="ajGc"></div><div id="ajGs"></div>';
      if (!l.mio) $id('ajGc').innerHTML = '<div class="muted">Dejá tu usuario de Lichess y acá vas a ver tus últimas partidas, cómo te va con cada color y qué aperturas te rinden más.</div><button type="button" class="btn sec" data-usu>Poner mi usuario</button>'; else if (vistoG) PartidasLichess($id('ajGc'), l.mio, { repasar: repasar }); else mirarG();
    }
    pintarGs();
  }
  function mirarG() { // recién las pide cuando la tarjeta está a la vista
    var c = $id('ajG'), ir = function () { vistoG = true; if (D && D.lichess && D.lichess.mio) PartidasLichess($id('ajGc'), D.lichess.mio, { repasar: repasar }); };
    if (!window.IntersectionObserver) { ir(); return; } if (mirarG.o) mirarG.o.disconnect();
    mirarG.o = new IntersectionObserver(function (v) { if (v.some(function (x) { return x.isIntersecting; })) { mirarG.o.disconnect(); ir(); } }, { rootMargin: '200px' }); mirarG.o.observe(c);
  }
  function pintarGs() {
    var l = D.lichess, k = l.clases || [], c = $id('ajGs'); if (!c) return; if (!l.mio || !k.length) { c.innerHTML = ''; return; }
    c.innerHTML = '<div class="aj-co"><b>Compartir en clase</b>' + k.map(function (x) { return '<label class="aj-sw"><span>' + e(x.nombre) + (x.profe ? '<small>con ' + e(x.profe) + '</small>' : '') + '</span><input type="checkbox" role="switch" data-cur="' + e(x.id) + '"' + (x.si ? ' checked' : '') + '><i aria-hidden="true"></i></label>'; }).join('') + '<div class="muted">Si lo activás, tu profe y quienes administran las clases ven estas partidas y tendencias, para preparar mejor la clase. Lo podés apagar cuando quieras.</div><div class="error" id="ajGe" role="status"></div></div>';
    c.querySelectorAll('input').forEach(function (i) { i.defaultChecked = i.checked; });
  }
  $id('ajG').addEventListener('click', function (ev) { if (ev.target.dataset.usu !== undefined) { $id('ajLf').scrollIntoView({ behavior: 'smooth', block: 'center' }); $id('ajLu').focus({ preventScroll: true }); } });
  $id('ajG').addEventListener('change', function (ev) {
    var i = ev.target, id = i.dataset.cur; if (!id) return; var si = i.checked; i.disabled = true; $id('ajGe').textContent = '';
    api('compartirPartidas', token, id, si).then(function (l) { D.lichess.clases = l; pintarGs(); var m = $id('ajGe'); m.className = 'okmsg'; m.textContent = si ? 'Listo, tu profe ya las puede ver.' : 'Listo, ya no se comparten.'; })
      .catch(function (x) { if (sesionVencida(x)) return; pintarGs(); $id('ajGe').textContent = msgError(x); });
  });
  function repasar(mov, negras) {
    var g = new AjedrezReglas.Chess(), l = [{ f: g.fen() }]; mov.split(' ').some(function (s) { var m; try { m = g.move(s); } catch (x) { m = null; } if (!m) return true; l.push({ f: g.fen(), u: [m.from, m.to] }); });
    abrirA(); empezar(l, 0); if (negras) tA.girar(); $id('ajA').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- Mis torneos ---------- */
  function pintarM() {
    var c = $id('ajM'), n = D.torneos.length; c.classList.remove('oculto');
    if (!n && !D.circuitos.length) { c.innerHTML = '<h2>🏆 Mis torneos</h2><div class="muted">Cuando juegues un torneo del Círculo y se publique, acá vas a ver tu puesto y tus puntos.</div>'; return; }
    var mejor = D.torneos.reduce(function (a, t) { return Math.min(a, t.pos); }, 999);
    c.innerHTML = '<h2>🏆 Mis torneos</h2><div class="aj-kp"><div><b>' + n + '</b>' + (n === 1 ? 'torneo' : 'torneos') + '</div><div><b>' + (mejor < 999 ? mejor + 'º' : '—') + '</b>mejor puesto</div><div><b>' + e(D.categoria || '—') + '</b>categoría</div></div>' +
      D.circuitos.map(function (x) { return '<button type="button" class="aj-f" data-c="' + e(x.id) + '"><span class="i"><b>' + e(x.nombre + ' ' + x.anio) + '</b><small>Tabla anual · ' + cant(x.jug, 'fecha jugada', 'fechas jugadas') + ' · ' + num(x.pts) + ' puntos</small></span><span class="n">' + x.pos + 'º de ' + x.de + '</span></button>'; }).join('') +
      D.torneos.map(function (x, i) { return '<button type="button" class="aj-f' + (i > 4 ? ' oculto mas' : '') + '" data-t="' + e(x.id) + '"><span class="i"><b>' + e(x.nombre) + '</b><small>' + e([x.circuito, x.fecha].filter(String).join(' · ')) + ' · ' + num(x.pts) + ' puntos' + (x.sube ? ' · <span style="color:var(--ok)">▲ ascendiste</span>' : x.baja ? ' · ▼ descendiste' : '') + '</small></span><span class="n">' + x.pos + 'º de ' + x.de + '</span></button>'; }).join('') + (n > 5 ? '<button type="button" class="link" data-mas style="margin-top:8px">Ver los ' + n + '</button>' : '');
  }
  $id('ajM').addEventListener('click', function (ev) {
    if (ev.target.dataset.mas !== undefined) { this.querySelectorAll('.mas').forEach(function (x) { x.classList.remove('oculto'); }); ev.target.remove(); return; }
    var b = ev.target.closest('[data-c],[data-t]'); if (!b || !window.abrirTorneoSocio) return; abrirTorneoSocio(b.dataset.c ? 'c' : 't', b.dataset.c || b.dataset.t);
  });

  /* ---------- Jugar en Lichess ---------- */
  var RIT = [['3+2', 'Blitz'], ['5+3', 'Blitz'], ['10+5', 'Rápida'], ['15+10', 'Rápida'], ['30+0', 'Larga']], eligiendo = '';
  function nav(x) { return '<small style="display:block;margin-top:8px">¿No te aparece ese botón? <a target="_blank" rel="noopener" style="color:var(--verde2);display:inline-block;padding:6px 0" href="https://lichess.org/login?referrer=' + encodeURIComponent(x.link.replace('https://lichess.org', '')) + '">Iniciá sesión en Lichess</a> y te lleva a la partida.</small>'; }
  function filaD(x) {
    var ir = function (t, ac) { return '<a class="p" target="_blank" rel="noopener" href="' + e(x.link) + '"' + (ac ? ' data-de="' + e(x.id) + '" data-q="Aceptado"' : '') + '>' + t + '</a>'; }, b = function (t, q) { return '<button type="button" data-de="' + e(x.id) + '" data-q="' + q + '">' + t + '</button>'; };
    if (x.estado === 'Rechazado') return '<div class="aj-d"><b>' + e(x.con) + ' no puede jugar ahora</b><small>Probá en otro momento.</small><div class="aj-b">' + b('Entendido', 'Cancelado') + '</div></div>';
    if (x.estado === 'Aceptado') return '<div class="aj-d ok"><b>' + (x.mio ? e(x.con) + ' aceptó. ¡A jugar!' : 'Partida con ' + e(x.con)) + '</b><small>Ritmo ' + e(x.ritmo) + '. Entrá y tocá <b class="aj-u">Unirse a la partida</b>: arranca cuando están los dos.</small><div class="aj-b">' + ir('Entrar a la partida ↗') + b('Quitar', 'Cancelado') + '</div>' + nav(x) + '</div>';
    if (x.mio) return '<div class="aj-d"><b>Esperando la respuesta de ' + e(x.con) + '</b><small>Ritmo ' + e(x.ritmo) + '. Te avisamos cuando conteste.</small><div class="aj-b">' + b('Cancelar el desafío', 'Cancelado') + '</div></div>';
    return '<div class="aj-d ya"><b>⚔️ ' + e(x.con) + ' te desafió</b><small>Ritmo ' + e(x.ritmo) + '. Se abre Lichess en el navegador: tocá <b class="aj-u">Unirse a la partida</b> y esperá ahí a tu rival.</small><div class="aj-b">' + ir('Aceptar y jugar ↗', true) + b('Ahora no', 'Rechazado') + '</div>' + nav(x) + '</div>';
  }
  function pintarDs() { var c = $id('ajDs'); if (c) c.innerHTML = (D.lichess.desafios || []).map(filaD).join(''); }
  function pintarL() {
    var l = D.lichess, c = $id('ajL'); c.classList.toggle('oculto', !l); avisoD(); if (!l) return; var esc = $id('ajLu') && document.activeElement === $id('ajLu') ? $id('ajLu').value : null;
    c.innerHTML = '<h2>⚔️ Jugar con otro socio</h2><div id="ajDs"></div>' + (l.otros.length ? l.otros.map(function (x) {
      var ab = eligiendo === x.u; return '<div class="aj-f"><span class="i"><b>' + e(x.n) + '</b><small>' + e(x.u) + ' en Lichess</small></span><button type="button" class="aj-x" data-u="' + e(x.u) + '" aria-expanded="' + ab + '">' + (ab ? 'Cerrar' : 'Desafiar') + '</button></div>' + (ab ? '<div class="aj-ri"><div class="muted">¿A qué ritmo? (minutos + segundos por jugada)</div><div class="aj-b">' + RIT.map(function (r) { return '<button type="button" data-ri="' + r[0] + '"><span>' + r[0] + '<small>' + r[1] + '</small></span></button>'; }).join('') + '</div></div>' : '');
    }).join('') : '<div class="muted">Todavía nadie más dejó su usuario.</div>') + '<div class="error" id="ajDe" role="alert"></div>' +
      '<form id="ajLf" style="border-top:1px solid var(--linea);margin-top:10px"><label for="ajLu">Tu usuario de Lichess</label><input id="ajLu" maxlength="60" autocapitalize="none" autocomplete="off" spellcheck="false" value="' + e(esc === null ? l.mio : esc) + '" placeholder="Sin la @"><div class="muted" style="margin-top:6px">Si lo dejás, los demás socios lo ven y te pueden desafiar. La partida se abre en el navegador: ahí tenés que haber iniciado sesión en Lichess con ese usuario. Para sacarlo, borralo y guardá.</div><button class="btn sec" type="submit" style="margin-top:10px">Guardar</button><div class="error" id="ajLe"></div></form>';
    pintarDs();
  }
  function ponerDs(l) { if (!D || !D.lichess) return; var antes = JSON.stringify(D.lichess.desafios || []); D.lichess.desafios = l; if (JSON.stringify(l) !== antes) { var q = $id('ajDe'); if (q) { q.textContent = ''; q.className = 'error'; } pintarDs(); avisoD(); } }
  // Cartel arriba, contador en la pestaña y renglón en Novedades
  var car = document.createElement('div'); car.id = 'ajCar'; car.setAttribute('role', 'status'); document.body.appendChild(car); var vistos = {};
  function avisoD() {
    var l = (D && D.lichess && D.lichess.desafios || []), n = l.filter(function (x) { return !x.mio && x.estado === 'Pendiente'; }), a = l.filter(function (x) { return x.mio && x.estado === 'Aceptado'; }), t = document.querySelector('.tab[data-sec=ajedrez]'), p = t && t.querySelector('.pt'), x = n[0] || a[0];
    if (t) { if (n.length) { if (!p) { p = document.createElement('span'); p.className = 'pt'; t.appendChild(p); } p.textContent = n.length; } else if (p) p.remove(); }
    window.desafioHoy = n[0] ? { t: n[0].con + ' te desafió', s: 'Partida ' + n[0].ritmo + ' en Lichess' } : a[0] ? { t: a[0].con + ' aceptó tu desafío', s: 'Entrá a jugar' } : null; if (window.repintarInicio) repintarInicio();
    if (!x || vistos[x.id + x.estado]) { if (!x) car.className = ''; return; }
    vistos[x.id + x.estado] = 1; car.innerHTML = '<span><b>⚔️ ' + e(window.desafioHoy.t) + '</b>' + e(window.desafioHoy.s) + '</span><button type="button" data-v>Ver</button><button type="button" aria-label="Cerrar">✕</button>'; car.className = 'si'; clearTimeout(avisoD.t); avisoD.t = setTimeout(function () { car.className = ''; }, 15000);
  }
  function irDs() { car.className = ''; if (window.irSeccion) irSeccion('ajedrez'); setTimeout(function () { var c = $id('ajL'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 120); }
  window.verDesafios = irDs;
  car.addEventListener('click', function (ev) { if (ev.target.dataset.v !== undefined) irDs(); else if (ev.target.tagName === 'BUTTON') car.className = ''; });
  // Mientras la app está a la vista, se fija cada tanto si hay novedades
  var mirando = false;
  function mirar() { if (mirando || !token || !D || !D.lichess || !D.lichess.mio || document.visibilityState !== 'visible') return; mirando = true; api('desafiosSocio', token).then(ponerDs).catch(function () {}).then(function () { mirando = false; }); }
  var vuelta = 0; setInterval(function () { vuelta++; var s = $id('sec-ajedrez'), cerca = (s && s.classList.contains('activa')) || (D && D.lichess && (D.lichess.desafios || []).some(function (x) { return x.estado === 'Pendiente'; })); if (cerca || vuelta % 4 === 0) mirar(); }, 30000);
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', function (ev) { var d = ev.data || {}; if (d.tipo === 'novedad') { if (D) mirar(); } else if (d.tipo === 'abrir' && /#ajedrez/.test(d.url || '')) { mirar(); irDs(); } });
  $id('ajL').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-u],[data-ri],[data-de]'), er = $id('ajDe'); if (!b) return; var d = b.dataset; er.textContent = ''; er.className = 'error';
    if (d.u) { if (!D.lichess.mio) { er.textContent = 'Primero escribí tu usuario de Lichess acá abajo y guardalo.'; $id('ajLu').focus(); return; } eligiendo = eligiendo === d.u ? '' : d.u; pintarL(); return; }
    if (d.ri) {
      var con = D.lichess.otros.filter(function (x) { return x.u === eligiendo; })[0], g = b.closest('.aj-ri'); g.querySelectorAll('button').forEach(function (x) { x.disabled = true; }); g.querySelector('.muted').textContent = 'Mandando el desafío…';
      api('desafiar', token, eligiendo, d.ri).then(function (r) { eligiendo = ''; D.lichess.desafios = r.lista; pintarL(); var q = $id('ajDe'); q.className = 'okmsg'; q.textContent = r.avisado ? 'Listo, le avisamos a ' + con.n + ' en su celular.' : 'Listo. ' + con.n + ' no tiene los avisos activados: lo va a ver cuando abra la app.'; $id('ajDs').scrollIntoView({ behavior: 'smooth', block: 'center' }); }).catch(function (x) { if (sesionVencida(x)) return; pintarL(); $id('ajDe').textContent = msgError(x); });
      return;
    }
    if (b.tagName === 'BUTTON') b.disabled = true;
    api('desafioResponder', token, d.de, d.q).then(ponerDs).catch(function (x) { if (sesionVencida(x)) return; b.disabled = false; er.textContent = msgError(x); mirar(); });
  });
  $id('ajL').addEventListener('submit', function (ev) {
    ev.preventDefault(); var b = this.querySelector('.btn'), er = $id('ajLe'); b.disabled = true; er.className = 'error'; er.textContent = '';
    api('miLichess', token, $id('ajLu').value).then(function (u) { D.lichess.mio = u; $id('ajLu').value = u; if (!u) (D.lichess.clases || []).forEach(function (k) { k.si = false; }); pintarG(); mirar(); er.className = 'okmsg'; er.textContent = u ? 'Listo, ya te pueden desafiar.' : 'Listo, ya no aparece.'; }).catch(function (x) { if (!sesionVencida(x)) er.textContent = msgError(x); }).then(function () { b.disabled = false; });
  });

  /* ---------- Analizar ---------- */
  var W = null, tA = null, hist = [], idx = 0, espera = null, listoW = false, turnoFen = '';
  // Los procesadores viejos no tienen "SIMD": ahí va la versión compatible, más lenta
  function moderno() { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch (x) { return false; } }
  function motor(compat) {
    if (W) return; compat = compat || !moderno(); var este; try { este = W = new Worker(compat ? 'stockfish-19-asm.js' : 'stockfish-19-lite-single.js'); } catch (x) { $id('anL').textContent = 'Este celular no puede usar el motor.'; return; }
    setTimeout(function () { if (W !== este || listoW) return; if (!compat) { W.terminate(); W = null; motor(true); } else if ($id('anL')) $id('anL').textContent = 'El motor está tardando mucho en este equipo. Igual podés mover las piezas y repasar la partida.'; }, compat ? 40000 : 15000);
    W.onerror = function () { $id('anL').textContent = 'No se pudo cargar el motor. Fijate la conexión y volvé a abrir el tablero.'; W = null; listoW = false; };
    W.onmessage = function (m) {
      var s = String(m.data); if (s === 'uciok') { W.postMessage('isready'); return; } if (s === 'readyok') { listoW = true; if (espera) { var f = espera; espera = null; calcular(f); } return; }
      if (s.indexOf('bestmove') === 0) { ocupadoW = false; if (espera) { var f2 = espera; espera = null; calcular(f2); } return; }
      var r = / depth (\d+) .*?score (cp|mate) (-?\d+).* pv (.+)/.exec(s); if (!r || !tA || espera || turnoFen !== tA.g.fen()) return;
      var neg = turnoFen.split(' ')[1] === 'b', v = +r[3] * (neg ? -1 : 1), g = new AjedrezReglas.Chess(turnoFen), l = []; r[4].split(' ').slice(0, 6).some(function (u) { try { l.push(enEspanol(g.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }).san)); } catch (x) { return true; } });
      $id('anE').style.width = (r[2] === 'mate' ? (v > 0 || (v === 0 && neg) ? 100 : 0) : 100 / (1 + Math.exp(-v / 250))) + '%';
      $id('anL').innerHTML = '<b>' + (r[2] === 'mate' ? 'Mate en ' + Math.abs(v) + ' para las ' + (v > 0 ? 'blancas' : 'negras') : Math.abs(v) < 35 ? 'Posición pareja' : (Math.abs(v) < 100 ? 'Algo mejor' : Math.abs(v) < 250 ? 'Mejor' : 'Ganan') + (Math.abs(v) < 250 ? ' las ' : ' las ') + (v > 0 ? 'blancas' : 'negras')) + '</b>' + (r[2] === 'cp' ? ' (' + (v > 0 ? '+' : '') + (v / 100).toFixed(1).replace('.', ',') + ')' : '') + '<br>Mejor jugada: <b>' + e(l[0] || '') + '</b> <span class="muted">' + e(l.slice(1).join(' ')) + '</span>';
    };
    W.postMessage('uci');
  }
  var ocupadoW = false;
  function calcular(fen) { if (!W) return; if (!listoW) { espera = fen; return; } if (ocupadoW) { espera = fen; W.postMessage('stop'); return; } turnoFen = fen; ocupadoW = true; W.postMessage('position fen ' + fen); W.postMessage('go movetime 2500'); }
  function verPos() {
    var g = tA.g; $id('anA').disabled = !idx; $id('anS').disabled = idx >= hist.length - 1; if (g.isGameOver()) { $id('anL').innerHTML = '<b>' + (g.isCheckmate() ? 'Jaque mate' : 'Tablas') + '</b>'; if (g.isCheckmate()) $id('anE').style.width = g.turn() === 'b' ? '100%' : '0'; return; }
    $id('anL').innerHTML = '<span class="muted">Pensando…</span>'; calcular(g.fen());
  }
  function ponerIdx(i) { idx = i; tA.poner(hist[i].f, hist[i].u); verPos(); }
  function empezar(l, i) { hist = l; ponerIdx(i || 0); }
  $id('ajAb').addEventListener('click', function () {
    var c = $id('ajA'); c.innerHTML = '<div class="aj-t"><h2>🔍 Analizar una posición</h2><button type="button" class="link" id="anX">Cerrar</button></div><div id="anT"></div><div class="aj-ev" aria-hidden="true"><i id="anE" style="width:50%"></i></div><div class="aj-l" id="anL" role="status"></div><div class="aj-b"><button type="button" id="anA" aria-label="Jugada anterior">◀</button><button type="button" id="anS" aria-label="Jugada siguiente">▶</button><button type="button" id="anG">Girar</button><button type="button" id="anI">Inicio</button></div>' +
      '<details style="margin-top:12px"><summary style="cursor:pointer;font-weight:600;color:var(--verde2);font-size:14px">Pegar una partida o posición</summary><textarea id="anP" rows="4" style="margin-top:8px;font-size:14px" placeholder="1. e4 e5 2. Nf3… o una posición FEN"></textarea><button type="button" class="btn sec" id="anC" style="margin-top:8px">Cargar</button><div class="error" id="anR"></div></details><div class="aj-cr">Motor Stockfish 19, corre en tu propio equipo. Software libre (GPL v3): <a href="stockfish-licencia.txt" target="_blank">licencia</a> y <a href="https://github.com/nmrugg/stockfish.js" target="_blank" rel="noopener">código</a>.</div>';
    var ini = new AjedrezReglas.Chess().fen();
    tA = Tablero($id('anT'), { fen: ini, despues: function (m) { hist = hist.slice(0, idx + 1); hist.push({ f: tA.g.fen(), u: [m.from, m.to] }); idx++; verPos(); } });
    motor(); empezar([{ f: ini }]);
    $id('anA').onclick = function () { ponerIdx(idx - 1); }; $id('anS').onclick = function () { ponerIdx(idx + 1); }; $id('anG').onclick = function () { tA.girar(); }; $id('anI').onclick = function () { empezar([{ f: ini }]); };
    $id('anX').onclick = function () { if (W) W.terminate(); W = null; listoW = ocupadoW = false; espera = null; tA = null; c.innerHTML = '<h2>🔍 Analizar una posición</h2><button type="button" class="btn sec">Abrir el tablero</button>'; c.querySelector('.btn').onclick = abrirA; };
    $id('anC').onclick = function () {
      var t = $id('anP').value.trim(), er = $id('anR'); er.textContent = ''; if (!t) return;
      try {
        if (/^[pnbrqkPNBRQK1-8]+(\/[pnbrqkPNBRQK1-8]+){7}/.test(t)) { var q = t.split(/\s+/); t = [q[0], q[1] || 'w', q[2] || '-', q[3] || '-', q[4] || '0', q[5] || '1'].join(' '); empezar([{ f: new AjedrezReglas.Chess(t).fen() }]); return; }
        var g = new AjedrezReglas.Chess(); g.loadPgn(t); var h = g.history({ verbose: true }); if (!h.length) throw 0; empezar([{ f: h[0].before }].concat(h.map(function (m) { return { f: m.after, u: [m.from, m.to] }; })), 0);
      } catch (x) { er.textContent = 'No pudimos leerla. Pegá una partida en PGN (con las piezas en inglés: N, B, R, Q, K) o una posición FEN.'; }
    };
  });
  var abrirA = null; (function () { var b = $id('ajAb'), f = b; abrirA = function () { f.click(); }; })();

  /* ---------- Frase en el Inicio ---------- */
  function pintarF() { var c = $id('ajF'), f = D.frase; if (!c) { c = document.createElement('div'); c.id = 'ajF'; c.className = 'card'; $id('sec-inicio').appendChild(c); } c.classList.toggle('oculto', !f); if (f) c.innerHTML = '<div class="aj-fr">“' + e(f.t) + '”<small><b>' + e(f.a) + '</b> · ' + e(f.f) + '</small></div>'; }

  function aviso() { var p = D.problema; window.problemaHoy = p && p.p ? (p.hecho === null ? (p.racha ? 'Seguí tu racha de ' + cant(p.racha, 'día', 'días') : 'Encontrá la mejor jugada') : 'Ya lo hiciste. Mañana hay otro') : ''; if (window.repintarInicio) repintarInicio(); }
  var firma = '';
  function cargar() {
    if (!token) return; var n = ++pedido;
    if (!D) $id('ajP').innerHTML = '<div class="muted">Cargando…</div>';
    api('ajedrezSocio', token).then(function (r) { if (n !== pedido) return; var f = JSON.stringify(r); if (f === firma) return; firma = f; var sigue = enJuego && D && D.hoy === r.hoy; D = r; aviso(); pintarF(); if (!sigue) pintarP(); pintarG(); pintarM(); pintarL(); }).catch(function (x) { if (n === pedido && !D && !sesionVencida(x)) $id('ajP').innerHTML = '<div class="error">' + e(msgError(x)) + '</div>'; });
  }
  var pPrev = window.pintar; window.pintar = pintar = function (d) { var r = pPrev.apply(this, arguments); if (!T) { T = setTimeout(function () { T = null; cargar(); }, 60); } return r; };
  var gt = window.guardarToken; window.guardarToken = guardarToken = function (t) { D = null; firma = ''; usuG = null; $id('ajG').innerHTML = ''; vistos = {}; car.className = ''; window.desafioHoy = null; return gt.apply(this, arguments); };
})();

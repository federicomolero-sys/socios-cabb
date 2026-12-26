/* Comisión CABB — Circuitos y torneos, dentro de Eventos.
 *  - Circuito: grupo de torneos del año con su tabla acumulativa (Auspiciantes, categorías, ligas).
 *  - Torneo: posiciones y rondas leídas de Chess-Results, o una tabla pegada de Excel.
 */
(function () {
  function $id(id) { return document.getElementById(id); }
  function e(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML.replace(/"/g, '&quot;'); }
  function cant(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }
  function hoyIso() { var h = new Date(); return h.getFullYear() + '-' + ('0' + (h.getMonth() + 1)).slice(-2) + '-' + ('0' + h.getDate()).slice(-2); }
  function borra() { return !window.tiene || window.tiene('borrar'); }
  function soySuper() { return !!(window.permisosYo && window.permisosYo.super); }
  function mal(x) { toast(msg(x)); }
  var T = window.Torneos, num = T.num;
  var css = document.createElement('style');
  css.textContent = '.ci-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}.ci-top h2{margin:0 0 2px}.ci-pub{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid var(--linea);border-radius:12px;padding:10px 12px;margin:10px 0 12px;font-size:14px}.ci-pub b{display:block}.ci-pub span.ox{flex:1;color:var(--gris);font-size:12.5px}.ci-pub span.ox b{color:var(--tinta);font-size:14.5px}' +
    '.ci-ins.va{flex-wrap:wrap}.ci-ins.va .ox{flex:1 0 100%}.ci-ins.va .ci-eng{flex:1}.in-op{border:1px solid var(--linea);border-radius:12px;padding:12px;margin:0 0 10px}.in-ch{display:flex;gap:10px;align-items:center;margin:0;min-height:44px;color:var(--gris);font-size:13px;cursor:pointer}.in-ch input{width:22px;height:22px;flex:none;margin:0}.in-ch b{display:block;font-size:15.5px;color:var(--tinta)}.ci-acc{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.ci-acc .btn{flex:1;min-width:120px;margin:0;padding:11px 8px;font-size:14px}.ci-eng{border:1px solid var(--linea);background:#fff;border-radius:12px;padding:9px 12px;font-size:14px;white-space:nowrap}' +
    '.ci-or{display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--linea);font-size:14.5px}.ci-or .ox{flex:1}.ci-or button{width:38px;height:36px;border:1px solid var(--linea);background:#fff;border-radius:9px;font-size:15px}.ci-or button:disabled{opacity:.3}.ci-or .no{color:var(--gris)}.ci-or b{width:20px;color:var(--ok)}' +
    '.ci-fe{display:grid;grid-template-columns:1fr 84px;gap:10px;align-items:center;padding:7px 0;border-top:1px solid var(--linea);font-size:14px}.ci-fe input{padding:8px;text-align:center}.ci-fe small{display:block;color:var(--gris)}#vEventos.circ #evcLista,#vEventos.circ #evFiltros,#vEventos.circ>.cj-pie{display:none!important}#vEventos:not(.circ) #ciLista{display:none}#vCircuito,#vTorneo{padding-bottom:84px}.ci-det{margin:12px 0}.ci-det summary{cursor:pointer;color:var(--azul2);font-size:14px}';
  document.head.appendChild(css);

  /* ---------- Lista: solapa Circuitos dentro de Eventos ---------- */
  var vE = $id('vEventos'), sol = $id('evSolapas'), b = document.createElement('button'); b.type = 'button'; b.dataset.s = 'circ'; b.textContent = 'Circuitos'; sol.appendChild(b);
  var cl = document.createElement('div'); cl.id = 'ciLista'; vE.appendChild(cl);
  sol.addEventListener('click', function (ev) {
    var x = ev.target.closest('button'); if (!x) return; var es = x.dataset.s === 'circ'; vE.classList.toggle('circ', es);
    if (!es) return; ev.stopImmediatePropagation(); sol.querySelectorAll('button').forEach(function (y) { y.classList.toggle('on', y === x); }); cargarLista();
  }, true);
  var L = null;
  function cargarLista() {
    if (!L) cl.innerHTML = '<div class="cargando">Cargando…</div>';
    return api('adminTorneos', token).then(function (r) { L = r; pintarLista(); return r; }).catch(function (x) { if (!L) cl.innerHTML = '<div class="error">' + e(msg(x)) + '</div>'; else mal(x); });
  }
  function datosEventos() { return L ? Promise.resolve(L) : api('adminTorneos', token).then(function (r) { L = r; return r; }); }
  function oculto(x) { return x.publicado ? '' : ' <i class="gs-tag" style="font-style:normal">oculto</i>'; }
  function filaT(t, pre, aus) {
    var a = aus && aus[t.idAus];
    return '<button type="button" class="cj-mov" data-to="' + e(t.id) + '"><span class="mg-ic">' + (pre || '🏆') + '</span>' + (a && a.logo ? '<span class="au-l" style="width:64px;height:40px;flex:none;border:0;padding:0"><img src="' + e(a.logo) + '" alt=""></span>' : '') + '<span class="i"><b>' + e(t.nombre) + '</b><span>' + [t.fecha, t.jugadores ? cant(t.jugadores, 'jugador', 'jugadores') : 'sin datos todavía', t.jugadores && !t.fin ? 'ronda ' + t.ronda + (t.total ? ' de ' + t.total : '') : '', t.fin && t.ganador ? '🥇 ' + T.nombreLargo(t.ganador) : ''].filter(String).map(e).join(' · ') + '</span></span><span class="f">›</span></button>';
  }
  function pintarLista() {
    var anios = []; L.circuitos.forEach(function (c) { if (anios.indexOf(c.anio) < 0) anios.push(c.anio); });
    cl.innerHTML = anios.map(function (a) {
      return '<div class="cj-dia">' + a + '</div>' + L.circuitos.filter(function (c) { return c.anio === a; }).map(function (c) {
        return '<button type="button" class="cj-mov" data-ci="' + e(c.id) + '"><span class="mg-ic">' + (c.modo === 'grupo' ? '🗂️' : '📊') + '</span><span class="i"><b>' + e(c.nombre) + oculto(c) + '</b><span>' + (c.fechas ? c.jugadas + ' de ' + cant(c.fechas, c.modo === 'grupo' ? 'torneo' : 'fecha', c.modo === 'grupo' ? 'torneos' : 'fechas') : 'Sin torneos todavía') + (c.podio.length ? '<br>🥇 ' + e(T.nombreLargo(c.podio[0].n)) + ', ' + num(c.podio[0].t) : '') + '</span></span><span class="f">›</span></button>';
      }).join('');
    }).join('') + (L.sueltos.length ? '<div class="cj-dia">Torneos sueltos</div>' + L.sueltos.map(function (t) { return filaT(t); }).join('') : '') +
      (L.circuitos.length || L.sueltos.length ? '' : '<div class="cj-vac">Un circuito junta varios torneos del año y arma solo la tabla acumulativa.<br>Creá el primero con el botón de abajo.</div>') +
      '<div class="cj-dia">Auspiciantes</div><button type="button" class="cj-mov" data-n="a"><span class="mg-ic">🤝</span><span class="i"><b>' + (L.auspiciantes.length ? cant(L.auspiciantes.length, 'auspiciante', 'auspiciantes') : 'Cargar auspiciantes') + '</b><span>Logo, información y redes de cada uno</span></span><span class="f">›</span></button>' +
      '<div class="cj-pie"><div><button type="button" class="cl-p2" data-n="t">＋ Torneo suelto</button><button type="button" class="cl-p1" data-n="c">＋ Circuito</button></div></div>';
  }
  cl.addEventListener('click', function (ev) {
    var x = ev.target.closest('[data-ci],[data-to],[data-n]'); if (!x) return;
    if (x.dataset.ci) abrirCircuito(x.dataset.ci); else if (x.dataset.to) abrirTorneo(x.dataset.to); else if (x.dataset.n === 'a') abrirAus(); else if (x.dataset.n === 'c') formCircuito(null); else formTorneo({});
  });
  function verCircuitos() { ir('eventos'); sol.querySelector('[data-s=circ]').click(); }

  /* ---------- Vistas ---------- */
  function seccion(id) { var s = document.createElement('section'); s.id = id; s.className = 'oculto'; document.querySelector('.wrap').appendChild(s); VISTAS.push(id); new MutationObserver(function () { document.body.classList.toggle('en-torneos', !s.classList.contains('oculto')); }).observe(s, { attributes: true, attributeFilter: ['class'] }); return s; }
  css.textContent += 'body.en-torneos .toast{bottom:calc(140px + env(safe-area-inset-bottom))}';
  var vC = seccion('vCircuito'), vT = seccion('vTorneo'), C = null, tab = 'tabla', O = null, tabT = 'pos', volverT = '';
  function publicar(si, que) { return '<label class="ci-pub"><span class="ox"><b>Publicar en la app</b>' + (si ? 'Los socios ' + que + ' ven en Eventos' : 'Por ahora lo ve solo la comisión') + '</span><span class="sw"><input type="checkbox" data-pub="1"' + (si ? ' checked' : '') + '><i></i></span></label>'; }
  function tabs(l, on) { return '<div class="cj-tabs">' + l.map(function (x) { return '<button type="button" data-tab="' + x[0] + '"' + (on === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>'; }

  function abrirCircuito(id, t) {
    mostrar('vCircuito'); if (!C || C.id !== id) { C = null; tab = 'tabla'; vC.innerHTML = '<button class="volver" type="button" data-a="volver">‹ Circuitos</button><div class="cargando">Cargando…</div>'; } if (t) tab = t;
    return api('adminCircuito', token, id).then(function (r) { C = r; pintarC(); }).catch(function (x) { if (C) mal(x); else vC.innerHTML = '<button class="volver" type="button" data-a="volver">‹ Circuitos</button><div class="error">' + e(msg(x)) + '</div>'; });
  }
  var REG = 'Se juega con el reglamento de la FIDE.\nPrimera jugada imposible: se le agrega tiempo al rival (lo determina el árbitro).\nSegunda jugada imposible: pierde la partida.';
  var DES = function () { return { primeros: 'Más primeros puestos', segundos: 'Más segundos puestos', mejor: 'Mejor resultado en una fecha', presencias: 'Más fechas jugadas', ultima: 'Mejor resultado en la última fecha', des1: suma(0), des2: suma(1), des3: suma(2) }; };
  function suma(i) { var n = C && C.des && C.des[i] ? String(C.des[i]).replace(/ Tie-Break.*|\s*\(.*/g, '') : ''; return 'Suma del desempate ' + (i + 1) + ' de Chess-Results' + (n ? ' (' + n + ')' : ''); }
  function plataI(n) { return '$ ' + Math.round(n).toLocaleString('es-AR'); }
  function valI(v) { return v.socio > 0 || v.externo > 0 ? plataI(v.socio) + (v.externo ? ' (no socios ' + plataI(v.externo) + ')' : '') : 'gratis'; }
  function inscH() { // valor, anotados y pagos del circuito
    var i = C.insc || { fechas: [] }, t = i.todo, l = [], todos = i.fechas.concat(t || []), av = todos.reduce(function (a, x) { return a + x.avisaron; }, 0), hay = t || i.porFecha || i.fechas.length;
    if (t) l.push('<b style="display:inline;font-size:13px">Circuito completo:</b> ' + (t.abierta ? e(valI(t)) + ', hasta el ' + e(t.hastaTxt) + (t.lleno ? ' · cupo completo' : '') : 'cerrada') + ' · ' + cant(t.anotados, 'anotado', 'anotados'));
    if (i.porFecha) l.push('<b style="display:inline;font-size:13px">Por fecha:</b> ' + e(valI(i.porFecha)) + ' · ' + (i.fechas.length ? cant(i.fechas.reduce(function (a, x) { return a + x.anotados; }, 0), 'inscripción', 'inscripciones') : 'se abre cuando sumes fechas con su día') + (i.sinDia ? '<br>A ' + cant(i.sinDia, 'fecha', 'fechas') + ' le falta el día.' : ''));
    if (av) l.push('<b style="display:inline;font-size:13px;color:#a86b00">' + cant(av, 'pago', 'pagos') + ' a confirmar en Avisos</b>'); if (hay && !C.publicado) l.push('Los socios la ven cuando publiques el circuito.');
    return '<div class="ci-pub ci-ins' + (hay ? ' va' : '') + '"><span class="ox"><b>✍️ Inscripción</b>' + (l.join('<br>') || 'Que los socios se anoten y paguen desde su app') + '</span><button type="button" class="ci-eng" data-a="insc">' + (hay ? 'Editar' : 'Abrir') + '</button>' + (todos.length ? '<button type="button" class="ci-eng" data-a="anotados">Ver anotados</button>' : '') + '</div>';
  }
  function verAnotados() {
    var i = C.insc, l = (i.todo ? [Object.assign({ n: 'Circuito completo', c: '📊' }, i.todo)] : []).concat(i.fechas.map(function (f) { return Object.assign({ n: f.nombre + ' · ' + f.fecha, c: '📅' }, f); })); if (l.length === 1) { abrirEvento(l[0].evento); return; }
    abrirHojaC('Anotados', l.map(function (x) { return '<button type="button" class="cj-mov" data-ve="' + e(x.evento) + '"><span class="mg-ic">' + x.c + '</span><span class="i"><b>' + e(x.n) + '</b><span>' + cant(x.anotados, 'anotado', 'anotados') + ' · ' + (x.pagaron === 1 ? '1 pagó' : x.pagaron + ' pagaron') + (x.avisaron ? ' · ' + x.avisaron + ' a confirmar' : '') + '</span></span><span class="f">›</span></button>'; }).join('') + (i.todo && i.todo.anotados && i.fechas.length ? '<p class="muted">Los del circuito completo juegan todas las fechas.</p>' : ''), function (ev) { var x = ev.target.closest('[data-ve]'); if (x) { cerrarHojaC(); abrirEvento(x.dataset.ve); } });
  }
  function formInsc() {
    var i = C.insc || { fechas: [] }, t = i.todo, f = i.porFecha, ab = !!(t && t.abierta), n = function (v) { return v ? String(v) : ''; }, chk = function (id, si, a, b2) { return '<label class="in-ch"><input type="checkbox" id="' + id + '"' + (si ? ' checked' : '') + '><span><b>' + a + '</b>' + b2 + '</span></label>'; }, val = function (k, v) { return '<div class="fila2"><div><label for="' + k + 'S">Valor para socios</label><input id="' + k + 'S" type="number" min="0" inputmode="numeric" value="' + n(v && v.socio) + '" placeholder="Vacío: gratis"></div><div><label for="' + k + 'X">Para no socios</label><input id="' + k + 'X" type="number" min="0" inputmode="numeric" value="' + n(v && v.externo) + '" placeholder="Opcional"></div></div>'; };
    var c = abrirHojaC('Inscripción a ' + e(C.nombre) + ' ' + C.anio, '<p class="muted" style="margin-top:0">Marcá una o las dos. Si marcás las dos, cada socio elige.</p>' +
      '<div class="in-op">' + chk('inT', ab || !(t || f), 'Circuito completo', 'Paga una vez y juega todas las fechas') + '<div id="inTd">' + val('inT', t) + '<label for="inH">¿Hasta qué día se pueden anotar?</label><input id="inH" type="date" min="' + hoyIso() + '" value="' + (ab ? t.hasta : '') + '"><label for="inC">Cupo (opcional)</label><input id="inC" type="number" min="0" inputmode="numeric" value="' + n(t && t.cupo) + '" placeholder="Sin límite"></div></div>' +
      '<div class="in-op">' + chk('inF', !!f, 'Por fecha', 'Paga solo las fechas que juega') + '<div id="inFd">' + val('inF', f) + '<p class="muted" style="margin:8px 0 0">Vale para cada fecha que cargues con su día, y se puede anotar hasta ese mismo día.</p></div></div>' +
      (i.fechas.concat(t || []).some(function (x) { return x.anotados; }) ? '<p class="muted">Si cambiás un valor, los que ya se anotaron mantienen el suyo.</p>' : '') + '<button type="button" class="btn verde" data-in="ok">Guardar</button><div class="error" id="inE" role="alert"></div>', function (ev) {
      var x = ev.target.closest('[data-in]'); if (!x) return; var si = $id('inT').checked, sf = $id('inF').checked, d = { todo: si ? { socio: $id('inTS').value, externo: $id('inTX').value, hasta: $id('inH').value, cupo: $id('inC').value } : null, porFecha: sf ? { socio: $id('inFS').value, externo: $id('inFX').value } : null }; $id('inE').textContent = '';
      if (si && !d.todo.hasta) { $id('inE').textContent = 'Elegí hasta qué día se pueden anotar al circuito completo.'; return; } if (!si && !sf && !(t || f)) { $id('inE').textContent = 'Marcá al menos una forma de anotarse.'; return; }
      var tx = function (v) { return Number(v.socio) > 0 ? '<b>' + plataI(Number(v.socio)) + '</b>' : '<b>gratis</b>'; }, op = [si ? 'al circuito completo por ' + tx(d.todo) : '', sf ? 'a cada fecha por ' + tx(d.porFecha) : ''].filter(String).join(' o ').replace(/por <b>gratis/g, '<b>gratis');
      preguntar({ txt: op ? 'Los socios se van a poder anotar ' + op + '.' : 'Se cierra la inscripción: nadie más se puede anotar. Los que ya están anotados pueden seguir pagando.', si: op ? 'Sí, guardar' : 'Sí, cerrar' }).then(function () { ocupado(x, true, 'Guardando…'); return api('adminCircuitoInscripcion', token, C.id, d); })
        .then(function (r) { C.insc = r; L = null; cerrarHojaC(); toast(op ? 'Guardado' : 'Inscripción cerrada'); pintarC(); }).catch(function (er) { ocupado(x, false); if ($id('inE')) $id('inE').textContent = msg(er); });
    });
    function ver() { $id('inTd').classList.toggle('oculto', !$id('inT').checked); $id('inFd').classList.toggle('oculto', !$id('inF').checked); } $id('inT').onchange = $id('inF').onchange = ver; ver();
  }
  function pintarC() {
    var g = C.cfg.modo === 'grupo', hay = C.tabla.length, h; if (g) tab = 'fechas'; var D = DES();
    h = '<button class="volver" type="button" data-a="volver">‹ Circuitos</button><div class="ci-top"><div><h2>' + e(C.nombre) + ' ' + C.anio + '</h2><div class="muted">' + (g ? 'Cada torneo con su propia tabla' : (C.cfg.modo === 'escala' ? 'Puntos por puesto' : 'Suma los puntos de cada torneo') + (C.cfg.descartar ? ' · se descartan ' + C.cfg.descartar : '') + (C.cfg.presencia ? ' · +' + num(C.cfg.presencia) + ' por jugar' : '')) + '</div></div><button type="button" class="ci-eng" data-a="cfg">⚙️ Editar</button></div>' +
      publicar(C.publicado, 'lo') + inscH() + (g ? '' : tabs([['tabla', 'Tabla'], ['podio', 'Podio y premios'], ['fechas', 'Fechas']], tab));
    if (tab === 'fechas') h += (C.fechas.map(function (t, i) { return filaT(t, '<b>' + (i + 1) + '</b>', C.aus); }).join('') || '<div class="cj-vac">Sumá el primer torneo con el botón de abajo.</div>') + '<div class="cj-pie"><div>' + (C.fechas.some(function (t) { return t.jugadores; }) ? '<button type="button" class="cl-p2" data-a="imprimir">🖨️ Imprimir</button>' : '') + '<button type="button" class="cl-p1" data-a="fecha">＋ Sumar ' + (g ? 'torneo' : 'fecha') + '</button></div></div>';
    else if (!hay) h += '<div class="cj-vac">Cuando cargues la primera fecha, la tabla se arma sola.</div><button type="button" class="btn" data-a="fecha">＋ Sumar fecha</button>';
    else if (tab === 'tabla') h += '<div class="muted" style="margin:0 4px 8px">Tocá un jugador para corregirlo.' + (C.tabla.some(function (j) { return j.bono || Object.keys(j.f).some(function (x) { return j.f[x].o !== undefined; }); }) ? ' En <span class="co" style="color:#a86b00;font-weight:700">naranja</span>, lo corregido a mano.' : '') + '</div>' + T.tablaCircuito(C, { tocar: true }) +
      (C.cfg.orden.length ? '<div class="tq-nota">Si empatan: ' + C.cfg.orden.map(function (o) { return D[o].toLowerCase(); }).join(', después ').replace(/chess-results/g, 'Chess-Results') + '.</div>' : '') + '<div class="cj-pie"><div><button type="button" class="cl-p2" data-a="imprimir">🖨️ Imprimir</button><button type="button" class="cl-p1" data-a="fecha">＋ Sumar fecha</button></div></div>';
    else h += podioTab(C, C.cfg.premios);
    if (tab === 'fechas') h += '<details class="ci-det"><summary>Más opciones</summary><button type="button" class="btn sec" data-a="repetir">Repetir para ' + (C.anio + 1) + ' (con las fechas vacías)</button>' + (soySuper() ? '<button type="button" class="btn peligro" data-a="borrar">🗑️ Borrar el circuito</button>' : '') + '</details>';
    vC.innerHTML = h;
  }
  function bloqueada() { toast('El navegador bloqueó la ventana: permití las ventanas emergentes.'); }
  function imprimirC() {
    var g = C.cfg.modo === 'grupo', b2 = function (q, t, s) { return '<button type="button" class="cj-mov" data-im="' + q + '"><span class="mg-ic">🖨️</span><span class="i"><b>' + t + '</b><span>' + s + '</span></span><span class="f">›</span></button>'; };
    abrirHojaC('¿Qué imprimimos?', (g ? b2('fechas', 'Todos los torneos', 'Uno por hoja, con ascensos y descensos') : b2('acum', 'Tabla acumulada', 'Total y puntos de cada fecha') + b2('todo', 'Tabla acumulada y todas las fechas', 'La carpeta completa del circuito') + b2('fechas', 'Solo las fechas', 'La clasificación de cada una, una por hoja')) + '<p class="muted">Para imprimir una sola ' + (g ? 'categoría' : 'fecha') + ', entrá en ella y tocá Imprimir.</p>', function (ev) {
      var x = ev.target.closest('[data-im]'); if (!x) return; var q = x.dataset.im; if (q === 'acum') { cerrarHojaC(); if (!T.imprimir(C, 'acum')) bloqueada(); return; }
      var w = T.ventana(); if (!w) { bloqueada(); return; } cerrarHojaC(); (g ? Promise.resolve(C) : api('adminCircuito', token, C.id, true)).then(function (r) { T.imprimir(r, q, w); }).catch(function (er) { w.close(); mal(er); });
    });
  }
  function imprimirT() {
    var d = O.datos, l = []; if (d && d.filas.length) l.push(['pos', 'Posiciones', 'Clasificación, desempates y reglas']); if (d && d.mesas && d.mesas.length) l.push(['mesas', 'Ronda ' + d.rMesas, 'Mesas y rivales, para colgar en la sala']); l.push(['reglas', 'Cartel con ritmo y reglas', 'Letra grande, para pegar en la pared']);
    abrirHojaC('¿Qué imprimimos?', l.map(function (y) { return '<button type="button" class="cj-mov" data-im="' + y[0] + '"><span class="mg-ic">🖨️</span><span class="i"><b>' + y[1] + '</b><span>' + y[2] + '</span></span><span class="f">›</span></button>'; }).join(''), function (ev) { var x = ev.target.closest('[data-im]'); if (!x) return; cerrarHojaC(); if (!T.imprimir(O, x.dataset.im)) bloqueada(); });
  }
  function podioTab(x, pr) {
    return T.podioHtml(x) + '<div class="ci-acc"><button type="button" class="btn verde" data-a="img">📲 Compartir imagen</button><button type="button" class="btn sec" data-a="imprimir">🖨️ Imprimir</button></div>' +
      '<div class="cj-dia">Premios especiales</div>' + (pr || []).map(function (p, i) { return '<button type="button" class="cj-mov" data-pr="' + i + '"><span class="mg-ic">🎖️</span><span class="i"><b>' + e(p.t) + '</b><span>' + (p.n ? e(T.nombreLargo(p.n)) : 'Falta elegir quién lo gana') + '</span></span><span class="f">›</span></button>'; }).join('') + '<button type="button" class="btn sec" data-a="premio">＋ Agregar un premio</button>';
  }
  function compartir(x, b2) { ocupado(b2, true, 'Armando…'); T.compartirPodio(x).catch(mal).then(function () { ocupado(b2, false); }); }
  vC.addEventListener('change', function (ev) {
    if (!ev.target.dataset.pub) return; var i = ev.target, si = i.checked;
    preguntar({ txt: si ? 'Los socios van a ver <b>' + e(C.nombre) + '</b> en su app, con todas sus fechas.' : '<b>' + e(C.nombre) + '</b> deja de verse en la app de los socios.', si: si ? 'Sí, publicar' : 'Sí, ocultar' }).then(function () { return api('adminCircuitoPublicar', token, C.id, si); }).then(function () { C.publicado = si; L = null; toast(si ? 'Publicado' : 'Oculto'); pintarC(); }).catch(function (x) { i.checked = !si; mal(x); });
  });
  vC.addEventListener('click', function (ev) {
    var x = ev.target.closest('[data-a],[data-tab],[data-j],[data-to],[data-pr]'); if (!x) return; var d = x.dataset;
    if (d.tab) { tab = d.tab; pintarC(); } else if (d.to) { volverT = C.id; abrirTorneo(d.to); } else if (d.j) corregir(C.tabla.filter(function (j) { return j.k === d.j; })[0]);
    else if (d.pr) formPremio('c', C, C.cfg.premios, Number(d.pr));
    else if (d.a === 'volver') verCircuitos(); else if (d.a === 'cfg') formCircuito(C); else if (d.a === 'insc') formInsc(); else if (d.a === 'anotados') verAnotados(); else if (d.a === 'fecha') formTorneo({ idCircuito: C.id }); else if (d.a === 'premio') formPremio('c', C, C.cfg.premios, -1);
    else if (d.a === 'imprimir') imprimirC(); else if (d.a === 'img') compartir(C, x);
    else if (d.a === 'repetir') preguntar({ txt: 'Se crea <b>' + e(C.nombre) + ' ' + (C.anio + 1) + '</b> con las mismas reglas, sin fechas ni resultados. El de ' + C.anio + ' queda como está.', si: 'Sí, crear' }).then(function () { return api('adminCircuitoRepetir', token, C.id); }).then(function (r) { L = null; toast('Listo'); abrirCircuito(r.id, 'fechas'); }).catch(mal);
    else if (d.a === 'borrar') preguntar({ borrar: true, txt: 'Vas a borrar <b>' + e(C.nombre) + ' ' + C.anio + '</b> con sus ' + cant(C.fechas.length, 'fecha', 'fechas') + ', correcciones y premios. No se puede deshacer.', si: 'Sí, borrar' }).then(function () { return api('adminCircuitoBorrar', token, C.id); }).then(function () { L = null; C = null; toast('Circuito borrado'); verCircuitos(); }).catch(mal);
  });

  /* ---------- Reglas del circuito ---------- */
  function formCircuito(c) {
    var F1 = '25, 18, 15, 12, 10, 8, 6, 4, 2, 1', f = c ? c.cfg : { modo: 'suma', escala: [], empate: 'desempate', presencia: 0, descartar: 0, clasifican: 0, orden: ['primeros', 'segundos', 'ultima', 'presencias'] };
    if (!c) C = null; var modo = f.modo, D = DES(), orden = f.orden.slice(), resto = Object.keys(D).filter(function (k) { return orden.indexOf(k) < 0; });
    var ch = abrirHojaC(c ? 'Reglas del circuito' : 'Nuevo circuito', '<div style="display:grid;grid-template-columns:1fr 100px;gap:8px"><div><label>Nombre</label><input id="ciN" maxlength="60" value="' + e(c ? c.nombre : '') + '" placeholder="Ej.: Auspiciantes"></div><div><label>Año</label><input id="ciA" type="number" value="' + (c ? c.anio : new Date().getFullYear()) + '"></div></div>' +
      '<label>¿Cómo se suma?</label><div class="cj-ch" id="ciM"><button type="button" data-m="suma">Puntos de cada torneo</button><button type="button" data-m="escala">Puntos por puesto</button><button type="button" data-m="grupo">No se suma: solo agrupar</button></div><div id="ciR"></div><label style="margin-top:16px">Ritmo de juego de sus torneos</label><input id="ciRi" maxlength="80" value="' + e(f.ritmo || '') + '" placeholder="Ej.: 15 minutos + 10 segundos"><label>Reglas de sus torneos</label><textarea id="ciRe" rows="4" maxlength="1500" style="font-size:14px">' + e(f.reglas || (c && c.reglasBase) || REG) + '</textarea><div class="muted">Valen para todas las fechas. En cada una las podés cambiar.</div><button type="button" class="btn verde" data-g="ok">' + (c ? 'Guardar' : 'Crear circuito') + '</button><div class="error" id="ciE"></div>', function (ev) {
      var x = ev.target.closest('button'); if (!x) return; var d = x.dataset;
      if (d.m) { leer(); modo = d.m; reglas(); } else if (d.f1) { $id('ciEs').value = F1; }
      else if (d.su !== undefined) { leer(); var i = Number(d.su), y = orden[i]; orden[i] = orden[i - 1]; orden[i - 1] = y; reglas(); } else if (d.sa) { leer(); orden = orden.filter(function (k) { return k !== d.sa; }); resto.push(d.sa); reglas(); } else if (d.po) { leer(); resto = resto.filter(function (k) { return k !== d.po; }); orden.push(d.po); reglas(); }
      else if (d.g) {
        leer(); $id('ciE').textContent = '';
        (c ? preguntar({ txt: 'La tabla de <b>' + e(c.nombre) + '</b> se vuelve a calcular con estas reglas.' }) : Promise.resolve()).then(function () {
          ocupado(x, true, 'Guardando…');
          return api('adminCircuitoGuardar', token, Object.assign({}, f, { id: c && c.id, nombre: $id('ciN').value, anio: $id('ciA').value, ritmo: $id('ciRi').value, reglas: $id('ciRe').value, modo: modo, orden: orden })).then(function (r) { L = null; cerrarHojaC(); toast('Guardado'); abrirCircuito(r.id, c ? tab : 'fechas'); });
        }).catch(function (er) { ocupado(x, false); if ($id('ciE')) $id('ciE').textContent = msg(er); });
      }
    });
    f = Object.assign({}, f);
    function leer() { if ($id('ciEs')) { f.escala = $id('ciEs').value.split(/[\s;]+/).map(function (x) { return x.replace(/^,+|,+$/g, ''); }).join(' ').replace(/\S+/g, function (x) { return (x.match(/,/g) || []).length > 1 ? x.replace(/,/g, ' ') : x; }).split(' ').filter(String).map(function (x) { return Number(x.replace(',', '.')) || 0; }); f.empate = $id('ciEm').value; } if ($id('ciP')) { f.presencia = Number(String($id('ciP').value).replace(',', '.')) || 0; f.descartar = Number($id('ciD').value) || 0; f.clasifican = Number($id('ciC').value) || 0; } }
    function reglas() {
      ch.querySelectorAll('#ciM button').forEach(function (x) { x.classList.toggle('on', x.dataset.m === modo); });
      $id('ciR').innerHTML = modo === 'grupo' ? '<p class="muted">Sirve para los torneos de categorías: quedan juntos, cada uno con su tabla y su podio.</p>' :
        (modo === 'escala' ? '<label>Puntos del 1º, 2º, 3º…</label><input id="ciEs" value="' + e(f.escala.map(num).join(' ') || F1.replace(/,/g, '')) + '"><button type="button" class="link" data-f1="1">Usar la escala de Fórmula 1</button><label>Si dos terminan con los mismos puntos en una fecha</label><select id="ciEm"><option value="desempate">Vale el puesto de Chess-Results</option><option value="repartir"' + (f.empate === 'repartir' ? ' selected' : '') + '>Se reparten los puntos de esos puestos</option></select>' : '') +
        '<div class="fila2"><div><label>Extra por jugar una fecha</label><input id="ciP" inputmode="decimal" value="' + num(f.presencia || 0) + '"></div><div><label>Fechas que se descartan</label><input id="ciD" type="number" min="0" value="' + (f.descartar || 0) + '"></div></div><label>¿Cuántos clasifican a una final? (0 = no hay)</label><input id="ciC" type="number" min="0" value="' + (f.clasifican || 0) + '">' +
        '<label style="margin-top:16px">Si empatan en la tabla anual, define en este orden</label>' + (orden.map(function (k, i) { return '<div class="ci-or"><b>' + (i + 1) + '</b><span class="ox">' + D[k] + '</span><button type="button" data-su="' + i + '" aria-label="Subir"' + (i ? '' : ' disabled') + '>↑</button><button type="button" data-sa="' + k + '" aria-label="No usar">✕</button></div>'; }).join('') || '<div class="muted">Sin desempate: comparten el puesto.</div>') +
        (resto.length ? '<label>No se usan</label>' + resto.map(function (k) { return '<div class="ci-or"><span class="ox no">' + D[k] + '</span><button type="button" data-po="' + k + '" aria-label="Usar">＋</button></div>'; }).join('') : '');
    }
    reglas();
  }

  /* ---------- Corregir a un jugador ---------- */
  function corregir(j) {
    var fs = C.fechas.filter(function (t) { return t.jugadores; }), so = C.socios[j.k], uni = Object.keys(C.cfg.alias).filter(function (a) { return C.cfg.alias[a] === j.k; });
    abrirHojaC(e(T.nombreLargo(j.n)), '<div class="cj-dat"><div><span>Puesto</span><b>' + j.pos + 'º con ' + num(j.t) + '</b></div><div><span>Socio</span><b>' + (so ? e(so.nombre) + ' (Nº ' + e(so.nro) + ')' : 'No lo reconocí como socio') + ' <button type="button" class="link" data-k="socio">cambiar</button></b></div></div><div class="cj-dia">Puntos por fecha</div>' +
      fs.map(function (t, i) { var y = j.f[t.id]; return '<div class="ci-fe"><span>' + (i + 1) + 'ª · ' + e(t.nombre) + (y && y.o !== undefined ? '<small>' + (y.o === null ? 'cargado a mano' : 'Original: ' + num(y.o)) + (y.m ? ' · ' + e(y.m) : '') + '</small>' : '') + '</span><input inputmode="decimal" data-fe="' + e(t.id) + '" data-v="' + (y ? num(y.p) : '') + '" value="' + (y ? num(y.p) : '') + '" placeholder="–"></div>'; }).join('') +
      '<div class="ci-fe"><span>Puntos de más o de menos<small>Bonificación o descuento en el total</small></span><input data-bo="1" data-v="' + (j.bono ? num(j.bono) : '') + '" value="' + (j.bono ? num(j.bono) : '') + '" placeholder="0"></div><label>Motivo (queda anotado)</label><input id="coM" maxlength="100" value="' + e(j.bonoM || '') + '"><p class="muted">Si vaciás una fecha corregida, vuelve el dato original.</p><button type="button" class="btn verde" data-k="ok">Guardar corrección</button>' +
      (uni.length ? '<button type="button" class="btn sec" data-k="separar">Separar: figura unido con otro nombre</button>' : '') + '<button type="button" class="btn sec" data-k="unir">Es la misma persona que otro de la tabla</button>', function (ev) {
      var k = ev.target.dataset.k; if (!k) return;
      if (k === 'ok') {
        var ch = Array.prototype.filter.call($id('hcHoja').querySelectorAll('[data-fe],[data-bo]'), function (i) { return i.value.trim() !== i.dataset.v; }), m = $id('coM').value, b2 = ev.target; if (!ch.length) { toast('No cambiaste ningún puntaje'); return; }
        preguntar({ txt: 'Vas a cambiar ' + cant(ch.length, 'puntaje', 'puntajes') + ' de <b>' + e(j.n) + '</b>. La tabla se ordena de nuevo.' }).then(function () {
          ocupado(b2, true, 'Guardando…'); return ch.reduce(function (p, i) { return p.then(function () { return api('adminCircuitoCorregir', token, C.id, j.k, i.dataset.fe || '', i.value.trim(), m); }); }, Promise.resolve());
        }).then(function () { cerrarHojaC(); toast('Corregido'); return abrirCircuito(C.id); }).catch(function (x) { ocupado(b2, false); mal(x); });
      } else if (k === 'separar') preguntar({ txt: 'Los dos nombres vuelven a figurar por separado.', si: 'Sí, separar' }).then(function () { return api('adminCircuitoUnir', token, C.id, j.k, ''); }).then(function () { cerrarHojaC(); toast('Separados'); abrirCircuito(C.id); }).catch(mal);
      else if (k === 'unir') elegirJugador('¿Con quién es la misma persona?', C.tabla.filter(function (x) { return x.k !== j.k; }), function (x) {
        preguntar({ txt: 'Todo lo de <b>' + e(j.n) + '</b> pasa a sumar para <b>' + e(x.n) + '</b>.', si: 'Sí, unir' }).then(function () { return api('adminCircuitoUnir', token, C.id, j.k, x.k); }).then(function () { cerrarHojaC(); toast('Unidos'); abrirCircuito(C.id); }).catch(mal);
      }); else if (k === 'socio') elegirSocio(j.k, j.n, function () { abrirCircuito(C.id); });
    });
  }
  function elegirJugador(tit, l, fn) {
    var c = abrirHojaC(tit, '<input id="ejB" type="search" placeholder="Buscar" autocomplete="off"><div id="ejL" style="margin-top:8px"></div>', function (ev) { var x = ev.target.closest('[data-ej]'); if (x) fn(l[Number(x.dataset.ej)]); });
    function p() { var v = filtrarTexto(l, $id('ejB').value, function (x) { return x.n; }); $id('ejL').innerHTML = l.map(function (x, i) { return v.indexOf(x) >= 0 ? '<button type="button" class="cj-mov" data-ej="' + i + '"><span class="i"><b>' + e(x.n) + '</b>' + (x.sub ? '<span>' + e(x.sub) + '</span>' : '') + '</span></button>' : ''; }).join('') || '<div class="cj-vac">Sin resultados</div>'; }
    c.querySelector('#ejB').oninput = p; p();
  }
  function elegirSocio(k, n, luego) {
    api('adminSocios', token).then(function (l) {
      var o = [{ n: 'No es socio', no: 1 }, { n: 'Que lo busque el sistema', auto: 1 }].concat(l.filter(function (s) { return s.estado !== 'Baja'; }).map(function (s) { return { n: s.apellido + ', ' + s.nombre, sub: 'Nº ' + s.nro, nro: s.nro }; }));
      elegirJugador('¿Qué socio es ' + e(T.nombreLargo(n)) + '?', o, function (x) { api('adminVincularJugador', token, k, x.no ? 'no' : x.auto ? '' : x.nro).then(function () { cerrarHojaC(); toast('Guardado'); luego(); }).catch(mal); });
    }).catch(mal);
  }

  /* ---------- Premios especiales ---------- */
  function jugadoresDe(x) { return x.tabla ? x.tabla.map(function (j) { return { k: j.k, n: j.n, pos: j.pos, elo: j.elo }; }) : ((x.datos && x.datos.filas) || []).map(function (f) { return { k: T.clave(f[1]), n: f[1], pos: f[0], elo: f[2] }; }); }
  function formPremio(que, x, lista, i) {
    lista = (lista || []).slice(); var p = i >= 0 ? Object.assign({}, lista[i]) : { t: '', tipo: '', k: '', n: '' }, J = jugadoresDe(x), S = x.socios || {};
    var TIPOS = [['dama', 'Mejor dama'], ['sub', 'Mejor sub 18'], ['mas', 'Mejor mayor de 60'], ['sinelo', 'Mejor sin Elo'], ['', 'Otro']];
    var cumple = function (j) { var s = S[j.k], nn = Number((/(\d+)/.exec($id('prT') ? $id('prT').value : p.t) || [])[1]); return p.tipo === 'dama' ? s && s.gen === 'F' : p.tipo === 'sub' ? s && s.edad !== null && s.edad <= (nn || 18) : p.tipo === 'mas' ? s && s.edad !== null && s.edad >= (nn || 60) : p.tipo === 'sinelo' ? !j.elo : false; };
    var c = abrirHojaC(i >= 0 ? 'Premio' : 'Nuevo premio', '<div class="cj-ch" id="prK">' + TIPOS.map(function (t, k) { return '<button type="button" data-ti="' + k + '">' + t[1] + '</button>'; }).join('') + '</div><label>Nombre del premio</label><input id="prT" maxlength="50" value="' + e(p.t) + '" placeholder="Ej.: Mejor sub 14, Categoría 3ra…"><label>¿Quién lo gana?</label><select id="prJ"></select><div class="muted" id="prA" style="margin-top:4px"></div><button type="button" class="btn verde" data-pk="ok">Guardar premio</button>' + (i >= 0 ? '<button type="button" class="btn peligro" data-pk="no">Quitar premio</button>' : '') + '<div class="error" id="prE"></div>', function (ev) {
      var d = ev.target.dataset;
      if (d.ti) { p.tipo = TIPOS[Number(d.ti)][0]; $id('prT').value = p.tipo ? TIPOS[Number(d.ti)][1] : ''; p.k = ''; opciones(); if (!p.tipo) $id('prT').focus(); }
      else if (d.pk === 'ok') {
        var j = J.filter(function (y) { return y.k === $id('prJ').value; })[0]; p.t = $id('prT').value.trim(); if (!p.t) { $id('prE').textContent = 'Poné el nombre del premio.'; return; } p.k = j ? j.k : ''; p.n = j ? j.n : '';
        if (i >= 0) lista[i] = p; else lista.push(p); mandar(ev.target, 'Premio guardado');
      } else if (d.pk === 'no') preguntar({ borrar: true, txt: 'Vas a quitar el premio <b>' + e(p.t) + '</b>.', si: 'Sí, quitar' }).then(function () { lista.splice(i, 1); mandar(ev.target, 'Premio quitado'); }).catch(mal);
    });
    function mandar(b2, t) { ocupado(b2, true, 'Guardando…'); api('adminPremios', token, que, x.id, lista).then(function () { cerrarHojaC(); toast(t); return que === 'c' ? abrirCircuito(x.id) : abrirTorneo(x.id); }).catch(function (er) { ocupado(b2, false); mal(er); }); }
    function opciones() {
      var ok = p.tipo ? J.filter(cumple) : [], sel = p.k || (ok[0] && ok[0].k) || '', op = function (j) { return '<option value="' + e(j.k) + '"' + (j.k === sel ? ' selected' : '') + '>' + j.pos + 'º ' + e(j.n) + '</option>'; };
      $id('prJ').innerHTML = '<option value="">Elegí…</option>' + (ok.length ? '<optgroup label="Cumplen">' + ok.map(op).join('') + '</optgroup><optgroup label="Todos">' : '') + J.filter(function (j) { return ok.indexOf(j) < 0; }).map(op).join('') + (ok.length ? '</optgroup>' : '');
      $id('prA').textContent = !p.tipo ? '' : ok.length ? 'Te propongo al mejor ubicado que cumple. ' + (p.tipo === 'sinelo' ? '' : 'Solo conozco la edad y el género de los socios: revisá si hay un no socio más arriba.') : 'No encontré a nadie que cumpla entre los socios: elegilo a mano.';
      c.querySelectorAll('[data-ti]').forEach(function (b2) { var t = TIPOS[Number(b2.dataset.ti)]; b2.classList.toggle('on', t[0] === p.tipo && (!!p.tipo || !!$id('prT').value)); });
    }
    c.querySelector('#prT').addEventListener('input', function () { if (p.tipo === 'sub' || p.tipo === 'mas') { p.k = ''; opciones(); } });
    opciones();
  }

  /* ---------- Un torneo ---------- */
  function abrirTorneo(id, t) {
    mostrar('vTorneo'); if (!O || O.id !== id) { O = null; tabT = 'pos'; vT.innerHTML = '<div class="cargando">Cargando…</div>'; } if (t) tabT = t;
    return api('adminTorneo', token, id).then(function (r) { O = r; pintarT(); }).catch(function (x) { if (O) mal(x); else vT.innerHTML = '<button class="volver" type="button" data-a="volver">‹ Volver</button><div class="error">' + e(msg(x)) + '</div>'; });
  }
  function pintarT() {
    var d = O.datos, hayM = d && d.mesas && d.mesas.length, hayP = d && d.filas.length, falta = hayM && d.mesas.some(function (m) { return !/\d|½/.test(m[3]); }); if (tabT === 'mesas' && !hayM) tabT = 'pos';
    vT.innerHTML = '<button class="volver" type="button" data-a="volver">‹ Volver</button><div class="ci-top"><div><h2>' + e(O.nombre) + '</h2><div class="muted">' + [O.fecha, d ? (O.fin ? 'Terminado' : 'Ronda ' + O.ronda + (O.total ? ' de ' + O.total : '')) : 'Sin datos todavía', O.act ? 'leído el ' + O.act : ''].filter(String).map(e).join(' · ') + '</div></div><button type="button" class="ci-eng" data-a="ed">⚙️ Editar</button></div>' +
      T.banner(O) + (O.idCircuito ? '<p class="muted">Se publica junto con su circuito.</p>' : publicar(O.publicado, 'lo')) + (O.ritmo ? '' : '<div class="aviso" style="margin-top:10px">⏱️ Falta el <b>ritmo de juego</b>. Cargalo en Editar para que los socios lo vean.</div>') + T.info(O) + (O.tnr ? '<div class="ci-acc"><button type="button" class="btn" data-a="leer">🔄 Actualizar</button>' + (falta ? '<button type="button" class="btn verde" data-a="ronda">📣 Avisar la ronda ' + d.rMesas + '</button>' : '') + '<a class="btn sec" target="_blank" rel="noopener" href="' + e(O.link) + '">Chess-Results</a></div>' : '') +
      (d ? tabs([['pos', 'Posiciones']].concat(hayM ? [['mesas', 'Ronda ' + d.rMesas]] : []).concat(hayP ? [['podio', 'Podio y premios']] : []), tabT) + (tabT === 'mesas' ? T.mesas(O) : tabT === 'podio' && hayP ? podioTab(O, O.premios) : T.posiciones(O)) : '<div class="cj-vac">Cuando subas la primera ronda, tocá Actualizar.</div>') +
      '<div class="cj-pie"><div><button type="button" class="cl-p2" data-a="imprimir">🖨️ Imprimir</button><button type="button" class="cl-p1" data-a="asc">▲▼ Ascensos</button></div></div>' + (borra() ? '<details class="ci-det"><summary>Más opciones</summary>' + (O.idCircuito ? '<div class="fila2"><button type="button" class="btn sec" data-a="sube">↑ Antes</button><button type="button" class="btn sec" data-a="baja">↓ Después</button></div>' : '') + '<button type="button" class="btn peligro" data-a="quitar">🗑️ Quitar este torneo</button></details>' : '');
  }
  vT.addEventListener('change', function (ev) {
    if (!ev.target.dataset.pub) return; var i = ev.target, si = i.checked;
    preguntar({ txt: si ? 'Los socios van a ver <b>' + e(O.nombre) + '</b> en su app' + (O.tnr && !O.fin ? ', y se actualiza solo mientras se juega.' : '.') : 'Deja de verse en la app de los socios.', si: si ? 'Sí, publicar' : 'Sí, ocultar' }).then(function () { return api('adminTorneoPublicar', token, O.id, si); }).then(function () { O.publicado = si; L = null; toast(si ? 'Publicado' : 'Oculto'); pintarT(); }).catch(function (x) { i.checked = !si; mal(x); });
  });
  vT.addEventListener('click', function (ev) {
    var x = ev.target.closest('[data-a],[data-tab],[data-pr],[data-au]'); if (!x) return; var a = x.dataset.a;
    if (x.dataset.au) { api('adminAuspiciantes', token).then(function (l) { AU = l; formAus(l.filter(function (y) { return y.id === x.dataset.au; })[0], function () { abrirTorneo(O.id); }); }).catch(mal); return; }
    if (x.dataset.tab) { tabT = x.dataset.tab; pintarT(); } else if (x.dataset.pr) formPremio('t', O, O.premios, Number(x.dataset.pr));
    else if (a === 'volver') { if (volverT === 'evento' && window.evActual) abrirEvento(window.evActual.id); else if (O && O.idCircuito) abrirCircuito(O.idCircuito); else verCircuitos(); volverT = ''; }
    else if (a === 'ed') formTorneo(O); else if (a === 'premio') formPremio('t', O, O.premios, -1); else if (a === 'img') compartir(O, x);
    else if (a === 'imprimir') imprimirT(); else if (a === 'asc') formAscensos();
    else if (a === 'leer') { ocupado(x, true, 'Leyendo…'); api('adminTorneoLeer', token, O.id).then(function (r) { toast(r.cambio ? 'Actualizado: ronda ' + r.ronda : 'Al día: no hay rondas nuevas'); L = null; return abrirTorneo(O.id); }).catch(function (er) { ocupado(x, false); mal(er); }); }
    else if (a === 'ronda') preguntar({ txt: 'A cada socio que juega le llega a la app su mesa, el color y el rival de la ronda ' + O.datos.rMesas + '.', si: 'Sí, avisar' }).then(function () { toast('Avisando…'); return api('adminAvisarRonda', token, O.id); }).then(function (r) { toast(r.avisados ? 'Avisamos a ' + cant(r.avisados, 'socio', 'socios') + (r.sin ? ' · ' + r.sin + ' no tienen los avisos activados' : '') : 'Ninguno tiene activados los avisos en la app'); }).catch(mal);
    else if (a === 'sube' || a === 'baja') api('adminTorneoOrden', token, O.id, a === 'sube').then(function (r) { toast(r ? 'Orden cambiado' : 'Ya está en la punta'); }).catch(mal);
    else if (a === 'quitar') preguntar({ borrar: true, txt: 'Vas a quitar <b>' + e(O.nombre) + '</b>' + (O.idCircuito ? ': sus puntos dejan de sumar en el circuito.' : '.') + ' En Chess-Results no cambia nada.', si: 'Sí, quitar' }).then(function () { return api('adminTorneoQuitar', token, O.id); }).then(function () { var c = O.idCircuito; O = null; L = null; toast('Torneo quitado'); if (c) abrirCircuito(c); else verCircuitos(); }).catch(mal);
  });
  /* ---------- Ascensos y descensos ---------- */
  function formAscensos() {
    var J = O.datos ? O.datos.filas.map(function (f) { return { k: T.clave(f[1]), n: f[1], p: f[3], pos: f[0] }; }) : [], S = {}; (O.asc || []).forEach(function (j) { S[j.k] = 1; }); (O.desc || []).forEach(function (j) { S[j.k] = -1; });
    var c = abrirHojaC('Ascensos y descensos', '<label>¿Con cuántos puntos se mantiene la categoría? (vacío = no se informa)</label><input id="asM" inputmode="decimal" value="' + (O.mantiene === null || O.mantiene === undefined ? '' : num(O.mantiene)) + '" placeholder="Ej.: 3,5"><div class="fila2"><div><label>Suben a</label><input id="asS" maxlength="30" value="' + e(O.subeA || '') + '" placeholder="Ej.: 1ra"></div><div><label>Bajan a</label><input id="asB" maxlength="30" value="' + e(O.bajaA || '') + '" placeholder="Ej.: 3ra"></div></div>' +
      (J.length ? '<div class="cj-dia">Marcá quién sube y quién baja</div><div class="cj-ch"><button type="button" data-as="sube2">Suben los 2 primeros</button><button type="button" data-as="bajan">Bajan los que no llegaron a los puntos</button><button type="button" data-as="nada">Limpiar</button></div><div id="asL" style="margin-top:8px"></div>' : '<p class="muted">Cuando el torneo tenga posiciones, acá vas a poder marcar quién sube y quién baja. Los puntos para mantener ya los podés publicar.</p>') + '<button type="button" class="btn verde" data-as="ok">Guardar</button><div class="error" id="asE"></div>', function (ev) {
      var b2 = ev.target.closest('button'); if (!b2) return; var d = b2.dataset, m = String($id('asM').value).trim().replace(',', '.');
      if (d.up || d.dn) { var k = d.up || d.dn, v = d.up ? 1 : -1; S[k] = S[k] === v ? 0 : v; lista(); }
      else if (d.as === 'nada') { S = {}; lista(); } else if (d.as === 'sube2') { J.forEach(function (j, i) { if (S[j.k] === 1) S[j.k] = 0; if (i < 2) S[j.k] = 1; }); lista(); }
      else if (d.as === 'bajan') { if (!m || isNaN(Number(m))) { $id('asM').focus(); toast('Poné primero los puntos para mantener'); return; } J.forEach(function (j) { if (S[j.k] === -1) S[j.k] = 0; if (j.p < Number(m) && S[j.k] !== 1) S[j.k] = -1; }); lista(); }
      else if (d.as === 'ok') {
        var de = function (v2) { return J.filter(function (j) { return S[j.k] === v2; }).map(function (j) { return { k: j.k, n: j.n }; }); }, a = de(1), z = de(-1); $id('asE').textContent = '';
        preguntar({ txt: (a.length ? '<b>Suben:</b> ' + a.map(function (j) { return e(T.nombreLargo(j.n)); }).join(', ') + '.<br>' : '') + (z.length ? '<b>Bajan:</b> ' + z.map(function (j) { return e(T.nombreLargo(j.n)); }).join(', ') + '.<br>' : '') + (m ? 'Se mantiene con ' + e(m.replace('.', ',')) + ' puntos.' : a.length || z.length ? '' : 'Queda sin ascensos ni descensos.') }).then(function () { ocupado(b2, true, 'Guardando…'); return api('adminAscensos', token, O.id, { mantiene: m, asc: a, desc: z, subeA: $id('asS').value, bajaA: $id('asB').value }); }).then(function () { cerrarHojaC(); toast('Guardado'); return abrirTorneo(O.id); }).catch(function (x) { ocupado(b2, false); if ($id('asE')) $id('asE').textContent = msg(x); });
      }
    });
    function lista() { if ($id('asL')) $id('asL').innerHTML = J.map(function (j) { var v = S[j.k] || 0; return '<div class="ci-or"><span style="width:24px;color:var(--gris)">' + j.pos + '</span><span class="ox">' + e(j.n) + ' <span class="no">' + num(j.p) + '</span></span><button type="button" data-up="' + e(j.k) + '" aria-label="Asciende" style="' + (v === 1 ? 'background:var(--ok);color:#fff;border-color:var(--ok)' : 'color:var(--ok)') + '">▲</button><button type="button" data-dn="' + e(j.k) + '" aria-label="Desciende" style="' + (v === -1 ? 'background:var(--mal);color:#fff;border-color:var(--mal)' : 'color:var(--mal)') + '">▼</button></div>'; }).join(''); }
    lista();
  }
  var RITMOS = ['3+2 (Blitz)', '5+3 (Blitz)', '10+5 (Rápido)', '15+10 (Rápido)', '60+30 (Clásico)', '90+30 (Clásico)'];
  function formTorneo(t) {
    datosEventos().then(function (D) {
      var op = function (l, sel) { return l.map(function (x) { return '<option value="' + e(x[0]) + '"' + (x[0] === sel ? ' selected' : '') + '>' + e(x[1]) + '</option>'; }).join(''); }, link = t.tnr ? 'https://chess-results.com/tnr' + t.tnr + '.aspx' : '';
      var c = abrirHojaC(t.id ? 'Editar torneo' : t.idCircuito ? 'Sumar una fecha' : 'Nuevo torneo', '<label>Link de Chess-Results</label><input id="toL" inputmode="url" value="' + e(link) + '" placeholder="https://chess-results.com/tnr…"><div class="muted" style="margin-top:4px">Pegalo y el resto se completa solo. Si todavía no lo subiste, dejalo vacío y agregalo después.</div>' +
        '<div class="fila2"><div><label>Fecha</label><input type="date" id="toF" value="' + e(t.iso || (t.id ? '' : hoyIso())) + '"></div><div><label>Circuito</label><select id="toC">' + op([['', 'Ninguno']].concat(D.circuitos.map(function (x) { return [x.id, x.nombre + ' ' + x.anio]; })), t.idCircuito || '') + '</select></div></div><label>Auspiciante</label><select id="toA">' + op([['', 'Ninguno']].concat(D.auspiciantes.map(function (x) { return [x.id, x.nombre]; }), [['+', '＋ Nuevo auspiciante…']]), t.idAus || '') + '</select><label>Nombre (vacío = el del auspiciante o el de Chess-Results)</label><input id="toN" maxlength="80" value="' + e(t.nombre || '') + '">' +
        '<label>Ritmo de juego</label><input id="toRi" list="toRl" maxlength="80" value="' + e(t.propio ? t.propio.ritmo : t.ritmo0 || '') + '" placeholder="' + e(t.propio && !t.propio.ritmo && t.ritmo ? 'Ahora: ' + t.ritmo : 'Vacío = el de Chess-Results o el del circuito') + '"><datalist id="toRl">' + RITMOS.map(function (r) { return '<option>' + r + '</option>'; }).join('') + '</datalist><label>Reglas</label><textarea id="toRe" rows="4" maxlength="1500" style="font-size:14px">' + e(t.reglas || (C && t.idCircuito === C.id && C.cfg.reglas) || REG) + '</textarea><div class="cj-ch" style="margin-top:6px"><button type="button" data-ti="1 minuto">+1 minuto al rival</button><button type="button" data-ti="2 minutos">+2 minutos al rival</button><button type="button" data-ti="">Reglas de siempre</button></div><label>Evento de la app (opcional)</label><select id="toE">' + op([['', 'Ninguno']].concat(D.eventos.slice(0, 60).map(function (x) { return [x.id, x.fecha + ' · ' + x.titulo]; })), t.idEvento || '') + '</select><details class="ci-det"><summary>No está en Chess-Results: pegar una tabla</summary><p class="muted">Copiala de Excel o Google Sheets con su encabezado (Nombre, Pts.) o en tres columnas: puesto, nombre y puntos.</p><textarea id="toP" rows="5" style="font-size:13px"></textarea></details><button type="button" class="btn verde" data-o="1">Guardar</button><div class="error" id="toX"></div>', function (ev) {
        if (ev.target.dataset.ti !== undefined) { var mi = ev.target.dataset.ti; $id('toRe').value = mi ? 'Se juega con el reglamento de la FIDE.\nPrimera jugada imposible: se le agrega' + (mi.charAt(0) === '1' ? '' : 'n') + ' ' + mi + ' al rival.\nSegunda jugada imposible: pierde la partida.' : REG; return; }
        if (!ev.target.dataset.o) return; var b2 = ev.target; $id('toX').textContent = ''; 
        (t.id ? preguntar({ txt: 'Vas a guardar los cambios de <b>' + e(t.nombre) + '</b>.' }) : Promise.resolve()).then(function () {
          ocupado(b2, true, $id('toL').value ? 'Leyendo Chess-Results…' : 'Guardando…');
          return api('adminTorneoGuardar', token, { id: t.id, idCircuito: $id('toC').value, idEvento: $id('toE').value, idAus: $id('toA').value === '+' ? '' : $id('toA').value, nombre: $id('toN').value || nomAus(), fecha: $id('toF').value, ritmo: $id('toRi').value, reglas: $id('toRe').value === (t.reglasBase || (C && t.idCircuito === C.id && C.cfg.reglas) || REG) ? '' : $id('toRe').value, link: $id('toL').value, pegado: $id('toP').value });
        }).then(function (r) { L = null; cerrarHojaC(); toast(r.aviso || 'Torneo guardado'); O = null; abrirTorneo(r.id); }).catch(function (x) { ocupado(b2, false); if ($id('toX')) $id('toX').textContent = msg(x); });
      });
      function nomAus() { var x = D.auspiciantes.filter(function (y) { return y.id === $id('toA').value; })[0]; return x ? x.nombre : ''; }
      var ultAus = nomAus();
      c.querySelector('#toA').onchange = function () {
        if (this.value === '+') { var ya = { id: t.id, tnr: t.tnr, idCircuito: $id('toC').value, idEvento: $id('toE').value, iso: $id('toF').value, nombre: $id('toN').value, idAus: t.idAus, ritmo0: $id('toRi').value, propio: t.propio && { ritmo: $id('toRi').value, reglas: '' }, reglas: $id('toRe').value }; formAus(null, function (id) { L = null; formTorneo(Object.assign({}, t, ya, { idAus: id, nombre: ya.nombre && ya.nombre !== ultAus ? ya.nombre : '' })); }); return; }
        if (!$id('toN').value || $id('toN').value === ultAus) $id('toN').value = nomAus(); ultAus = nomAus();
      };
      c.querySelector('#toE').onchange = function () { var x = D.eventos.filter(function (y) { return y.id === $id('toE').value; })[0]; if (x) { $id('toF').value = x.iso; if (!$id('toN').value) $id('toN').value = x.titulo; } };
    }).catch(mal);
  }

  /* ---------- Auspiciantes ---------- */
  var vA = seccion('vAuspic'), AU = null; vA.style.paddingBottom = '84px';
  function abrirAus() { mostrar('vAuspic'); if (!AU) vA.innerHTML = '<div class="cargando">Cargando…</div>'; return api('adminAuspiciantes', token).then(function (l) { AU = l; pintarA(); }).catch(function (x) { vA.innerHTML = '<button class="volver" type="button" data-a="volver">‹ Circuitos</button><div class="error">' + e(msg(x)) + '</div>'; }); }
  function pintarA() {
    vA.innerHTML = '<button class="volver" type="button" data-a="volver">‹ Circuitos</button><h2>Auspiciantes</h2><p class="muted">Se cargan una vez y después los elegís en cada fecha.</p>' + (AU.map(function (a, i) {
      return '<button type="button" class="cj-mov" data-i="' + i + '"><span class="au-l" style="width:76px;height:46px;flex:none;font-size:20px">' + (a.logo ? '<img src="' + e(a.logo) + '" alt="">' : '🤝') + '</span><span class="i"><b>' + e(a.nombre) + (a.publicado ? '' : ' <i class="gs-tag" style="font-style:normal">oculto</i>') + '</b><span>' + [a.torneos ? cant(a.torneos, 'torneo', 'torneos') : '', a.logo ? '' : 'falta el logo', a.instagram ? '@' + a.instagram : ''].filter(String).map(e).join(' · ') + '</span></span><span class="f">›</span></button>';
    }).join('') || '<div class="cj-vac">Todavía no cargaste ninguno.</div>') + '<div class="cj-pie"><div><button type="button" class="cl-p1" data-a="nuevo">＋ Nuevo auspiciante</button></div></div>';
  }
  vA.addEventListener('click', function (ev) { var x = ev.target.closest('[data-a],[data-i]'); if (!x) return; if (x.dataset.a === 'volver') verCircuitos(); else formAus(x.dataset.i ? AU[Number(x.dataset.i)] : null, function () { L = null; abrirAus(); }); });
  var CAMPOS = [['info', 'Información', 'Ej.: Impresiones y diseño. 10 % para socios.'], ['direccion', 'Dirección', ''], ['whatsapp', 'WhatsApp', '291 …'], ['telefono', 'Teléfono para llamar', ''], ['instagram', 'Instagram', '@usuario'], ['facebook', 'Facebook', 'usuario de la página'], ['web', 'Página web', 'www…']];
  function formAus(a, luego) {
    var nuevo = !a; a = a || { nombre: '', mostrar: ['logo'].concat(CAMPOS.map(function (c) { return c[0]; })), publicado: true, logo: '' }; var logo = a.logo, m = function (k) { return '<label class="sw" title="Publicar"><input type="checkbox" data-mo="' + k + '"' + (a.mostrar.indexOf(k) >= 0 ? ' checked' : '') + ' aria-label="Publicar este dato"><i></i></label>'; };
    var c = abrirHojaC(nuevo ? 'Nuevo auspiciante' : e(a.nombre), '<label>Nombre</label><input id="auN" maxlength="60" value="' + e(a.nombre) + '"><label class="ci-pub"><span class="ox"><b>Publicar</b>Que los socios lo vean en sus torneos</span><span class="sw"><input type="checkbox" id="auP"' + (a.publicado ? ' checked' : '') + '><i></i></span></label><p class="muted" style="margin:0">La llave al lado de cada dato decide si ese dato se publica.</p>' +
      '<div class="au-ca"><label>Logo</label><div><div class="au-l" id="auL" style="height:110px;flex:1"></div>' + m('logo') + '</div><input type="file" id="auF" accept="image/*" style="margin-top:6px;font-size:14px"><button type="button" class="link" data-q="sin">Quitar logo</button></div>' +
      CAMPOS.map(function (f) { return '<div class="au-ca"><label>' + f[1] + '</label><div>' + (f[0] === 'info' ? '<textarea id="au_info" rows="2" maxlength="300" placeholder="' + f[2] + '">' + e(a.info || '') + '</textarea>' : '<input id="au_' + f[0] + '" maxlength="150" value="' + e(a[f[0]] || '') + '" placeholder="' + f[2] + '">') + m(f[0]) + '</div></div>'; }).join('') +
      '<button type="button" class="btn verde" data-q="ok">Guardar</button>' + (!nuevo && borra() ? '<button type="button" class="btn peligro" data-q="no">🗑️ Borrar auspiciante</button>' : '') + '<div class="error" id="auE"></div>', function (ev) {
      var q = ev.target.dataset.q, b2 = ev.target; if (q === 'sin') { logo = ''; $id('auF').value = ''; ver(); }
      else if (q === 'ok') {
        var d = { id: a.id, nombre: $id('auN').value, publicado: $id('auP').checked, mostrar: Array.prototype.filter.call(c.querySelectorAll('[data-mo]'), function (i) { return i.checked; }).map(function (i) { return i.dataset.mo; }) }; CAMPOS.forEach(function (f) { d[f[0]] = $id('au_' + f[0]).value; }); if (nuevo || logo !== a.logo) d.logo = logo; $id('auE').textContent = '';
        (nuevo ? Promise.resolve() : preguntar({ txt: 'Vas a guardar los cambios de <b>' + e(a.nombre) + '</b>.' })).then(function () { ocupado(b2, true, 'Guardando…'); return api('adminAuspicianteGuardar', token, d); }).then(function (r) { cerrarHojaC(); toast('Auspiciante guardado'); L = null; luego(r.id); }).catch(function (x) { ocupado(b2, false); if ($id('auE')) $id('auE').textContent = msg(x); });
      } else if (q === 'no') preguntar({ borrar: true, txt: 'Vas a borrar a <b>' + e(a.nombre) + '</b>.' + (a.torneos ? ' Sus ' + cant(a.torneos, 'torneo queda', 'torneos quedan') + ' sin auspiciante, con el mismo nombre.' : ''), si: 'Sí, borrar' }).then(function () { return api('adminAuspicianteBorrar', token, a.id); }).then(function () { cerrarHojaC(); toast('Borrado'); L = null; luego(''); }).catch(mal);
    });
    function ver() { $id('auL').innerHTML = logo ? '<img src="' + e(logo) + '" alt="">' : 'Sin logo'; } ver();
    c.querySelector('#auF').onchange = function () { var f = this.files[0]; if (f) window._clases.achicarLogo(f).then(function (d) { logo = d; ver(); }).catch(mal); };
  }
  css.textContent += '.au-ca>label{margin-top:12px}.au-ca>div{display:flex;align-items:center;gap:12px}.au-ca>div>input,.au-ca>div>textarea{flex:1}.au-ca .sw{flex:none}';

  /* ---------- Desde un evento ---------- */
  var acc = document.querySelector('#vEvento .acciones'), be = document.createElement('div'); be.id = 'evTorneo'; acc.parentNode.insertBefore(be, acc.nextSibling);
  new MutationObserver(function () {
    var ev = window.evActual; if (!ev || be.dataset.id === ev.id + (L ? '1' : '0')) return; be.innerHTML = '';
    datosEventos().then(function () {
      be.dataset.id = ev.id + '1'; var ts = L.sueltos.concat(L.deEvento || []).filter(function (t) { return t.idEvento === ev.id; });
      be.innerHTML = ts.map(function (t) { return filaT(t); }).join('') || '<button type="button" class="cj-mov" data-nt="1"><span class="mg-ic">♟️</span><span class="i"><b>¿Es un torneo?</b><span>Sumá el link de Chess-Results para mostrar rondas y posiciones</span></span><span class="f">›</span></button>';
    }).catch(function () {});
  }).observe($id('edInsTit'), { childList: true, characterData: true, subtree: true });
  be.addEventListener('click', function (ev) { var x = ev.target.closest('button'); if (!x) return; volverT = 'evento'; var v = window.evActual; if (x.dataset.to) abrirTorneo(x.dataset.to); else formTorneo({ idEvento: v.id, nombre: v.titulo, iso: v.editar && v.editar.Fecha }); });
  var irPrev = window.ir; window.ir = ir = function (n) { if (n === 'eventos' && vE.classList.contains('circ')) { vE.classList.remove('circ'); sol.querySelectorAll('button').forEach(function (y) { y.classList.toggle('on', y.dataset.s === 'prox'); }); sol.querySelector('[data-s=prox]').click(); } return irPrev(n); };
})();

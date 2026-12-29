/* Socios CABB — Torneos y circuitos publicados por la comisión, en la sección Eventos. */
(function () {
  var T = window.Torneos; if (!T) return;
  function e(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML.replace(/"/g, '&quot;'); }
  var css = document.createElement('style');
  css.textContent = ':root{--azul:#1f3d2b;--azul2:#2c5a3f}.to-f{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:0;border-top:1px solid var(--linea);background:none;padding:12px 0;color:var(--tinta)}.to-f:first-child{border-top:0;padding-top:2px}.to-f .ic{width:40px;height:40px;border-radius:11px;background:var(--crema);display:flex;align-items:center;justify-content:center;font-size:20px;flex:none}.to-f .tx{flex:1;min-width:0;font-size:12.5px;color:var(--gris)}.to-f .tx b{display:block;font-size:15px;color:var(--tinta)}.to-viv{display:inline-block;background:var(--mal);color:#fff;font-size:10px;font-weight:700;border-radius:999px;padding:2px 7px;margin-left:6px;vertical-align:middle}' +
    '#toH{position:fixed;inset:0;z-index:80;background:var(--crema);overflow-y:auto;overscroll-behavior:contain}#toH .in{max-width:640px;margin:0 auto;padding:calc(12px + env(safe-area-inset-top)) 14px 40px}#toH .vu{border:0;background:none;color:var(--verde);font-size:16px;padding:8px 0}#toH h2{font-size:21px;margin:4px 0 2px;color:var(--verde)}.to-tb{display:flex;background:#e9e2d2;border-radius:12px;padding:3px;margin:12px 0}.to-tb button{flex:1;border:0;background:none;border-radius:10px;padding:9px 4px;font-size:14px;color:var(--gris)}.to-tb button.on{background:#fff;color:var(--verde);font-weight:700}.to-yo{background:#fff6dc;border:1px solid #ecd9a0;border-radius:12px;padding:10px 12px;font-size:14px;margin:0 0 12px}.to-ba{display:flex;gap:8px;margin-top:12px}.to-ba .btn{margin:0;flex:1}';
  document.head.appendChild(css);
  var card = document.createElement('div'); card.className = 'card oculto'; card.id = 'bTorneos'; card.innerHTML = '<h2>Torneos y tablas</h2><div id="toL"></div>';
  var bE = document.getElementById('bEventos'); bE.parentNode.insertBefore(card, bE.nextSibling);
  var H = document.createElement('div'); H.id = 'toH'; H.className = 'oculto'; document.body.appendChild(H);
  var L = null, pila = [], X = null, tab = '', reloj = null;

  function cargar() { if (token) api('torneosSocio', token).then(function (r) { L = r; pintar(); }).catch(function () {}); }
  function vivo(t) { return t.jugadores && !t.fin; }
  function fila(t) { var a = X && X.d.aus && X.d.aus[t.idAus]; return '<button type="button" class="to-f" data-to="' + e(t.id) + '">' + (a && a.logo ? '<span class="au-l" style="width:72px;height:44px;flex:none"><img src="' + e(a.logo) + '" alt=""></span>' : '<span class="ic">🏆</span>') + '<span class="tx"><b>' + e(t.nombre) + (vivo(t) ? '<span class="to-viv">EN JUEGO</span>' : '') + '</b>' + [t.fecha, vivo(t) ? 'ronda ' + t.ronda + (t.total ? ' de ' + t.total : '') : t.ganador ? '🥇 ' + T.nombreLargo(t.ganador) : 'todavía no empezó'].filter(String).map(e).join(' · ') + '</span><span>›</span></button>'; }
  // En cada evento anunciado: acceso a su torneo (ritmo, reglas, rondas)
  var evL = document.getElementById('evLista');
  function enEventos() {
    if (!L) return; evL.querySelectorAll('.ev').forEach(function (x) {
      if (x.querySelector('.to-ev')) return; var t = (L.deEvento || []).filter(function (y) { return y.idEvento === x.dataset.id; })[0]; if (!t) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'link to-ev'; b.dataset.to = t.id; b.style.display = 'block'; b.textContent = '♟️ ' + (t.ritmo ? 'Ritmo ' + t.ritmo + ' · ' : '') + 'Ver reglas y torneo'; x.querySelector('.ev-top').insertAdjacentElement('afterend', b);
    });
  }
  new MutationObserver(enEventos).observe(evL, { childList: true });
  evL.addEventListener('click', function (ev) { var b = ev.target.closest('.ev-circ'); if (b) abrir('c', b.dataset.c); });
  css.textContent += '.to-ins{display:block;color:var(--ok);font-weight:700}';
  evL.addEventListener('click', function (ev) { var b = ev.target.closest('.to-ev'); if (b) { ev.stopPropagation(); abrir('t', b.dataset.to); } }, true);
  function pintar() {
    enEventos(); var hay = L && (L.circuitos.length || L.torneos.length); card.classList.toggle('oculto', !hay); if (!hay) return;
    document.getElementById('toL').innerHTML = L.torneos.filter(vivo).map(fila).join('') + L.circuitos.map(function (c) {
      return '<button type="button" class="to-f" data-ci="' + e(c.id) + '"><span class="ic">' + (c.modo === 'grupo' ? '🗂️' : '📊') + '</span><span class="tx"><b>' + e(c.nombre) + ' ' + c.anio + '</b>' + (c.podio.length ? '🥇 ' + e(T.nombreLargo(c.podio[0].n)) + ' · ' : '') + (c.insc ? '<span class="to-ins">' + e(c.insc) + '</span>' : '') + (c.fechas ? c.jugadas + ' de ' + c.fechas + (c.modo === 'grupo' ? ' torneos' : ' fechas') : c.insc ? '' : 'Todavía sin fechas') + '</span><span>›</span></button>';
    }).join('') + L.torneos.filter(function (t) { return !vivo(t); }).map(fila).join('');
  }
  card.addEventListener('click', tocar); H.addEventListener('click', tocar);
  function tocar(ev) {
    var x = ev.target.closest('[data-ci],[data-to],[data-tt],[data-ac],[data-au]'); if (!x) return; var d = x.dataset;
    if (d.au) { var a = X.d.aus[d.au]; abrirFichaAus(a); return; }
    if (d.ci) abrir('c', d.ci); else if (d.to) abrir('t', d.to); else if (d.tt) { tab = d.tt; dibujar(); }
    else if (d.ac === 'volver') history.back(); else if (d.ac === 'anotar') anotar(x); else if (d.ac === 'pagar') irAlEvento(d.ev); else if (d.ac === 'img') { x.disabled = true; T.compartirPodio(Object.assign({ club: '' }, X.d)).catch(function (er) { alert(er.message); }).then(function () { x.disabled = false; }); }
  }
  function abrir(q, id) { pila.push([q, id]); try { history.pushState({ to: pila.length }, ''); } catch (er) { /* sin historial */ } document.body.style.overflow = 'hidden'; H.classList.remove('oculto'); mostrarTope(); }
  window.addEventListener('popstate', function () { if (!pila.length) return; pila.pop(); if (pila.length) mostrarTope(); else { H.classList.add('oculto'); document.body.style.overflow = ''; X = null; clearInterval(reloj); cargar(); } });
  function mostrarTope() { X = null; tab = ''; H.scrollTop = 0; H.innerHTML = '<div class="in"><button type="button" class="vu" data-ac="volver">‹ Volver</button><div class="muted" style="text-align:center;padding:40px 0">Cargando…</div></div>'; traer(); clearInterval(reloj); reloj = setInterval(function () { if (X && X.q === 't' && !X.d.fin && document.visibilityState === 'visible') traer(); }, 240000); }
  function traer() {
    var p = pila[pila.length - 1]; if (!p) return;
    api(p[0] === 'c' ? 'circuitoSocio' : 'torneoSocio', token, p[1]).then(function (d) { if (pila[pila.length - 1] !== p) return; X = { q: p[0], d: d }; dibujar(); })
      .catch(function (er) { if (X || pila[pila.length - 1] !== p) return; H.querySelector('.in').innerHTML = '<button type="button" class="vu" data-ac="volver">‹ Volver</button><div class="error">' + e(msgError(er)) + '</div>'; });
  }
  // Inscripción al circuito, completo o por fecha: anotarse acá; el pago se avisa en la tarjeta del evento
  function est(m) { return m.pago === 'Pagado' ? 'Pagado. ¡Gracias!' : m.pago === 'Avisado' ? 'Avisaste el pago: la comisión lo va a confirmar.' : m.pago === 'Pendiente' ? 'Falta pagar ' + e(m.montoTxt) : ''; }
  function botI(o, chico) { var m = o.mia, k = chico ? 'to-ch' : 'btn'; return m ? m.pago === 'Pendiente' ? '<button type="button" class="' + k + ' on" data-ac="pagar" data-ev="' + e(o.evento) + '">Pagar' + (chico ? '' : ' ' + e(m.montoTxt)) + '</button>' : '' : o.abierta && !o.incluida ? '<button type="button" class="' + k + '" data-ac="anotar" data-ev="' + e(o.evento) + '">Anotarme</button>' : ''; }
  function inscS(i) {
    if (!i) return ''; var t = i.todo, m = t && t.mia, h = '', dos = t && t.abierta && !m && i.fechas.some(function (f) { return f.abierta; });
    if (t && (m || t.abierta || !i.fechas.length || t.lleno)) h += '<div class="to-in' + (m && m.pago !== 'Pendiente' ? ' ok' : '') + '">' + (m ? '<b>' + (m.aConfirmar ? '⏳ Anotado: falta que la comisión lo confirme' : '✓ Estás anotado a todo el circuito') + '</b>' + est(m) : t.abierta ? '<b>' + (dos ? 'Circuito completo' : '✍️ Inscripción abierta') + '</b><span class="to-va">' + e(t.valorTxt) + '</span>' + (t.valor > 0 ? 'Pagás una sola vez y jugás todas las fechas.' : 'Vale para todas las fechas.') + (t.desc ? ' Ya incluye tu descuento.' : '') + '<br>Hasta el ' + e(t.hasta) + (t.quedan !== null ? ' · ' + (t.quedan === 1 ? 'queda 1 lugar' : 'quedan ' + t.quedan + ' lugares') : '') : t.lleno ? '<b>Circuito completo</b>Ya no quedan lugares.' : '<b>Inscripción cerrada</b>Cerró el ' + e(t.hasta) + '.') + botI(t) + '</div>';
    if (i.fechas.length && !m || i.fechas.some(function (f) { return f.mia; })) h += '<div class="to-in"><b>' + (dos ? 'O solo las fechas que juegues' : 'Por fecha') + '</b>' + i.fechas.map(function (f) { return '<div class="to-fe"><span><b>' + e(f.nombre) + '</b>' + e(f.hasta) + ' · ' + (f.mia ? '<span class="to-ins" style="display:inline">' + (f.mia.aConfirmar ? '⏳ A confirmar' : '✓ Anotado') + '</span>' + (est(f.mia) ? ' · ' + est(f.mia) : '') : f.incluida ? 'incluida en el circuito completo' : f.lleno ? 'sin lugares' : e(f.valorTxt)) + '</span>' + botI(f, true) + '</div>'; }).join('') + '</div>';
    return h ? (dos ? '<div class="muted" style="margin:0 2px 8px">✍️ <b>Inscripción abierta.</b> Elegí cómo te conviene:</div>' : '') + h + '<div class="error" id="toIe" role="alert"></div>' : '';
  }
  css.textContent += '.to-in{background:#fff;border:2px solid #c9a85a;border-radius:14px;padding:14px;margin:0 0 12px;font-size:14px;color:var(--gris)}.to-in.ok{border-color:var(--ok);background:#f1f7f2}.to-in>b{display:block;font-size:16px;color:var(--tinta);margin-bottom:2px}.to-in>.btn{margin-top:12px}#toIe:empty{display:none}.to-va{display:block;font-size:22px;font-weight:700;color:var(--tinta)}.to-fe{display:flex;align-items:center;gap:10px;border-top:1px solid var(--linea);padding:10px 0 8px;font-size:13px}.to-fe:first-of-type{margin-top:6px}.to-fe>span{flex:1;min-width:0}.to-fe>span>b{display:block;font-size:15px;color:var(--tinta)}.to-ch{border:1px solid var(--verde);background:#fff;color:var(--verde);border-radius:9px;min-height:44px;padding:8px 14px;font-weight:600;flex:none}.to-ch.on{background:var(--verde);color:#fff}.to-ch:disabled{opacity:.5}';
  function irAlEvento(id) { // cierra esta pantalla y muestra la tarjeta con los datos para pagar
    var n = pila.length; pila = []; H.classList.add('oculto'); document.body.style.overflow = ''; X = null; clearInterval(reloj); if (n) history.go(-n); cargar();
    (window.cargarEventos ? cargarEventos() : Promise.resolve()).then(function () { if (window.irSeccion) irSeccion('eventos'); setTimeout(function () { var c = evL.querySelector('.ev[data-id="' + id + '"]'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 250); });
  }
  function anotar(b) {
    var tx = b.textContent, y = H.scrollTop; H.querySelectorAll('[data-ac=anotar]').forEach(function (x) { x.disabled = true; }); b.textContent = 'Anotándote…';
    api('inscribirEvento', token, b.dataset.ev).then(function () { return api('circuitoSocio', token, X.d.id); }).then(function (d) { if (!X) return; X.d = d; dibujar(); H.scrollTop = y; if (window.cargarEventos) cargarEventos(); })
      .catch(function (x) { if (sesionVencida(x)) return; H.querySelectorAll('[data-ac=anotar]').forEach(function (z) { z.disabled = false; }); b.textContent = tx; var q = document.getElementById('toIe'); if (q) q.textContent = msgError(x); });
  }
  function dibujar() {
    var d = X.d, c = X.q === 'c', g = c && d.cfg.modo === 'grupo', l, h, yo = '';
    if (c) {
      l = g ? [] : [['tabla', 'Tabla'], ['podio', 'Podio'], ['fechas', 'Fechas']]; if (!tab) tab = g ? 'fechas' : 'tabla'; var j = d.tabla.filter(function (x) { return x.k === d.yo; })[0]; if (j && tab === 'tabla') yo = 'Vas <b>' + j.pos + 'º</b> con <b>' + T.num(j.t) + '</b> puntos en ' + j.jug + (j.jug === 1 ? ' fecha' : ' fechas') + '.';
      h = tab === 'tabla' ? (d.tabla.length ? T.tablaCircuito(d, { yo: d.yo }) + T.tira(d) : '<div class="muted">Todavía no se jugó ninguna fecha.</div>') : tab === 'podio' ? podio(d) : d.fechas.map(fila).join('') + T.tira(d);
    } else {
      var hayM = d.datos && d.datos.mesas && d.datos.mesas.length, hayP = d.datos && d.datos.filas.length; l = d.datos ? (hayM ? [['mesas', 'Ronda ' + d.datos.rMesas]] : []).concat(hayP ? [['pos', 'Posiciones'], ['podio', 'Podio']] : []) : [];
      if (!tab) tab = hayM && !d.fin ? 'mesas' : 'pos'; var m = hayM && d.yo && d.datos.mesas.filter(function (x) { return T.clave(x[1]) === d.yo || T.clave(x[2]) === d.yo; })[0], f = hayP && d.yo && d.datos.filas.filter(function (x) { return T.clave(x[1]) === d.yo; })[0];
      if (m && tab === 'mesas') { var bl = T.clave(m[1]) === d.yo, r = bl ? m[2] : m[1]; yo = 'Mesa <b>' + e(m[0]) + '</b>, ' + (/\d|½/.test(m[3]) ? 'jugaste' : 'jugás') + ' con <b>' + (bl ? 'blancas' : 'negras') + '</b>' + (r ? ' contra ' + e(T.nombreLargo(r)) : '') + '.'; } else if (f && tab === 'pos') yo = 'Estás <b>' + f[0] + 'º</b> con <b>' + T.num(f[3]) + '</b> puntos.';
      h = !d.datos ? '<div class="muted">Todavía no empezó. Cuando se suba la primera ronda, la vas a ver acá.</div>' : tab === 'mesas' ? T.mesas(d, d.yo) : tab === 'podio' ? podio(d) : T.posiciones(d, d.yo);
    }
    H.innerHTML = '<div class="in"><button type="button" class="vu" data-ac="volver">‹ Volver</button><h2>' + e(c ? d.nombre + ' ' + d.anio : d.nombre) + (!c && vivo(d) ? '<span class="to-viv">EN JUEGO</span>' : '') + '</h2><div class="muted">' + (c ? '' : [d.fecha, d.act ? 'actualizado ' + d.act : ''].filter(String).map(e).join(' · ')) + '</div>' +
      (c && d.insc ? '<div style="height:12px"></div>' + inscS(d.insc) : '') + (l.length > 1 ? '<div class="to-tb">' + l.map(function (x) { return '<button type="button" data-tt="' + x[0] + '"' + (x[0] === tab ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>' : '<div style="height:12px"></div>') + (c ? '' : T.banner(d) + T.info(d)) + (yo ? '<div class="to-yo">♟️ ' + yo + '</div>' : '') + h +
      (!c && d.link ? '<p class="muted" style="margin-top:14px">Datos de <a href="' + e(d.link) + '" target="_blank" rel="noopener">Chess-Results</a>, el sitio donde se publica el torneo.</p>' : '') + '</div>';
  }
  window.abrirTorneoSocio = abrir;
  function abrirFichaAus(a) {
    if (!(a.info || a.direccion || a.telefono || a.whatsapp || a.instagram || a.facebook || a.web)) return;
    var f = document.createElement('div'); f.className = 'to-au'; f.innerHTML = '<div class="c"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px"><b style="font-size:19px;color:var(--verde)">' + e(a.nombre) + '</b><button type="button" data-x="1" aria-label="Cerrar" style="border:0;background:var(--crema);border-radius:50%;width:38px;height:38px;font-size:16px">✕</button></div>' + T.fichaAus(a) + '</div>';
    f.addEventListener('click', function (ev) { if (ev.target === f || ev.target.dataset.x) f.remove(); }); H.appendChild(f);
  }
  css.textContent += '.to-au{position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center}.to-au .c{background:#fff;width:100%;max-width:560px;border-radius:18px 18px 0 0;padding:18px 18px calc(24px + env(safe-area-inset-bottom));max-height:88vh;overflow-y:auto}';
  function podio(d) { return T.podioHtml(d) + '<div class="to-ba"><button type="button" class="btn" data-ac="img">📲 Compartir</button></div>'; }
  var panel = document.getElementById('vPanel');
  new MutationObserver(function () { if (!panel.classList.contains('oculto')) cargar(); else { L = null; pintar(); pila = []; H.classList.add('oculto'); document.body.style.overflow = ''; } }).observe(panel, { attributes: true, attributeFilter: ['class'] });
  if (!panel.classList.contains('oculto')) cargar();
})();

/* Comisión CABB — Inicio con lo pendiente a un toque, barra de abajo más corta y "deshacer pago" en la ficha.
 */
(function () {
  function $id(id) { return document.getElementById(id); }
  function e(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML.replace(/"/g, '&quot;'); }
  function cant(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }
  function ver(p) { return !window.tiene || window.tiene(p); }
  var css = document.createElement('style');
  css.textContent = '.in-acc{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px}.in-acc button{background:#fff;border:1px solid var(--linea);border-radius:14px;padding:12px 4px 10px;font-size:12.5px;color:var(--tinta);font-weight:600}.in-acc i{display:block;font-style:normal;font-size:24px;line-height:1.2;margin-bottom:3px}' +
    '.in-t{font-size:15px;font-weight:700;color:var(--verde);margin:16px 4px 8px}.in-deb{background:#fff;border:1px solid var(--linea);border-top:0;border-radius:0 0 12px 12px;margin:-14px 0 6px;padding:10px 12px 4px;font-size:14px}.in-deb button{display:flex;justify-content:space-between;gap:10px;width:100%;border:0;border-top:1px solid var(--linea);background:none;padding:9px 0;text-align:left;color:var(--tinta)}.in-deb small{color:var(--gris)}' +
    '.kpi{margin-top:0}.kpi[data-f]{cursor:pointer}nav.tabs button{font-size:12px}nav.tabs button .i{font-size:22px}#bEscanear{flex:0 0 auto;width:auto;margin:0;padding:8px 12px;font-size:18px;line-height:1.3}.cj-mov.hoy{border-color:var(--oro);background:#fffaf0}' +
    '.in-wa{border:1px solid var(--ok);color:var(--ok);border-radius:999px;padding:7px 12px;font-size:13px;font-weight:600;text-decoration:none;white-space:nowrap}';
  document.head.appendChild(css);

  /* ---------- Barra de abajo: cinco botones ---------- */
  var nav = $id('nav');
  ['escanear', 'estadisticas'].forEach(function (n) { var b = nav.querySelector('[data-ir=' + n + ']'); if (b) b.remove(); });
  var nc = document.createElement('button'); nc.id = 'navClases'; nc.className = 'oculto'; nc.innerHTML = '<span class="i">♞</span>Clases'; nav.insertBefore(nc, nav.querySelector('[data-ir=mas]')); nc.dataset.ir = 'clases';
  // Escanear pasa a Socios (al lado del buscador)
  var bN = $id('bNuevo'), bE = document.createElement('button'); bE.type = 'button'; bE.className = 'btn sec'; bE.id = 'bEscanear'; bE.dataset.ir = 'escanear'; bE.title = 'Escanear carnet'; bE.setAttribute('aria-label', 'Escanear carnet'); bE.textContent = '📷';
  bN.parentNode.insertBefore(bE, bN); bN.setAttribute('aria-label', 'Nuevo socio');
  var vE = $id('vEscanear'); vE.insertAdjacentHTML('afterbegin', '<button class="volver" data-ir="socios" type="button">‹ Socios</button>');
  // Estadísticas pasa a Más
  var vS = $id('vEstad'); vS.insertAdjacentHTML('afterbegin', '<button class="volver" id="esVolver" type="button">‹ Volver</button>');
  var volverA = 'mas'; $id('esVolver').addEventListener('click', function () { ir(volverA); });
  var cE = document.createElement('div'); cE.className = 'card'; cE.innerHTML = '<h3>Estadísticas</h3><button class="btn" type="button">Abrir</button>'; $id('vMas').appendChild(cE);
  cE.querySelector('button').addEventListener('click', function () { volverA = 'mas'; ir('estadisticas'); });

  var irPrev = window.ir, PADRE = { escanear: 'socios', alta: 'socios', estadisticas: 'mas' };
  window.ir = ir = function (n) {
    if (n === 'clases') { abrirClases('alumnos'); } else irPrev(n);
    nav.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.ir === (n === 'estadisticas' ? volverA : PADRE[n] || n)); });
  };

  /* ---------- Inicio ---------- */
  var vI = $id('vInicio'), kp = vI.querySelector('.kpis'), p = document.createElement('div'); p.id = 'inPend'; vI.insertBefore(p, vI.firstChild);
  var tA = $id('tAvisos'); tA.style.display = 'none';
  vI.querySelectorAll('[data-cjabrir]').forEach(function (b) { b.remove(); });
  var acc = document.createElement('div'); acc.className = 'in-acc'; vI.insertBefore(acc, p);
  function accesos() {
    var l = [];
    if (ver('cobros')) l.push(['💵', 'Cobrar', 'cobrar']); if (ver('ver')) l.push(['📷', 'Escanear', 'escanear']); if (ver('caja')) l.push(['💰', 'Caja', 'caja']); if (ver('socios')) l.push(['➕', 'Nuevo socio', 'alta']);
    if (l.length < 4 && ver('eventos')) l.push(['🏆', 'Eventos', 'eventos']); if (l.length < 4 && (ver('clases') || ver('misclases'))) l.push(['♟️', 'Clases', 'clases']);
    acc.style.gridTemplateColumns = 'repeat(' + l.length + ',1fr)';
    acc.innerHTML = l.map(function (x) { return '<button type="button" data-in="' + x[2] + '"><i>' + x[0] + '</i>' + x[1] + '</button>'; }).join('');
    kp.previousElementSibling && kp.classList.toggle('oculto', !ver('ver'));
    Array.prototype.forEach.call(vI.querySelectorAll(':scope > .card'), function (c) { c.classList.toggle('oculto', !ver('ver')); });
  }
  kp.children[1].dataset.f = 'aldia'; kp.children[2].dataset.f = 'deuda'; kp.children[3].dataset.f = 'deuda'; kp.children[0].dataset.f = 'todos';
  kp.insertAdjacentHTML('beforebegin', '<div class="in-t" id="inNum">El club en números</div>');
  var ult = vI.querySelectorAll(':scope > .card'); ult = ult[ult.length - 1];
  if (ult) { ult.insertAdjacentHTML('beforeend', '<button type="button" class="link" id="inEst" style="margin-top:8px">Ver todas las estadísticas ›</button>'); $id('inEst').addEventListener('click', function () { volverA = 'inicio'; ir('estadisticas'); }); }

  window.irSocios = irSocios;
  function irSocios(f) { ir('socios'); var c = document.querySelector('#sChips .chip[data-f="' + f + '"]'); if (c) c.click(); }
  function fila(ic, tit, sub, a, der, cl) { return '<button type="button" class="cj-mov ' + (cl || '') + '" data-in="' + e(a) + '"><span class="mg-ic">' + ic + '</span><span class="i"><b>' + tit + '</b><span>' + sub + '</span></span>' + (der || '') + '<span class="f">›</span></button>'; }
  var abierto = false, D = null;
  function pintar() {
    var h = '', a = D.avisos || {}, pagos = (a.cuotas || 0) + (a.eventos || 0) + (a.clases || 0), par = [];
    if (a.cuotas) par.push(cant(a.cuotas, 'de cuotas', 'de cuotas')); if (a.eventos) par.push(a.eventos + ' de eventos'); if (a.clases) par.push(a.clases + ' de clases');
    if (pagos) h += fila('📩', cant(pagos, 'aviso de pago', 'avisos de pago') + ' por revisar', par.join(' · '), 'avisos');
    if (a.inscripciones) h += fila('🏆', cant(a.inscripciones, 'inscripción', 'inscripciones') + ' por confirmar', 'Se anotaron desde la app a un evento', 'avisos');
    if (a.pedidos) h += fila('✍️', cant(a.pedidos, 'pedido de clases', 'pedidos de clases'), 'Quieren anotarse o probar una clase', 'avisos');
    if (D.deben && D.deben.cantidad) {
      h += fila('⏰', cant(D.deben.cantidad, 'socio debe', 'socios deben') + ' ' + e(D.deben.total), abierto ? 'Tocá para cerrar' : 'Tocá para ver quiénes', 'deben', '', 'deb');
      if (abierto) h += '<div class="in-deb">' + D.deben.lista.map(function (x) { return '<button type="button" data-in="f' + e(x.nro) + '"><span>' + e(x.nombre) + '<br><small>' + e(x.txt || cant(x.cuotas, 'cuota vencida', 'cuotas vencidas')) + '</small></span><b>' + e(x.monto) + '</b></button>'; }).join('') + '<button type="button" data-in="deuda" style="color:var(--azul2);font-weight:600">Ver ' + (D.deben.cantidad > D.deben.lista.length ? 'los ' + D.deben.cantidad : 'la lista') + ' en Socios ›</button></div>';
    }
    var agenda = (D.cumples || []).map(function (c) {
      var wa = c.dias === 0 ? telWhatsApp(c.telefono) : '';
      return '<div class="cj-mov' + (c.dias === 0 ? ' hoy' : '') + '" data-in="f' + e(c.nro) + '" style="cursor:pointer"><span class="mg-ic">🎂</span><span class="i"><b>' + e(c.nombre) + '</b><span>' + (c.dias === 0 ? '¡Hoy cumple ' : c.dias === 1 ? 'Mañana cumple ' : 'El ' + e(c.fecha) + ' cumple ') + e(c.edad) + (c.dias === 0 ? '!' : '') + '</span></span>' +
        (wa ? '<a class="in-wa" target="_blank" rel="noopener" href="https://wa.me/' + wa + '?text=' + encodeURIComponent('¡Feliz cumple! Un abrazo de todo el Círculo 🎉♟️') + '">Saludar</a>' : '<span class="f">›</span>') + '</div>';
    }).join('') + (D.eventos || []).map(function (x) { return fila('🏆', e(x.titulo), 'El ' + e(x.fecha) + ' · ' + cant(x.anotados, 'anotado', 'anotados'), 'v' + x.id); }).join('');
    p.innerHTML = '<div class="in-t">Para hacer</div>' + (h || '<div class="cj-mov"><span class="mg-ic">👌</span><span class="i"><b>Todo al día</b><span>No hay nada pendiente</span></span></div>') + (agenda ? '<div class="in-t">Se viene</div>' + agenda : '');
    marcarAvisos(pagos + (a.pedidos || 0) + (a.inscripciones || 0), true);
  }
  var tabPrev = window.cargarTablero, pedido = 0;
  window.cargarTablero = cargarTablero = function () {
    var n = ++pedido; accesos(); $id('inNum').classList.toggle('oculto', !ver('ver'));
    if (!D) p.innerHTML = '<div class="in-t">Para hacer</div><div class="muted" style="padding:4px">Buscando lo pendiente…</div>';
    api('adminInicio', token).then(function (r) { if (n !== pedido) return; D = r; pintar(); }).catch(function () { if (n === pedido && !D) p.innerHTML = ''; });
    if (ver('ver')) return tabPrev.apply(this, arguments);
  };
  // El tablero cuenta todos los avisos; el número de abajo muestra solo los que esta persona puede ver
  var marcarPrev = window.marcarAvisos;
  window.marcarAvisos = marcarAvisos = function (n, propio) { if (propio) marcarPrev(n); };
  window.reiniciarInicio = function () { D = null; abierto = false; p.innerHTML = ''; };
  vI.addEventListener('click', function (ev) {
    if (ev.target.closest('a')) return;
    var k = ev.target.closest('.kpi[data-f]'); if (k) { irSocios(k.dataset.f); return; }
    var t = ev.target.closest('[data-in]'); if (!t) return; var d = t.dataset.in;
    if (d === 'deben') { abierto = !abierto; pintar(); } else if (d === 'deuda') irSocios('deuda');
    else if (d === 'cobrar') { irSocios('todos'); $id('sBuscar').value = ''; $id('sBuscar').focus(); toast('Buscá al socio y tocalo para cobrarle'); }
    else if (d === 'caja') { var b = document.querySelector('#tsCaja [data-cjabrir]'); if (b) b.click(); }
    else if (/^f\d/.test(d)) abrirFicha(d.slice(1), 'inicio');
    else if (d.charAt(0) === 'v') { abrirEvento(d.slice(1)); } else ir(d);
  });
  accesos();

  /* ---------- Ficha: deshacer un pago mal registrado ---------- */
  var F = null, pintarPrev = window.pintarFicha;
  window.pintarFicha = function (f) {
    var r = pintarPrev.apply(this, arguments); F = f;
    if (ver('cobros') && ver('borrar')) {
      var filas = document.querySelectorAll('#fHistorial > .cuota');
      (f.cuotas || []).forEach(function (x, i) { var d = x.estado === 'Pagada' && filas[i] && filas[i].querySelector('.det'); if (d) d.insertAdjacentHTML('beforeend', ' · <button class="mini" type="button" data-deshacer="' + e(x.id) + '">deshacer pago</button>'); });
    }
    if (!ver('cobros') || !ver('borrar')) document.querySelectorAll('#fHistorial .det').forEach(function (d) { // sin permiso: saca los botones y los puntitos que quedan sueltos
      d.querySelectorAll('[data-anular],[data-condonar]').forEach(function (b) { b.remove(); }); d.innerHTML = d.innerHTML.replace(/(\s*·\s*)+(?=$|<br>)/g, '');
    });
    return r;
  };
  $id('fHistorial').addEventListener('click', function (ev) {
    var id = ev.target.dataset && ev.target.dataset.deshacer; if (!id || !F) return;
    var x = F.cuotas.filter(function (c) { return c.id === id; })[0]; if (!x) return;
    var junto = x.recibo ? F.cuotas.filter(function (c) { return c.id !== id && c.estado === 'Pagada' && String(c.recibo) === String(x.recibo); }) : [];
    var futuro = [x].concat(junto).some(function (c) { return c.periodo > F.periodoActual; });
    modal('<h3 style="margin-top:0">Deshacer un pago</h3><p><b>' + e(x.legible) + '</b>, ' + e(x.montoTxt) + ' (' + e(x.pagada) + (x.medio ? ', ' + e(x.medio) : '') + ')</p>' +
      '<p class="muted">Vuelve a quedar como deuda, sale de la caja y el comprobante deja de valer. Queda anotado quién lo deshizo.' + (futuro ? ' Un mes futuro se borra: se genera solo cuando le toque.' : '') + '</p>' +
      (junto.length ? '<label class="chk"><input type="checkbox" id="dpT" checked> <span>Deshacer también lo que se pagó junto: ' + junto.map(function (c) { return e(c.legible); }).join(', ') + '</span></label>' : '') +
      '<label>¿Por qué? (opcional)</label><input id="dpM" maxlength="120" placeholder="Ej.: era de otro socio">',
      [{ txt: 'Cancelar', clase: 'sec' }, { txt: 'Sí, deshacer', clase: 'peligro', fn: function () {
        var t = $id('dpT'); toast('Deshaciendo…');
        api('adminDeshacerPago', token, id, $id('dpM').value, !!(t && t.checked)).then(function (r) { toast('Pago deshecho: ' + r.total); window.socios = socios = []; abrirFicha(F.nro, vistaAnterior); }).catch(function (er) { toast(msg(er)); });
      } }]);
  });
})();

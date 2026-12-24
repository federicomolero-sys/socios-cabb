/* Comisión CABB — Caja de tesorería, en pantalla propia.
 * Dos botones grandes (Gasto / Ingreso), movimientos por día que se tocan para corregir, repetir o borrar,
 * planilla con saldo que se arrastra de un mes al otro y resumen por categoría.
 */
(function () {
  var mas = document.getElementById('vMas'); if (!mas) return;
  function $id(id) { return document.getElementById(id); }
  function e(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML.replace(/"/g, '&quot;'); }
  function dos(n) { return ('0' + n).slice(-2); }
  function iso(d) { return d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate()); }
  function hoyIso() { return iso(new Date()); }
  function ayerIso() { var d = new Date(); d.setDate(d.getDate() - 1); return iso(d); }
  function mesMas(p, n) { var d = new Date(Number(p.slice(0, 4)), Number(p.slice(5, 7)) - 1 + n, 1); return d.getFullYear() + '-' + dos(d.getMonth() + 1); }
  function finDeMes(p) { return iso(new Date(Number(p.slice(0, 4)), Number(p.slice(5, 7)), 0)); }
  function num(n) { n = Math.round((Number(n) || 0) * 100) / 100; return Math.abs(n).toLocaleString('es-AR', n % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {}); }
  function pesos(n) { return (Number(n) < 0 ? '− ' : '') + '$ ' + num(n); }
  function leerMonto(t) { return window._recibos.leerMonto(t); }
  var MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var DIA = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  function mesTxt(p) { var m = MES[Number(p.slice(5, 7)) - 1]; return m.charAt(0).toUpperCase() + m.slice(1) + ' ' + p.slice(0, 4); }
  function diaTxt(f) { if (f === hoyIso()) return 'Hoy'; if (f === ayerIso()) return 'Ayer'; var d = new Date(f + 'T12:00:00'); return DIA[d.getDay()] + ' ' + d.getDate(); }
  function corta(f) { return f.slice(8, 10) + '/' + f.slice(5, 7); }

  var css = document.createElement('style');
  css.textContent =
    '#vCaja{padding-bottom:84px}.cj-mes{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}.cj-mes button{width:46px;height:44px;border:1px solid var(--linea);background:#fff;border-radius:12px;font-size:20px;color:var(--azul)}.cj-mes button:disabled{opacity:.35}' +
    '.cj-mes label{position:relative;flex:1;text-align:center;margin:0;font-size:18px;font-weight:700;color:var(--tinta)}.cj-mes label small{display:block;font-weight:400;font-size:12px;color:var(--gris)}.cj-mes input{position:absolute;inset:0;opacity:0;cursor:pointer}' +
    '.cj-saldo{background:linear-gradient(140deg,var(--azul),var(--azul2));color:#fff;border-radius:16px;padding:16px;margin-bottom:12px}.cj-saldo .t{font-size:13px;opacity:.85}.cj-saldo .v{font-size:30px;font-weight:700;margin:2px 0 10px}.cj-saldo .g{display:grid;grid-template-columns:1fr 1fr;gap:8px}.cj-saldo .g div{background:rgba(255,255,255,.12);border-radius:10px;padding:8px 10px;font-size:12.5px}.cj-saldo .g b{display:block;font-size:17px}.cj-saldo .a{font-size:12.5px;opacity:.85;margin-top:10px}.cj-saldo button{background:none;border:0;color:#fff;text-decoration:underline;padding:0;font-size:12.5px}' +
    '.cj-tabs{display:flex;background:#e9e6de;border-radius:12px;padding:3px;margin-bottom:12px}.cj-tabs button{flex:1;border:0;background:none;border-radius:10px;padding:9px 4px;font-size:14px;color:var(--gris)}.cj-tabs button.on{background:#fff;color:var(--azul);font-weight:700}' +
    '.cj-dia{font-size:12.5px;font-weight:700;color:var(--gris);margin:14px 4px 6px}.cj-mov{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:#fff;border:1px solid var(--linea);border-radius:12px;padding:12px;margin-bottom:6px;color:var(--tinta)}.cj-mov .i{flex:1;min-width:0}.cj-mov .i b{display:block;font-size:15px;overflow-wrap:anywhere}.cj-mov .i span{font-size:12.5px;color:var(--gris)}.cj-mov .m{font-weight:700;white-space:nowrap}.cj-mov .f{color:var(--gris)}.cj-mov.auto{background:var(--crema)}' +
    '.cj-ent{color:var(--ok)}.cj-sal{color:var(--mal)}.cj-pie{position:fixed;left:0;right:0;bottom:calc(58px + env(safe-area-inset-bottom));z-index:9;padding:8px 14px;background:linear-gradient(rgba(244,242,237,0),var(--crema) 30%)}.cj-pie div{max-width:612px;margin:0 auto;display:flex;gap:8px}.cj-pie button{flex:1;border:0;border-radius:12px;padding:14px 8px;color:#fff;font-weight:700;font-size:16px;box-shadow:0 2px 6px rgba(0,0,0,.18)}.cj-g{background:var(--mal)}.cj-i{background:var(--ok)}' +
    '.cj-tw{overflow-x:auto}.cj-t{width:100%;border-collapse:collapse;font-size:12px;letter-spacing:-.1px}.cj-t th,.cj-t td{padding:9px 2.5px;border-bottom:1px solid var(--linea);text-align:right;white-space:nowrap}.cj-t th{font-size:11.5px;color:var(--gris)}.cj-t.p td:nth-child(2),.cj-t.p th:nth-child(2){text-align:left;white-space:normal;overflow-wrap:anywhere;min-width:78px}@media(min-width:480px){.cj-t{font-size:14px}.cj-t th,.cj-t td{padding:9px 6px}}body.en-caja .toast{bottom:calc(140px + env(safe-area-inset-bottom))}.cj-t td:first-child,.cj-t th:first-child{text-align:left}.cj-t tr[data-mov]{cursor:pointer}.cj-t .fijo td{background:var(--crema);font-weight:600}' +
    '.cj-bar{margin:10px 0}.cj-bar .l{display:flex;justify-content:space-between;gap:10px;font-size:14px}.cj-bar .b{height:8px;border-radius:4px;background:#ece9e1;margin-top:4px;overflow:hidden}.cj-bar .b i{display:block;height:100%;border-radius:4px}' +
    '.cj-ch button.quita{border-color:var(--mal);color:var(--mal)}' +
    '#cjMonto{font-size:30px;font-weight:700;text-align:center;padding:12px}.cj-ch{display:flex;flex-wrap:wrap;gap:6px}.cj-ch button{border:1px solid var(--linea);background:#fff;border-radius:999px;padding:9px 13px;font-size:14px;color:var(--tinta)}.cj-ch button.on{background:var(--azul);border-color:var(--azul);color:#fff}.cj-ch input[type=date]{width:auto;padding:7px 10px;border-radius:999px;font-size:14px}' +
    '.cj-seg{display:flex;gap:6px;margin-bottom:10px}.cj-seg button{flex:1;padding:10px;border-radius:10px;border:1px solid var(--linea);background:#fff;font-weight:600;color:var(--gris)}.cj-seg .on.cj-g,.cj-seg .on.cj-i{color:#fff;border-color:transparent}.cj-seg button:not(.on){background:#fff}' +
    '.cj-dat{border-top:1px solid var(--linea)}.cj-dat div{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid var(--linea);font-size:14px}.cj-dat span{color:var(--gris)}.cj-dat b{text-align:right;overflow-wrap:anywhere}.cj-cat{display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid var(--linea);font-size:14px}.cj-vac{text-align:center;color:var(--gris);padding:26px 10px}';
  document.head.appendChild(css);

  /* ---------- La pantalla ---------- */
  var vista = document.createElement('section'); vista.id = 'vCaja'; vista.className = 'oculto';
  mas.parentNode.insertBefore(vista, mas.nextSibling);
  VISTAS.push('vCaja');
  new MutationObserver(function () { document.body.classList.toggle('en-caja', !vista.classList.contains('oculto')); }).observe(vista, { attributes: true, attributeFilter: ['class'] });
  var hoja = document.createElement('div'); hoja.id = 'cjHoja'; hoja.className = 'modal hoja oculto'; hoja.innerHTML = '<div class="caja"></div>';
  document.body.insertBefore(hoja, $id('modal'));

  var acceso = document.createElement('div');
  acceso.className = 'card'; acceso.id = 'tsCaja'; acceso.dataset.cjabrir = 'mas'; acceso.style.cursor = 'pointer';
  acceso.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div><h3 style="margin:0">💰 Caja de tesorería</h3><div class="muted">Cargar gastos e ingresos, ver la planilla y el saldo</div></div><button type="button" class="btn" style="width:auto;margin:0" data-cjabrir="mas">Abrir</button></div>';
  mas.appendChild(acceso);
  var ini = $id('bRefrescar');
  if (ini) { var bi = document.createElement('button'); bi.type = 'button'; bi.className = 'btn'; bi.dataset.cjabrir = 'inicio'; bi.textContent = '💰 Abrir la caja'; ini.parentNode.insertBefore(bi, ini); }

  var E = null; // movimientos elegidos, o null si no se está eligiendo
  var C = null, tab = 'mov', origen = 'mas', filtro = '', pedido = 0;
  function abrir(desde) {
    origen = desde; mostrar('vCaja');
    document.querySelectorAll('nav.tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.ir === desde); });
    if (!C) vista.innerHTML = '<div class="cargando">Abriendo la caja…</div>'; else pintar();
    cargar(C ? C.periodo : '');
  }
  function cargar(p) {
    var n = ++pedido;
    if (E && p !== C.periodo) { E = null; barraSel(null); }
    if (C && p && p !== C.periodo) { var l = vista.querySelector('.cj-mes label small'); if (l) l.textContent = 'Cargando ' + mesTxt(p).toLowerCase() + '…'; }
    return api('adminCaja', token, p || '').then(function (r) { if (n !== pedido) return; C = r; pintar(); })
      .catch(function (x) { if (n !== pedido) return; if (C) { pintar(); toast(msg(x)); } else vista.innerHTML = '<button class="volver" type="button" data-cj="volver">← Volver</button><div class="error">' + e(msg(x)) + '</div>'; });
  }

  // Saldo con el que arranca el mes: el inicial más todo lo que entró y salió desde entonces
  function saldoAnterior() {
    var i = C.inicial; if (!i || C.periodo < i.desde) return null;
    return Object.keys(C.porMes).reduce(function (a, m) { return m >= i.desde && m < C.periodo ? a + C.porMes[m].ingresos - C.porMes[m].egresos : a; }, i.monto);
  }
  function automaticos() {
    var a = C.auto;
    return [['Cuotas cobradas', a.cuotas], ['Cuotas de ingreso', a.ingreso], ['Multas cobradas', a.multas], ['Inscripciones a eventos', a.eventos], ['Clases', a.clases]].filter(function (x) { return x[1]; });
  }

  function pintar() {
    var ant = saldoAnterior(), total = (ant || 0) + C.saldo, tope = hoyIso().slice(0, 7);
    vista.innerHTML = '<button class="volver" type="button" data-cj="volver">← Volver</button>' +
      '<div class="cj-mes"><button type="button" data-cj="antes" aria-label="Mes anterior">‹</button><label>' + e(mesTxt(C.periodo)) + '<small>Tocá para elegir otro mes</small><input type="month" id="cjMes" aria-label="Elegir mes" value="' + e(C.periodo) + '"></label><button type="button" data-cj="despues" aria-label="Mes siguiente"' + (C.periodo >= tope ? ' disabled' : '') + '>›</button></div>' +
      '<div class="cj-saldo"><div class="t">' + (ant === null ? 'Resultado del mes' : C.periodo === tope ? 'Plata en caja hoy' : 'Saldo al cierre del mes') + '</div><div class="v">' + pesos(ant === null ? C.saldo : total) + '</div>' +
      '<div class="g"><div>Entró<b>' + pesos(C.ingresos) + '</b></div><div>Salió<b>' + pesos(C.egresos) + '</b></div></div>' +
      '<div class="a">' + (ant !== null ? 'Venía del mes anterior: ' + pesos(ant) + ' · <button type="button" data-cj="inicial">cambiar saldo inicial</button>' :
        C.inicial ? 'El saldo de la caja se lleva desde ' + e(mesTxt(C.inicial.desde).toLowerCase()) + '.' : '<button type="button" data-cj="inicial">Poner cuánta plata había</button> para ver el saldo real de la caja') + '</div></div>' +
      '<div class="cj-tabs">' + [['mov', 'Movimientos'], ['pla', 'Planilla'], ['res', 'Resumen']].map(function (t) { return '<button type="button" data-cjtab="' + t[0] + '"' + (tab === t[0] ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join('') + '</div>' +
      (tab === 'mov' ? htmlMov() : tab === 'pla' ? htmlPlanilla(ant) : htmlResumen()) +
      (E ? '' : '<div class="cj-pie"><div><button type="button" class="cj-g" data-cjnuevo="Egreso">− Gasto</button><button type="button" class="cj-i" data-cjnuevo="Ingreso">+ Ingreso</button></div></div>');
    if (E) barraElegir();
  }
  function esRecibo(x) { return /^Recibo R-\d/.test(x.concepto); }
  function elegibles() { return C.movimientos.filter(function (x) { return !esRecibo(x) && (!filtro || x.tipo === filtro); }).map(function (x) { return String(x.id); }); }
  function dejarDeElegir() { if (!E) return; E = null; barraSel(null); pintar(); }
  function barraElegir() {
    barraSel({ n: E.length, uno: 'movimiento elegido', varios: 'movimientos elegidos', salir: dejarDeElegir, todos: function () { E = elegibles(); pintar(); },
      acciones: [{ txt: '🗑️ Borrar', clase: 'peligro', fn: function () { borrarMovs(E.slice()); } }] });
  }
  function borrarMovs(ids) {
    var l = ids.map(mov).filter(Boolean), uno = l.length === 1, tot = l.reduce(function (a, x) { return a + x.monto; }, 0);
    preguntar({ borrar: true, txt: uno ? 'Vas a borrar <b>' + e(l[0].concepto) + '</b>, ' + pesos(l[0].monto) + '.' : 'Vas a borrar <b>' + l.length + ' movimientos</b> por ' + pesos(tot) + ' en total.' }).then(function () {
      toast('Borrando…');
      return api('adminLote', token, 'adminCajaBorrar', ids.map(function (i) { return [i]; })).then(function (r) { cerrarHoja(); E = null; barraSel(null); contarLote(r, 'movimiento borrado', 'movimientos borrados'); return cargar(C.periodo); });
    }).catch(function (x) { toast(msg(x)); });
  }

  function filaMov(x) {
    var sal = x.tipo === 'Egreso';
    return '<button type="button" class="cj-mov" data-mov="' + e(x.id) + '"' + (E && esRecibo(x) ? ' disabled style="opacity:.45"' : '') + '>' + (E ? '<span class="tilde' + (E.indexOf(String(x.id)) >= 0 ? ' on' : '') + '"></span>' : '') + '<span class="i"><b>' + e(x.concepto) + '</b><span>' + [x.categoria !== x.concepto ? x.categoria : '', x.medio].filter(String).map(e).join(' · ') + '</span></span><span class="m ' + (sal ? 'cj-sal' : 'cj-ent') + '">' + (sal ? '− ' : '+ ') + pesos(x.monto) + '</span><span class="f">›</span></button>';
  }
  function htmlMov() {
    var l = C.movimientos.filter(function (x) { return !filtro || x.tipo === filtro; }).slice().reverse(), dia = '', h = '';
    h += '<div class="chips" style="padding-top:0">' + [['', 'Todo'], ['Egreso', 'Gastos'], ['Ingreso', 'Ingresos']].map(function (f) { return '<button type="button" class="chip' + (filtro === f[0] ? ' on' : '') + '" data-cjfil="' + f[0] + '">' + f[1] + '</button>'; }).join('') +
      (l.length && !E ? '<button type="button" class="link" data-cj="elegir" style="margin-left:auto;white-space:nowrap">Elegir varios</button>' : '') + '</div>';
    l.forEach(function (x) { if (x.orden !== dia) { dia = x.orden; h += '<div class="cj-dia">' + e(diaTxt(dia)) + '</div>'; } h += filaMov(x); });
    var au = filtro === 'Egreso' ? [] : automaticos();
    if (!l.length) h += '<div class="cj-vac">' + (filtro === 'Egreso' ? 'No hay gastos cargados' : filtro === 'Ingreso' ? 'No hay otros ingresos cargados' : 'No hay gastos ni ingresos cargados') + ' en ' + e(mesTxt(C.periodo).toLowerCase()) + '.<br>Usá los botones de abajo.</div>';
    if (!E) h += '<div style="text-align:center;margin:12px 0 4px"><button type="button" class="link" data-cj="cats">🏷️ Categorías de gastos e ingresos</button></div>';
    if (au.length) h += '<div class="cj-dia">Se suma solo, con los pagos que registrás</div>' + au.map(function (x) { return '<div class="cj-mov auto"><span class="i"><b>' + x[0] + '</b></span><span class="m cj-ent">+ ' + pesos(x[1]) + '</span></div>'; }).join('');
    return h;
  }

  function filasPlanilla(ant) {
    var s = ant || 0, f = [];
    automaticos().forEach(function (x) { s += x[1]; f.push({ fecha: 'mes', txt: x[0], ent: x[1], sal: 0, saldo: s }); });
    C.movimientos.forEach(function (x) { var g = x.tipo === 'Egreso'; s += g ? -x.monto : x.monto; f.push({ id: x.id, fecha: corta(x.orden), larga: x.fecha, txt: x.concepto, cat: x.categoria, medio: x.medio, usuario: x.usuario, ent: g ? 0 : x.monto, sal: g ? x.monto : 0, saldo: s }); });
    return f;
  }
  function htmlPlanilla(ant) {
    var f = filasPlanilla(ant);
    return '<div class="card" style="padding:12px 10px"><div class="cj-tw"><table class="cj-t p"><tr><th>Fecha</th><th>Detalle</th><th>Entra</th><th>Sale</th><th>Saldo</th></tr>' +
      (ant !== null ? '<tr class="fijo"><td></td><td>Saldo anterior</td><td></td><td></td><td>' + num2(ant) + '</td></tr>' : '') +
      f.map(function (x) { return '<tr' + (x.id ? ' data-mov="' + e(x.id) + '"' : '') + '><td>' + x.fecha + '</td><td>' + e(x.txt) + '</td><td class="cj-ent">' + (x.ent ? num(x.ent) : '') + '</td><td class="cj-sal">' + (x.sal ? num(x.sal) : '') + '</td><td>' + num2(x.saldo) + '</td></tr>'; }).join('') +
      '<tr class="fijo"><td></td><td>Total</td><td>' + num(C.ingresos) + '</td><td>' + num(C.egresos) + '</td><td>' + num2((ant || 0) + C.saldo) + '</td></tr></table></div>' +
      '<div class="muted" style="margin-top:8px">Tocá un renglón para corregirlo o borrarlo. Los que dicen "mes" son el total de lo cobrado en el sistema.</div></div>' +
      '<div class="fila2"><button class="btn sec" type="button" data-cj="imprimir" style="margin:0">🖨️ Imprimir</button><button class="btn sec" type="button" data-cj="excel" style="margin:0">⬇️ Bajar para Excel</button></div>';
  }
  function num2(n) { return (n < 0 ? '− ' : '') + num(n); }

  function barras(l, color) {
    var max = Math.max.apply(null, l.map(function (x) { return x[1]; }).concat([1]));
    return l.map(function (x) { return '<div class="cj-bar"><div class="l"><span>' + e(x[0]) + '</span><b>' + pesos(x[1]) + '</b></div><div class="b"><i style="width:' + Math.max(2, Math.round(x[1] / max * 100)) + '%;background:var(--' + color + ')"></i></div></div>'; }).join('');
  }
  function porTipo(t) { return C.porCategoria.filter(function (x) { return x.tipo === t; }).map(function (x) { return [x.categoria || 'Sin categoría', x.monto]; }); }
  function htmlResumen() {
    var g = porTipo('Egreso'), i = automaticos().concat(porTipo('Ingreso')).sort(function (a, b) { return b[1] - a[1]; });
    var ms = Object.keys(C.porMes).filter(function (m) { return /^\d{4}-\d{2}$/.test(m); }).sort().reverse().slice(0, 12);
    return '<div class="card"><h3>En qué se gastó</h3>' + (g.length ? barras(g, 'mal') : '<div class="muted">Sin gastos este mes.</div>') + '</div>' +
      '<div class="card"><h3>De dónde entró</h3>' + (i.length ? barras(i, 'ok') : '<div class="muted">Sin ingresos este mes.</div>') + '</div>' +
      '<div class="card"><h3>Mes a mes</h3>' + (ms.length ? '<table class="cj-t"><tr><th>Mes</th><th>Entró</th><th>Salió</th><th>Resultado</th></tr>' + ms.map(function (m) { var x = C.porMes[m]; return '<tr data-cjir="' + m + '" style="cursor:pointer"><td style="text-decoration:underline">' + mesTxt(m) + '</td><td>' + num(x.ingresos) + '</td><td>' + num(x.egresos) + '</td><td class="' + (x.ingresos < x.egresos ? 'cj-sal' : '') + '">' + num2(x.ingresos - x.egresos) + '</td></tr>'; }).join('') + '</table>' : '<div class="muted">Todavía no hay datos.</div>') + '</div>' +
      '<button class="btn sec" type="button" data-cj="cats">🏷️ Categorías</button>';
  }

  /* ---------- Hojas (cargar, ver, categorías, saldo inicial) ---------- */
  function abrirHoja(tit, html) { hoja.firstChild.innerHTML = '<h3><span>' + tit + '</span><button type="button" class="x" data-cj="cerrar" aria-label="Cerrar">✕</button></h3>' + html; hoja.classList.remove('oculto'); hoja.firstChild.scrollTop = 0; }
  function cerrarHoja() { hoja.classList.add('oculto'); hoja.firstChild.innerHTML = ''; }
  function mov(id) { return C.movimientos.filter(function (x) { return String(x.id) === id; })[0]; }

  var F = null; // lo que se está cargando
  function chips(l, sel, attr) { return l.map(function (k) { return '<button type="button" data-' + attr + '="' + e(k) + '"' + (k === sel ? ' class="on"' : '') + '>' + e(k) + '</button>'; }).join(''); }
  function formulario(f) {
    F = f;
    abrirHoja(f.id ? 'Corregir movimiento' : f.tipo === 'Egreso' ? 'Nuevo gasto' : 'Nuevo ingreso',
      (f.id ? '<div class="cj-seg"><button type="button" class="cj-g" data-ftipo="Egreso">Gasto</button><button type="button" class="cj-i" data-ftipo="Ingreso">Ingreso</button></div>' : '') +
      '<input id="cjMonto" inputmode="decimal" autocomplete="off" placeholder="$ 0" aria-label="Monto" value="' + (f.monto ? e(num(f.monto)) : '') + '"><div class="muted" id="cjVer" style="text-align:center;min-height:18px;margin-top:4px"></div>' +
      '<label id="cjCatL"></label><div class="cj-ch" id="cjCats"></div><input id="cjCatN" maxlength="60" placeholder="Nombre de la categoría nueva" class="oculto" style="margin-top:6px">' +
      '<label>Detalle (opcional)</label><input id="cjConc" maxlength="120" autocomplete="off" value="' + e(f.concepto || '') + '" placeholder="' + (f.tipo === 'Egreso' ? 'Ej.: factura de noviembre' : 'Ej.: rifa del torneo') + '">' +
      '<label>¿Cuándo?</label><div class="cj-ch" id="cjFechas"><button type="button" data-ffecha="' + hoyIso() + '">Hoy</button><button type="button" data-ffecha="' + ayerIso() + '">Ayer</button><input type="date" id="cjFecha" aria-label="Fecha" value="' + e(f.fecha) + '"></div>' +
      '<label>¿Cómo se pagó? (opcional)</label><div class="cj-ch" id="cjMed"></div>' +
      '<div class="error" id="cjErr"></div><button type="button" class="btn ' + (f.tipo === 'Egreso' ? '' : 'verde') + '" id="cjOk" style="margin-top:4px">' + (f.id ? 'Guardar cambios' : 'Guardar') + '</button>' +
      (f.id ? '' : '<button type="button" class="btn sec" id="cjOtro" style="margin-top:8px">Guardar y cargar otro</button>'));
    refrescarForm();
    if (!f.id && !f.monto) $id('cjMonto').focus();
  }
  function refrescarForm() {
    var l = (C.categorias[F.tipo] || []).slice(); if (F.categoria && l.indexOf(F.categoria) < 0 && !F.nueva) l.push(F.categoria);
    $id('cjCatL').textContent = F.tipo === 'Egreso' ? '¿En qué se gastó?' : '¿De dónde vino?';
    $id('cjCats').innerHTML = F.quitando ? l.map(function (k) { return '<button type="button" class="quita" data-fquita="' + e(k) + '">✕ ' + e(k) + '</button>'; }).join('') + '<button type="button" class="on" data-flista="1">Listo</button>' :
      chips(l, F.nueva ? '' : F.categoria, 'fcat') + '<button type="button" data-fnueva="1"' + (F.nueva ? ' class="on"' : '') + '>+ Otra</button>' + (l.length ? '<button type="button" data-flista="1" style="border-style:dashed;color:var(--gris)">✕ Borrar alguna</button>' : '');
    $id('cjCatN').classList.toggle('oculto', !F.nueva || F.quitando);
    $id('cjMed').innerHTML = chips(C.medios, F.medio, 'fmed');
    var fe = $id('cjFecha').value;
    $id('cjFechas').querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.ffecha === fe); });
    hoja.querySelectorAll('[data-ftipo]').forEach(function (b) { b.classList.toggle('on', b.dataset.ftipo === F.tipo); });
  }
  function guardar(btn, otro) {
    if (btn.disabled) return;
    var err = $id('cjErr'), m = leerMonto($id('cjMonto').value), cat = F.nueva ? $id('cjCatN').value.trim() : F.categoria || '', con = $id('cjConc').value.trim(), fe = $id('cjFecha').value;
    err.textContent = '';
    if (!m) { err.textContent = $id('cjMonto').value.trim() ? 'No entiendo ese monto. Escribilo como 15500 o 15.500,50' : 'Poné el monto.'; return; }
    if (!cat && !con) { err.textContent = 'Elegí una categoría o escribí un detalle.'; return; }
    if (!fe) { err.textContent = 'Poné la fecha.'; return; }
    var d = { tipo: F.tipo, monto: m, fecha: fe, categoria: cat, concepto: con || cat, medio: F.medio || '' }, id = F.id, otroBtn = btn.id === 'cjOk' ? $id('cjOtro') : $id('cjOk');
    ocupado(btn, true, 'Guardando…'); if (otroBtn) otroBtn.disabled = true;
    (id ? api('adminCajaEditar', token, id, d) : api('adminCajaGuardar', token, d)).then(function () {
      toast(id ? 'Movimiento corregido' : (d.tipo === 'Egreso' ? 'Gasto' : 'Ingreso') + ' de ' + pesos(m) + ' guardado');
      if (cat && C.categorias[d.tipo].indexOf(cat) < 0) C.categorias[d.tipo].push(cat);
      if (otro) formulario({ tipo: d.tipo, fecha: fe, medio: d.medio }); else cerrarHoja();
      cargar(fe.slice(0, 7));
    }).catch(function (x) { err.textContent = msg(x); ocupado(btn, false); if (otroBtn) otroBtn.disabled = false; });
  }

  function detalle(x) {
    var rec = /^Recibo (R-\d+)/.exec(x.concepto);
    abrirHoja(x.tipo === 'Egreso' ? 'Gasto' : 'Ingreso', '<div style="text-align:center;font-size:30px;font-weight:700" class="' + (x.tipo === 'Egreso' ? 'cj-sal' : 'cj-ent') + '">' + (x.tipo === 'Egreso' ? '− ' : '+ ') + pesos(x.monto) + '</div>' +
      '<div class="cj-dat" style="margin-top:12px">' + [['Detalle', x.concepto], ['Categoría', x.categoria], ['Fecha', x.fecha], ['Medio', x.medio], ['Lo cargó', x.usuario]].filter(function (d) { return d[1]; }).map(function (d) { return '<div><span>' + d[0] + '</span><b>' + e(d[1]) + '</b></div>'; }).join('') + '</div>' +
      (rec ? '<div class="aviso" style="margin:12px 0 0">Viene del recibo ' + rec[1] + '. Si estuvo mal, anulá el recibo desde Más → Recibos y se saca solo de acá.</div>' : '<button type="button" class="btn" data-dacc="editar" data-id="' + e(x.id) + '">✏️ Corregir</button>') +
      '<div class="fila2">' + '<button type="button" class="btn sec" data-dacc="repetir" data-id="' + e(x.id) + '" style="margin-top:8px">🔁 Repetir</button>' + (rec ? '' : '<button type="button" class="btn peligro" data-dacc="borrar" data-id="' + e(x.id) + '" style="margin-top:8px">🗑️ Borrar</button>') + '</div>' +
      '<div class="muted" style="margin-top:8px;text-align:center">"Repetir" carga uno igual con fecha de hoy. Sirve para los gastos de todos los meses.</div><div class="error" id="cjErr"></div>');
  }
  var K = {}; // categorías marcadas para borrar: {'Egreso|Luz': true}
  function hojaCats() {
    var n = Object.keys(K).length;
    abrirHoja('Categorías', '<div class="muted">Tocá las que quieras borrar. Lo que ya cargaste con ellas no cambia.</div>' + [['Egreso', 'Gastos'], ['Ingreso', 'Ingresos']].map(function (t) {
      return '<h4 style="margin:16px 0 8px">' + t[1] + '</h4><div class="cj-ch">' + ((C.categorias[t[0]] || []).map(function (k) { var on = K[t[0] + '|' + k]; return '<button type="button" data-cmarca="' + e(t[0] + '|' + k) + '"' + (on ? ' style="background:var(--mal);border-color:var(--mal);color:#fff"' : '') + '>' + (on ? '✓ ' : '') + e(k) + '</button>'; }).join('') || '<span class="muted">No hay ninguna.</span>') + '</div>' +
        '<div style="display:flex;gap:6px;margin-top:8px"><input id="cjN' + t[0] + '" maxlength="60" placeholder="Nueva (ej.: Celular)"><button type="button" class="btn sec" style="width:auto;margin:0" data-cagregar="' + t[0] + '">Agregar</button></div>';
    }).join('') + '<div class="error" id="cjErr"></div>' + (n ? '<button type="button" class="btn" id="cjCBorrar" style="margin-top:4px;background:var(--mal)">🗑️ Borrar ' + n + (n === 1 ? ' categoría' : ' categorías') + '</button>' : ''));
  }
  function borrarCats(lista, despues) { // lista: [['Egreso','Luz'],…]
    preguntar({ borrar: true, txt: 'Vas a borrar ' + (lista.length === 1 ? 'la categoría <b>' + e(lista[0][1]) + '</b>' : '<b>' + lista.length + ' categorías</b>: ' + lista.map(function (x) { return e(x[1]); }).join(', ')) + '. Los movimientos ya cargados no cambian.' }).then(function () {
      toast('Borrando…');
      return ['Egreso', 'Ingreso'].reduce(function (p, t) {
        var fuera = lista.filter(function (x) { return x[0] === t; }).map(function (x) { return x[1]; }); if (!fuera.length) return p;
        return p.then(function () { return api('adminCajaCategorias', token, t, C.categorias[t].filter(function (k) { return fuera.indexOf(k) < 0; })); }).then(function (c) { C.categorias = c; });
      }, Promise.resolve()).then(function () { toast(lista.length === 1 ? 'Categoría borrada' : lista.length + ' categorías borradas'); despues(); });
    }).catch(function (x) { toast(msg(x)); });
  }
  function guardarCats(btn, tipo, l) { btn.disabled = true; api('adminCajaCategorias', token, tipo, l).then(function (c) { C.categorias = c; hojaCats(); toast('Categoría agregada'); }).catch(function (x) { btn.disabled = false; $id('cjErr').textContent = msg(x); }); }

  function hojaInicial() {
    var i = C.inicial;
    abrirHoja('Saldo inicial de la caja', '<div class="muted">Poné cuánta plata había al empezar un mes, sumando efectivo y banco. Desde ahí el sistema arrastra el saldo solo, mes a mes.</div>' +
      '<label>Había al empezar el mes de</label><input type="month" id="cjIDesde" value="' + e(i ? i.desde : C.periodo) + '"><label>Monto</label><input id="cjIMonto" inputmode="decimal" placeholder="$ 0" value="' + (i ? e(num(i.monto)) : '') + '">' +
      '<div class="error" id="cjErr"></div><button type="button" class="btn" id="cjIOk" style="margin-top:4px">Guardar</button>' + (i ? '<button type="button" class="btn sec" id="cjINo" style="margin-top:8px">No llevar saldo acumulado</button>' : ''));
  }
  function guardarInicial(btn, d) { ocupado(btn, true, 'Guardando…'); api('adminCajaInicial', token, d).then(function (r) { C.inicial = r; cerrarHoja(); pintar(); toast('Guardado'); }).catch(function (x) { $id('cjErr').textContent = msg(x); ocupado(btn, false); }); }

  /* ---------- Imprimir y bajar ---------- */
  var escudo = '';
  fetch('escudo.svg').then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { escudo = t.replace(/<\?xml[^>]*>/, ''); }).catch(function () {});
  function imprimir() {
    var w = window.open('', '_blank');
    if (!w) { toast('El navegador bloqueó la ventana: permití las ventanas emergentes para este sitio.'); return; }
    var ant = saldoAnterior(), tabla = function (t, l, tot) { return '<div><h3>' + t + '</h3><table>' + (l.map(function (x) { return '<tr><td>' + e(x[0]) + '</td><td class="n">' + pesos(x[1]) + '</td></tr>'; }).join('') || '<tr><td colspan="2">Nada cargado</td></tr>') + '<tr class="t"><td>Total</td><td class="n">' + pesos(tot) + '</td></tr></table></div>'; };
    var h = '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Caja ' + mesTxt(C.periodo) + '</title><style>@page{size:A4;margin:14mm}body{font:13px/1.4 Georgia,serif;color:#1d1d1b;max-width:820px;margin:0 auto;padding:0 14px 20px}.barra{text-align:center;padding:12px}.barra button{background:#1f3d2b;color:#fff;border:0;border-radius:8px;padding:11px 18px;font-size:15px}' +
      'header{display:flex;gap:14px;align-items:center;border-bottom:2px solid #1f3d2b;padding-bottom:8px}header svg{height:58px;width:auto}h1{font-size:19px;margin:0;color:#1f3d2b}h3{font-size:14.5px;margin:16px 0 4px}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #ccc;padding:5px;text-align:left}th{background:#f1ede4}.n{text-align:right;white-space:nowrap}.t td{font-weight:bold;border-top:1.5px solid #333}.dos{display:grid;grid-template-columns:1fr 1fr;gap:24px}.sal{background:#f1ede4;padding:9px 12px;border-radius:6px;margin-top:14px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px 16px}.fir{display:flex;gap:40px;margin-top:60px;break-inside:avoid}.fir div{flex:1;border-top:1px solid #333;text-align:center;padding-top:4px}tr{break-inside:avoid}@media print{.barra{display:none}body{padding:0}}</style></head><body><div class="barra"><button onclick="window.print()">Imprimir o guardar en PDF</button></div>' +
      '<header>' + escudo + '<div><h1>' + e(C.club) + '</h1>Planilla de caja · ' + mesTxt(C.periodo) + '</div></header>' +
      '<div class="sal">' + (ant !== null ? '<span>Saldo anterior: <b>' + pesos(ant) + '</b></span>' : '') + '<span>Entró: <b>' + pesos(C.ingresos) + '</b></span><span>Salió: <b>' + pesos(C.egresos) + '</b></span><span>' + (ant !== null ? 'Saldo final' : 'Resultado del mes') + ': <b>' + pesos((ant || 0) + C.saldo) + '</b></span></div>' +
      '<div class="dos">' + tabla('Ingresos', automaticos().concat(porTipo('Ingreso')), C.ingresos) + tabla('Gastos', porTipo('Egreso'), C.egresos) + '</div>' +
      '<h3>Movimientos</h3><table><tr><th>Fecha</th><th>Detalle</th><th>Categoría</th><th>Medio</th><th class="n">Entra</th><th class="n">Sale</th><th class="n">Saldo</th></tr>' +
      filasPlanilla(ant).map(function (x) { return '<tr><td>' + (x.larga || 'Total del mes') + '</td><td>' + e(x.txt) + '</td><td>' + e(x.cat || '') + '</td><td>' + e(x.medio || '') + '</td><td class="n">' + (x.ent ? num(x.ent) : '') + '</td><td class="n">' + (x.sal ? num(x.sal) : '') + '</td><td class="n">' + num2(x.saldo) + '</td></tr>'; }).join('') + '</table>' +
      '<div class="fir"><div>Tesorero/a</div><div>Presidente</div></div></body></html>';
    w.document.open(); w.document.write(h); w.document.close();
  }
  function excel() {
    var ant = saldoAnterior(), q = function (v) { v = String(v == null ? '' : v); if (/^[=+@-]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }, n = function (v) { return v === '' ? '' : String(Math.round(v * 100) / 100).replace('.', ','); };
    var l = [['Fecha', 'Detalle', 'Categoría', 'Medio', 'Entra', 'Sale', 'Saldo', 'Cargado por'].map(q).join(';')];
    if (ant !== null) l.push([q(''), q('Saldo anterior'), '', '', '', '', n(ant), ''].join(';'));
    filasPlanilla(ant).forEach(function (x) { l.push([q(x.larga || mesTxt(C.periodo)), q(x.txt), q(x.cat || 'Cobrado en el sistema'), q(x.medio), n(x.ent || ''), n(x.sal || ''), n(x.saldo), q(x.usuario)].join(';')); });
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + l.join('\r\n')], { type: 'text/csv;charset=utf-8' })); a.download = 'caja-' + C.periodo + '.csv';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  /* ---------- Toques ---------- */
  document.addEventListener('click', function (ev) { var b = ev.target.closest && ev.target.closest('[data-cjabrir]'); if (b) abrir(b.dataset.cjabrir); });
  vista.addEventListener('change', function (ev) { if (ev.target.id === 'cjMes' && ev.target.value) cargar(ev.target.value); });
  vista.addEventListener('click', function (ev) {
    if (ev.target.id === 'cjMes') { try { ev.target.showPicker(); } catch (x) { /* el navegador lo abre solo */ } return; }
    var t = ev.target.closest('[data-cj],[data-cjtab],[data-cjfil],[data-cjnuevo],[data-mov],[data-cjir]'); if (!t) return;
    var d = t.dataset;
    if (d.cj === 'volver') ir(origen);
    else if (d.cj === 'antes') cargar(mesMas(C.periodo, -1));
    else if (d.cj === 'despues') cargar(mesMas(C.periodo, 1));
    else if (d.cj === 'inicial') hojaInicial();
    else if (d.cj === 'cats') { K = {}; hojaCats(); }
    else if (d.cj === 'elegir') { E = []; pintar(); }
    else if (d.cj === 'imprimir') imprimir();
    else if (d.cj === 'excel') excel();
    else if (d.cjtab) { tab = d.cjtab; if (E) { E = null; barraSel(null); } pintar(); }
    else if (d.cjfil !== undefined) { filtro = d.cjfil; pintar(); }
    else if (d.cjir) { cargar(d.cjir); window.scrollTo(0, 0); }
    else if (d.cjnuevo) formulario({ tipo: d.cjnuevo, fecha: C.periodo === hoyIso().slice(0, 7) ? hoyIso() : finDeMes(C.periodo) });
    else if (d.mov) {
      if (E) { var i = E.indexOf(d.mov); if (i < 0) E.push(d.mov); else E.splice(i, 1); pintar(); return; }
      var x = mov(d.mov); if (x) detalle(x);
    }
  });
  hoja.addEventListener('input', function (ev) {
    if ($id('cjErr')) $id('cjErr').textContent = '';
    if (ev.target.id === 'cjMonto') { var m = leerMonto(ev.target.value); $id('cjVer').textContent = m ? pesos(m) : ''; }
    else if (ev.target.id === 'cjFecha') refrescarForm();
  });
  hoja.addEventListener('click', function (ev) {
    if (ev.target === hoja) { if (!F || !$id('cjMonto')) cerrarHoja(); return; } // un toque afuera no pierde lo que se está cargando
    var t = ev.target.closest('button'); if (!t) return; var d = t.dataset, x;
    if ($id('cjErr')) $id('cjErr').textContent = '';
    if (d.cj === 'cerrar') { F = null; cerrarHoja(); }
    else if (d.fcat) { F.nueva = false; F.categoria = F.categoria === d.fcat ? '' : d.fcat; refrescarForm(); }
    else if (d.flista) { F.quitando = !F.quitando; refrescarForm(); }
    else if (d.fquita) borrarCats([[F.tipo, d.fquita]], function () { if (F.categoria === d.fquita) F.categoria = ''; if (!C.categorias[F.tipo].length) F.quitando = false; refrescarForm(); });
    else if (d.fnueva) { F.nueva = !F.nueva; refrescarForm(); if (F.nueva) $id('cjCatN').focus(); }
    else if (d.fmed) { F.medio = F.medio === d.fmed ? '' : d.fmed; refrescarForm(); }
    else if (d.ffecha) { $id('cjFecha').value = d.ffecha; refrescarForm(); }
    else if (d.ftipo) { if (F.tipo !== d.ftipo) { F.tipo = d.ftipo; F.categoria = ''; refrescarForm(); } }
    else if (t.id === 'cjOk') guardar(t, false);
    else if (t.id === 'cjOtro') guardar(t, true);
    else if (d.dacc) {
      x = mov(d.id); if (!x) { cerrarHoja(); return; }
      if (d.dacc === 'borrar') borrarMovs([d.id]);
      else formulario({ id: d.dacc === 'editar' ? x.id : null, tipo: x.tipo === 'Ingreso' ? 'Ingreso' : 'Egreso', monto: x.monto, categoria: x.categoria, concepto: x.concepto === x.categoria || (d.dacc === 'repetir' && /^Recibo R-/.test(x.concepto)) ? '' : x.concepto, medio: x.medio, fecha: d.dacc === 'editar' ? x.orden : hoyIso() });
    } else if (d.cmarca) { if (K[d.cmarca]) delete K[d.cmarca]; else K[d.cmarca] = true; hojaCats(); }
    else if (t.id === 'cjCBorrar') borrarCats(Object.keys(K).map(function (k) { return [k.slice(0, k.indexOf('|')), k.slice(k.indexOf('|') + 1)]; }), function () { K = {}; hojaCats(); });
    else if (d.cagregar) {
      var v = $id('cjN' + d.cagregar).value.trim(); if (!v) return;
      if (C.categorias[d.cagregar].some(function (k) { return k.toLowerCase() === v.toLowerCase(); })) { $id('cjErr').textContent = 'Esa categoría ya existe.'; return; }
      guardarCats(t, d.cagregar, C.categorias[d.cagregar].concat([v]));
    } else if (t.id === 'cjIOk') {
      var tx = $id('cjIMonto').value.trim(), m = /^\$?\s*0+$/.test(tx) ? 0 : leerMonto(tx);
      if (!$id('cjIDesde').value || (!m && !/^\$?\s*0+$/.test(tx))) { $id('cjErr').textContent = 'Poné el mes y el monto. Si no había nada, poné 0.'; return; }
      guardarInicial(t, { desde: $id('cjIDesde').value, monto: m });
    } else if (t.id === 'cjINo') guardarInicial(t, null);
  });
})();

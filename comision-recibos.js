/* Comisión CABB — Recibos: talonario propio con el escudo del club.
 * Se emiten a un socio o a cualquier persona, quedan numerados y grabados en la planilla (hoja "Recibos")
 * y se imprimen en una hoja A4 con original y duplicado. No se borran: se anulan con un motivo.
 */
(function () {
  var mas = document.getElementById('vMas'); if (!mas) return;
  function e(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML.replace(/"/g, '&quot;'); }
  function $id(id) { return document.getElementById(id); }
  function hoyIso() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function nuevoId() { return 'T' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10); }

  /* ---------- Montos ---------- */
  // Acepta 15500 · 15.500 · 15.500,50 · 15500,50
  function leerMonto(t) {
    t = String(t || '').replace(/[$\s]/g, '');
    if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t)) t = t.replace(/\./g, '').replace(',', '.');
    else if (/^\d+,\d{1,2}$/.test(t)) t = t.replace(',', '.');
    else if (!/^\d+(\.\d{1,2})?$/.test(t)) return 0;
    var n = Math.round(Number(t) * 100) / 100;
    return n > 0 && n < 1e9 ? n : 0;
  }
  var UNI = ['', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve',
    'veinte', 'veintiún', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
  var DEC = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
  var CEN = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
  function hasta999(n) {
    if (n === 100) return 'cien';
    var c = Math.floor(n / 100), r = n % 100;
    var d = r < 30 ? UNI[r] : DEC[Math.floor(r / 10)] + (r % 10 ? ' y ' + UNI[r % 10] : '');
    return (CEN[c] + ' ' + d).trim();
  }
  function enLetras(monto) {
    var cent = Math.round(monto * 100), ent = Math.floor(cent / 100); cent = cent % 100;
    var mill = Math.floor(ent / 1e6), mil = Math.floor(ent / 1000) % 1000, resto = ent % 1000, p = [];
    if (mill) p.push(mill === 1 ? 'un millón' : hasta999(mill) + ' millones');
    if (mil) p.push(mil === 1 ? 'mil' : hasta999(mil) + ' mil');
    if (resto) p.push(hasta999(resto));
    var t = p.join(' ') || 'cero';
    t += (mill && !mil && !resto ? ' de' : '') + (ent === 1 ? ' peso' : ' pesos') + (cent ? ' con ' + ('0' + cent).slice(-2) + '/100' : '');
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  /* ---------- Impresión ---------- */
  var escudo = '';
  fetch('escudo.svg').then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { escudo = t.replace(/<\?xml[^>]*>/, ''); }).catch(function () {});

  function hojaRecibo(r, club, copia) {
    return '<section class="rec' + (copia === 'Duplicado' ? ' dup' : '') + '">' + (r.anulado ? '<div class="anu">ANULADO</div>' : '') +
      '<header><div class="esc">' + escudo + '</div><div class="club"><b>' + e(club) + '</b><span>Recibo</span></div>' +
      '<div class="num"><b>' + e(r.numero) + '</b><span>' + e(r.fecha) + '</span><i>' + copia + '</i></div></header>' +
      '<div class="cuerpo"><p><label>Recibimos de</label><strong>' + e(r.de) + '</strong>' + (r.nro ? ' · socio Nº ' + e(r.nro) : '') + (r.dni ? ' · DNI ' + e(r.dni) : '') + '</p>' +
      '<p><label>La cantidad de</label>' + e(enLetras(r.monto)) + '</p>' +
      '<p><label>En concepto de</label>' + e(r.detalle) + '</p>' +
      (r.obs ? '<p><label>Observaciones</label>' + e(r.obs) + '</p>' : '') + '</div>' +
      '<footer><div class="tot"><b>' + e(r.montoTxt) + '</b>' + (r.medio ? '<span>' + e(r.medio) + '</span>' : '') + '</div>' +
      '<div class="fir"><div></div><span>Firma y aclaración</span><small>Emitido por ' + e(r.emitidoPor) + '</small></div></footer>' +
      (r.anulado ? '<div class="mot">Anulado el ' + e(r.anuladoEl) + ' por ' + e(r.anuladoPor) + ': ' + e(r.motivo) + '</div>' : '') + '</section>';
  }
  function paginaRecibo(l, club) {
    var r = l[0];
    return '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + (l.length > 1 ? 'Recibos' : 'Recibo ' + e(r.numero) + ' - ' + e(r.de)) + '</title><style>' +
      '@page{size:A4 portrait;margin:12mm}*{box-sizing:border-box}body{margin:0;background:#ece9e1;color:#1d1d1b;font:15px/1.45 Georgia,"Times New Roman",serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      '.barra{position:sticky;top:0;z-index:5;background:#fff;border-bottom:1px solid #ddd;padding:10px;text-align:center;font-family:Arial,sans-serif}.barra button{background:#1f3d2b;color:#fff;border:0;border-radius:8px;padding:11px 18px;font-size:15px}.barra label{display:inline-block;margin:6px 0 0 12px;font-size:14px}' +
      'main{max-width:186mm;margin:16px auto;padding:0 10px}.rec{position:relative;background:#fff;border:1.5px solid #1f3d2b;border-radius:6px;padding:16px 20px;min-height:122mm;display:flex;flex-direction:column}' +
      'header{display:flex;align-items:center;gap:14px;border-bottom:2px solid #1f3d2b;padding-bottom:10px}.esc svg{height:68px;width:auto;display:block}.club{flex:1}.club b{display:block;font-size:19px;line-height:1.2;color:#1f3d2b}.club span{font-size:15px;color:#555}' +
      '.num{text-align:right;white-space:nowrap}.num b{display:block;font-size:20px;color:#1f3d2b}.num span{display:block}.num i{font-size:12.5px;color:#666}' +
      '.cuerpo{flex:1;padding:8px 0}.cuerpo p{margin:0;padding:7px 0;border-bottom:1px dotted #aaa;overflow-wrap:anywhere}.cuerpo label{display:inline-block;min-width:125px;color:#666;font-size:14px}' +
      'footer{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;padding-top:12px}.tot{background:#f1ede4;border-radius:6px;padding:9px 16px}.tot b{display:block;font-size:23px}.tot span{font-size:13.5px;color:#555}' +
      '.fir{width:45%;text-align:center;font-size:13px}.fir div{height:44px;border-bottom:1px solid #333}.fir span,.fir small{display:block;color:#555}' +
      '.anu{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:bold 74px Arial,sans-serif;color:rgba(179,38,30,.2);transform:rotate(-18deg);pointer-events:none}.mot{margin-top:8px;font-size:13px;color:#b3261e}' +
      '.corte{border-top:1px dashed #888;margin:7mm 0}.par+.par{margin-top:7mm}main:not(.solo) .par+.par{break-before:page;margin-top:0}.solo .dup,.solo .corte{display:none}' +
      '@media(max-width:520px){header{flex-wrap:wrap}.club b{font-size:16px}.esc svg{height:52px}.num{width:100%;display:flex;gap:12px;align-items:baseline;text-align:left}.cuerpo label{display:block}.fir{width:50%}.tot b{font-size:19px}.rec{min-height:0;padding:14px}}' +
      '@media print{body{background:#fff}.barra{display:none}main{margin:0;padding:0;max-width:none}.rec{break-inside:avoid;min-height:124mm}}</style></head><body>' +
      '<div class="barra"><button onclick="window.print()">Imprimir o guardar en PDF</button><label><input type="checkbox" checked onchange="document.querySelector(\'main\').classList.toggle(\'solo\',!this.checked)"> con duplicado para el club</label></div>' +
      '<main>' + l.map(function (x) { return '<div class="par">' + hojaRecibo(x, club, 'Original') + '<div class="corte"></div>' + hojaRecibo(x, club, 'Duplicado') + '</div>'; }).join('') + '</main></body></html>';
  }
  function abrirRecibo(r, club) { abrirVarios([r], club); }
  function abrirVarios(l, club) {
    var w = window.open('', '_blank');
    if (!w) { toast('El navegador bloqueó la ventana: permití las ventanas emergentes para este sitio.'); return; }
    w.document.open(); w.document.write(paginaRecibo(l, club)); w.document.close();
  }

  /* ---------- Tarjeta en "Más" ---------- */
  var css = document.createElement('style');
  css.textContent = '.re-g{display:grid;grid-template-columns:1fr 1fr;gap:6px}.re-g label{margin-top:6px}.re-sw{display:flex;gap:10px;align-items:flex-start;margin:10px 0 0;color:var(--tinta)}.re-sw input{width:auto;margin-top:3px}.re-sw small{display:block;color:var(--gris)}' +
    '.re-let{min-height:20px;font-size:13px;color:var(--gris);margin-top:4px}.re-it{padding:10px 0;border-top:1px solid var(--linea);font-size:14px}.re-it .l{display:flex;justify-content:space-between;gap:10px}.re-it .l b:last-child{white-space:nowrap}' +
    '.re-it .s{color:var(--gris);font-size:12.5px;overflow-wrap:anywhere}.re-it.x .l{text-decoration:line-through;color:var(--gris)}.re-it .mot{color:var(--mal);font-size:12.5px}';
  document.head.appendChild(css);
  var card = document.createElement('div');
  card.className = 'card'; card.id = 'reCard';
  card.innerHTML = '<details><summary style="font-weight:600;cursor:pointer">✍️ Recibos</summary><div id="reCuerpo" style="margin-top:10px"><div class="muted">Cargando…</div></div></details>';
  mas.appendChild(card);

  var R = null, idActual = nuevoId(), E = null; // E: recibos elegidos {id: recibo}, o null
  function nroElegido() { var m = $id('reDe').value.match(/\(Nº (\d+)\)\s*$/); return m ? m[1] : ''; }
  function pintar() {
    $id('reCuerpo').innerHTML = '<div class="muted">Hacé un recibo por cualquier cobro, a un socio o a otra persona. Queda numerado y grabado en la planilla, con la fecha, el motivo y quién lo hizo. Las cuotas que registrás como pagadas ya tienen su propio comprobante.</div>' +
      '<form id="reForm" autocomplete="off"><label>Recibimos de</label><input id="reDe" list="reSocios" maxlength="120" placeholder="Buscá un socio o escribí un nombre"><datalist id="reSocios"></datalist>' +
      '<div id="reDniCaja"><label>DNI o CUIT (opcional)</label><input id="reDni" maxlength="20" inputmode="numeric"></div>' +
      '<div class="re-g"><div><label>Monto</label><input id="reMonto" inputmode="decimal" placeholder="15.500"></div><div><label>Fecha</label><input id="reFecha" type="date" value="' + hoyIso() + '"></div></div><div class="re-let" id="reLetras"></div>' +
      '<label>Detalle: en concepto de qué</label><textarea id="reDet" rows="2" maxlength="300" placeholder="Ej.: alquiler del salón, donación, venta de un tablero"></textarea>' +
      '<div class="re-g"><div><label>Medio</label><select id="reMedio"><option value="">Sin indicar</option>' + R.medios.map(function (m) { return '<option>' + e(m) + '</option>'; }).join('') + '</select></div>' +
      '<div><label>Observaciones (opcional)</label><input id="reObs" maxlength="300"></div></div>' +
      '<label class="re-sw"><input type="checkbox" id="reCaja"><span>Anotarlo también como ingreso en la caja<small>No lo marques si es una cuota, una clase o un evento ya cobrado en el sistema: se contaría dos veces.</small></span></label>' +
      '<button class="btn" id="reEmitir" type="submit" style="margin-top:12px">Hacer el recibo</button><div class="error" id="reErr"></div></form>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin:16px 0 4px"><h3 style="margin:0">Recibos hechos</h3><button type="button" class="link" id="reElegir">Elegir varios</button></div><input id="reBuscar" type="search" placeholder="Buscar por nombre, número, detalle o fecha"><div id="reLista"></div>';
    pintarLista(); cargarSocios();
  }
  function pintarLista() {
    var l = R.lista;
    $id('reLista').innerHTML = (l.length ? l.map(function (r, i) {
      if (E) return '<div class="re-it' + (r.anulado ? ' x' : '') + '" data-remarca="' + i + '" style="display:flex;gap:10px;align-items:center;cursor:pointer"><span class="tilde' + (E[r.id] ? ' on' : '') + '"></span><div style="flex:1;min-width:0"><div class="l"><b>' + e(r.numero) + ' · ' + e(r.de) + '</b><b>' + e(r.montoTxt) + '</b></div><div class="s">' + e(r.fecha) + ' · ' + e(r.detalle) + '</div></div></div>';
      return '<div class="re-it' + (r.anulado ? ' x' : '') + '"><div class="l"><b>' + e(r.numero) + ' · ' + e(r.de) + '</b><b>' + e(r.montoTxt) + '</b></div>' +
        '<div class="s">' + e(r.fecha) + ' · ' + e(r.detalle) + '</div><div class="s">Lo hizo ' + e(r.emitidoPor) + ' el ' + e(r.emitidoEl) + (r.enCaja ? ' · en la caja' : '') + '</div>' +
        (r.anulado ? '<div class="mot">Anulado por ' + e(r.anuladoPor) + ': ' + e(r.motivo) + '</div>' : '') +
        '<div style="margin-top:4px"><button class="mini" type="button" data-rever="' + i + '">ver e imprimir</button>' + (r.anulado ? '' : ' <button class="mini" type="button" data-reanular="' + i + '">anular</button>') + '</div></div>';
    }).join('') : '<div class="muted" style="margin-top:8px">' + (R.total ? 'Ningún recibo coincide con la búsqueda.' : 'Todavía no hay recibos.') + '</div>') +
      (R.encontrados > l.length ? '<div class="muted">Se muestran los últimos ' + l.length + ' de ' + R.encontrados + '. Buscá para encontrar uno más viejo.</div>' : '');
  }
  function elegidos() { return Object.keys(E).map(function (k) { return E[k]; }); }
  function salirElegir() { if (!E) return; E = null; barraSel(null); $id('reElegir').classList.remove('oculto'); pintarLista(); }
  function barraRec() {
    var l = elegidos();
    barraSel({ n: l.length, uno: 'recibo elegido', varios: 'recibos elegidos', salir: salirElegir, todos: function () { R.lista.forEach(function (r) { E[r.id] = r; }); pintarLista(); barraRec(); },
      acciones: [{ txt: '🖨️ Imprimir', clase: 'sec', fn: function () { abrirVarios(elegidos(), R.club); } }, { txt: 'Anular', clase: 'peligro', fn: anularVarios }] });
  }
  function anularVarios() {
    var l = elegidos().filter(function (r) { return !r.anulado; });
    if (!l.length) { toast('Los que elegiste ya están anulados'); return; }
    modal('<h3 style="margin-top:0">¿Anular ' + (l.length === 1 ? 'el recibo ' + e(l[0].numero) : l.length + ' recibos') + '?</h3><div class="muted">Quedan en la lista como anulados, y sus números no se vuelven a usar. Los que estaban en la caja se sacan de ahí.</div><label>¿Por qué los anulás?</label><input id="reMotV" maxlength="200">',
      [{ txt: 'Cancelar', clase: 'sec' }, { txt: 'Sí, anular', clase: 'peligro', fn: function () {
        var m = $id('reMotV').value.trim(); if (!m) { toast('Poné por qué los anulás'); return; }
        toast('Anulando…'); api('adminLote', token, 'adminReciboAnular', l.map(function (r) { return [r.id, m]; })).then(function (x) { salirElegir(); contarLote(x, 'recibo anulado', 'recibos anulados'); return cargarLista(); }).catch(function (x) { toast(msg(x)); });
      } }]);
  }
  function cargarSocios() {
    var poner = function (l) { if ($id('reSocios')) $id('reSocios').innerHTML = l.map(function (s) { return '<option value="' + e(s.apellido + ', ' + s.nombre + ' (Nº ' + s.nro + ')') + '">'; }).join(''); };
    if (socios.length) poner(socios); else api('adminSocios', token).then(poner).catch(function () {});
  }
  var pedido = 0;
  function cargarLista() {
    var n = ++pedido, q = $id('reBuscar') ? $id('reBuscar').value : '';
    return api('adminRecibos', token, q).then(function (r) { if (n === pedido) { R = r; pintarLista(); } });
  }
  card.querySelector('details').addEventListener('toggle', function () {
    if (!this.open || R) return;
    api('adminRecibos', token, '').then(function (r) { R = r; pintar(); }).catch(function (x) { $id('reCuerpo').innerHTML = '<div class="error">' + e(msg(x)) + '</div>'; });
  });

  var espera;
  card.addEventListener('input', function (ev) {
    var t = ev.target;
    if (t.id === 'reMonto') { var m = leerMonto(t.value); $id('reLetras').textContent = m ? enLetras(m) : t.value.trim() ? 'No entiendo ese monto. Escribilo como 15500 o 15.500,50' : ''; }
    else if (t.id === 'reDe') $id('reDniCaja').classList.toggle('oculto', !!nroElegido());
    else if (t.id === 'reBuscar') { clearTimeout(espera); espera = setTimeout(function () { cargarLista().catch(function (x) { toast(msg(x)); }); }, 450); }
  });
  card.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var err = $id('reErr'), btn = $id('reEmitir'), monto = leerMonto($id('reMonto').value), nro = nroElegido(); err.textContent = '';
    if (btn.disabled) return;
    if (!$id('reDe').value.trim()) { err.textContent = 'Poné de quién recibís la plata.'; return; }
    if (!monto) { err.textContent = 'Revisá el monto.'; return; }
    if (!$id('reDet').value.trim()) { err.textContent = 'Poné el detalle: en concepto de qué es el recibo.'; return; }
    ocupado(btn, true, 'Guardando…');
    api('adminReciboEmitir', token, { id: idActual, nro: nro, de: $id('reDe').value, dni: nro ? '' : $id('reDni').value, monto: monto, fecha: $id('reFecha').value, detalle: $id('reDet').value,
      medio: $id('reMedio').value, obs: $id('reObs').value, caja: $id('reCaja').checked }).then(function (r) {
      ocupado(btn, false); idActual = nuevoId();
      $id('reForm').reset(); $id('reFecha').value = hoyIso(); $id('reLetras').textContent = ''; $id('reDniCaja').classList.remove('oculto'); $id('reBuscar').value = '';
      cargarLista().catch(function () {});
      modal('<h3 style="margin-top:0">Recibo ' + e(r.recibo.numero) + (r.repetido ? ' ya estaba guardado' : ' guardado') + '</h3><p>' + e(r.recibo.de) + ' · <b>' + e(r.recibo.montoTxt) + '</b><br>' + e(r.recibo.detalle) + '</p>' + (r.aviso ? '<p class="error">' + e(r.aviso) + '</p>' : ''),
        [{ txt: 'Cerrar', clase: 'sec' }, { txt: 'Ver e imprimir', clase: 'verde', fn: function () { abrirRecibo(r.recibo, r.club); } }]);
    }).catch(function (x) { err.textContent = msg(x); ocupado(btn, false); });
  });
  card.addEventListener('click', function (ev) {
    var t = ev.target; if (!t.dataset) return;
    if (t.id === 'reElegir') { E = {}; t.classList.add('oculto'); pintarLista(); barraRec(); return; }
    var fila = t.closest('[data-remarca]');
    if (fila && E) { var x = R.lista[Number(fila.dataset.remarca)]; if (E[x.id]) delete E[x.id]; else E[x.id] = x; pintarLista(); barraRec(); return; }
    if (t.dataset.rever) abrirRecibo(R.lista[Number(t.dataset.rever)], R.club);
    else if (t.dataset.reanular) {
      var r = R.lista[Number(t.dataset.reanular)];
      modal('<h3 style="margin-top:0">Anular el recibo ' + e(r.numero) + '</h3><p>' + e(r.de) + ' · ' + e(r.montoTxt) + '</p><div class="muted">Queda en la lista como anulado y su número no se vuelve a usar.' + (r.enCaja ? ' También se saca de la caja.' : '') + '</div>' +
        '<label>¿Por qué lo anulás?</label><input id="reMot" maxlength="200">',
        [{ txt: 'Cancelar', clase: 'sec' }, { txt: 'Anular', clase: 'peligro', fn: function () {
          api('adminReciboAnular', token, r.id, $id('reMot').value).then(function (x) { toast(x.aviso || 'Recibo anulado'); return cargarLista(); }).catch(function (x) { toast(msg(x)); });
        } }]);
    }
  });
  window._recibos = { leerMonto: leerMonto, enLetras: enLetras };
})();

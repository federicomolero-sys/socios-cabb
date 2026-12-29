/* Comisión CABB — la cuenta del socio en su ficha: todo lo que debe junto, un solo cobro con el detalle,
 * meses por adelantado, planes, anotarlo a eventos y clases, carnet impreso, y la lista de quienes no usan la app ni el mail.
 */
(function () {
  function $id(i) { return document.getElementById(i); }
  function e(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML.replace(/"/g, '&quot;'); }
  function cant(n, a, b) { return n + ' ' + (n === 1 ? a : b); }
  function ver(p) { return !window.tiene || window.tiene(p); }
  function idNuevo() { return 'CB' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  var ESC = ''; fetch('escudo.svg').then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { ESC = t.replace(/<\?xml[^>]*>/, ''); }).catch(function () {});
  var css = document.createElement('style');
  css.textContent = '.cu-g{font-size:12px;font-weight:700;color:var(--gris);text-transform:uppercase;letter-spacing:.04em;margin:14px 0 2px}.cu-r{display:flex;align-items:center;gap:12px;padding:10px 0;margin:0;border-top:1px solid var(--linea);color:var(--tinta);font-size:15px;cursor:pointer;min-height:44px}.cu-g+.cu-r{border-top:0}' +
    '.cu-r input{width:22px;height:22px;flex:none;margin:0;accent-color:var(--ok)}.cu-r .cx{flex:1;min-width:0}.cu-r .cx small{display:block;color:var(--gris);font-size:12.5px}.cu-r .cx small.v{color:var(--mal)}.cu-r b{white-space:nowrap}.cu-r.off{opacity:.5}.cu-r.off b{font-weight:400}.cu-av{display:inline-block;background:#fff1d6;color:var(--aviso);font-size:11.5px;font-weight:700;border-radius:999px;padding:1px 8px;margin-left:6px}' +
    '.cu-top{display:flex;justify-content:space-between;align-items:baseline;gap:10px}.cu-top h3{margin:0;font-size:17px}.cu-top b{font-size:22px}.cu-top b.mal{color:var(--mal)}.cu-top b.ok{color:var(--ok);font-size:17px}' +
    '.cu-ad{display:flex;align-items:center;gap:10px;background:var(--crema);border-radius:12px;padding:10px 12px;margin-top:14px}.cu-ad .cx{flex:1;font-size:14.5px;font-weight:600}.cu-ad .cx small{display:block;font-weight:400;color:var(--gris);font-size:12.5px}.cu-ad button{width:44px;height:44px;border-radius:50%;border:1px solid var(--azul);background:#fff;color:var(--azul);font-size:22px;line-height:1;flex:none}.cu-ad button:disabled{opacity:.3}.cu-ad output{min-width:20px;text-align:center;font-weight:700;font-size:18px}' +
    '.cu-adj{display:flex;align-items:center;justify-content:center;gap:8px;border:1px dashed var(--azul2);border-radius:10px;padding:12px;margin-top:12px;color:var(--azul);font-size:14.5px;font-weight:600;cursor:pointer;overflow-wrap:anywhere;text-align:center}.cu-adj input{position:absolute;opacity:0;width:1px;height:1px}.cu-adj:focus-within{outline:2px solid var(--azul2)}.cu-adj.on{border-style:solid;background:#eef6f0;border-color:var(--ok);color:var(--ok)}' +
    '.cu-tot{display:flex;justify-content:space-between;align-items:baseline;border-top:2px solid var(--tinta);margin-top:14px;padding-top:10px;font-size:15px}.cu-tot b{font-size:21px}.cu-det{width:100%;font-size:14.5px;border-collapse:collapse;margin:8px 0}.cu-det td{padding:7px 0;border-top:1px solid var(--linea);vertical-align:top}.cu-det td:last-child{text-align:right;white-space:nowrap;font-weight:600;padding-left:10px}.cu-det small{color:var(--gris);display:block}' +
    '.cu-ac{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px}.cu-ac:empty{display:none}.cu-ac button{border:1px solid var(--linea);background:#fff;border-radius:12px;padding:12px 6px;font-size:13px;font-weight:600;color:var(--azul)}.cu-ac i{display:block;font-style:normal;font-size:21px;margin-bottom:3px}.cu-est{font-size:13.5px;color:var(--gris);margin-top:10px}' +
    '.sa-i{display:flex;align-items:center;gap:10px;padding:11px 0;border-top:1px solid var(--linea)}.sa-i .cx{flex:1;min-width:0;font-size:15px;font-weight:600}.sa-i .cx small{display:block;font-weight:400;color:var(--gris);font-size:12.5px}.sa-i a,.sa-i .no{flex:none;font-size:13.5px;font-weight:600;border-radius:9px;padding:11px 12px;text-decoration:none}.sa-i a{background:#25803f;color:#fff}.sa-i a.ya{background:#e6efe8;color:var(--ok)}.sa-i .no{color:var(--gris);background:var(--crema);font-weight:400}';
  document.head.appendChild(css);

  // Fotos: se achican a 1600 px (JPEG) para que suban rápido. PDF: tal cual (máx. 6 MB).
  window.leerComprobante = function (input) {
    var f = input && input.files && input.files[0];
    if (!f) return Promise.resolve(null);
    if (f.type === 'application/pdf') {
      if (f.size > 6 * 1024 * 1024) return Promise.reject(new Error('El PDF es muy grande (máximo 6 MB).'));
      return leerB64(f).then(function (d) { return { nombre: f.name, tipo: f.type, datos: d }; });
    }
    if (!/^image\//.test(f.type)) return Promise.reject(new Error('Adjuntá una foto o un PDF.'));
    return new Promise(function (ok, mal) {
      var img = new Image(), url = URL.createObjectURL(f);
      img.onload = function () {
        var max = 1600, w = img.width, h = img.height, k = Math.min(1, max / Math.max(w, h));
        var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        ok({ nombre: f.name.replace(/\.\w+$/, '') + '.jpg', tipo: 'image/jpeg', datos: c.toDataURL('image/jpeg', 0.82).split(',')[1] });
      };
      img.onerror = function () { URL.revokeObjectURL(url); mal(new Error('No se pudo leer la imagen.')); };
      img.src = url;
    });
  };
  function leerB64(f) {
    return new Promise(function (ok, mal) {
      var r = new FileReader();
      r.onload = function () { ok(String(r.result).split(',')[1]); };
      r.onerror = function () { mal(new Error('No se pudo leer el archivo.')); };
      r.readAsDataURL(f);
    });
  }

  /* ================= Ficha: la cuenta ================= */
  var vieja = $id('bPagar').closest('.card'), card = document.createElement('div'), acc = document.createElement('div'), D = null, M = 0, P = '', ID = '', pedido = 0;
  vieja.style.display = 'none'; card.className = 'card'; card.id = 'cuCard2'; acc.className = 'cu-ac';
  var ancla = $id('fAvisos'); ancla.parentNode.insertBefore(card, ancla.nextSibling); card.parentNode.insertBefore(acc, card.nextSibling);
  var prev = window.pintarFicha;
  window.pintarFicha = function (f) {
    var r = prev.apply(this, arguments); $id('fAvisos').innerHTML = $id('fAvisos').innerHTML.replace(/marcá la cuota abajo y registrá el pago/g, 'registrá el pago acá abajo');
    if (!D || D.nro !== String(f.nro)) { D = null; card.innerHTML = '<div class="cargando">Sumando lo que debe…</div>'; acc.innerHTML = ''; }
    if (hecha !== String(f.nro)) { hecha = String(f.nro); traer(f.nro); } return r; // la ficha se dibuja dos veces (lo guardado y lo nuevo): la cuenta se pide una sola
  };
  var hecha = '', abrirPrev = window.abrirFicha; window.abrirFicha = abrirFicha = function (nro) { hecha = ''; pedido++; if (!D || D.nro !== String(nro)) { D = null; card.innerHTML = '<div class="cargando">Sumando lo que debe…</div>'; acc.innerHTML = ''; } /* nunca queda a la vista la cuenta de otro */ return abrirPrev.apply(this, arguments); };
  function traer(nro) {
    var n = ++pedido; return api('adminCuenta', token, nro).then(function (d) { if (n !== pedido || !ficha || String(ficha.nro) !== d.nro) return; D = d; M = 0; P = ''; ID = idNuevo(); pintar(); })
      .catch(function (x) { if (n === pedido) card.innerHTML = '<div class="error">' + e(msg(x)) + '</div><button type="button" class="btn sec" data-c="re">Probar de nuevo</button>'; });
  }
  function plan() { return D.planes.filter(function (p) { return p.id === P; })[0]; }
  function enPlan(x) { var p = plan(); return !!p && x.p && p.meses.indexOf(x.p) >= 0; }
  function renglon(x, i, cobra) {
    var soc = x.k === 'cuota' && x.p, sub = [soc ? '' : x.d, x.v].filter(Boolean).join(' · '), t = '<span class="cx">' + e(soc ? x.d : x.t.replace(/^Clases: /, '')) + (x.av ? '<span class="cu-av">avisó que pagó</span>' : '') + '<small' + (x.mal ? ' class="v"' : '') + '>' + e(sub) + '</small></span><b>' + plata(x.m) + '</b>';
    return cobra ? '<label class="cu-r" data-r="' + i + '"><input type="checkbox" data-i="' + i + '" checked>' + t + '</label>' : '<div class="cu-r" style="cursor:default">' + t + '</div>';
  }
  function pintar() {
    var cobra = ver('cobros'), debe = D.debe.reduce(function (t, x) { return t + x.m; }, 0), h = '<div class="cu-top"><h3>' + (debe ? 'Debe en total' : 'Su cuenta') + '</h3><b class="' + (debe ? 'mal' : 'ok') + '">' + (debe ? plata(debe) : 'No debe nada 👌') + '</b></div>', ult = '';
    D.debe.forEach(function (x, i) { var g = { cuota: x.p ? 'Cuota social' : 'Multas y otros', clase: 'Clases', evento: 'Eventos' }[x.k]; if (g !== ult) { h += '<div class="cu-g">' + g + '</div>'; ult = g; } h += renglon(x, i, cobra); });
    if (cobra) {
      if (D.aviso) h += '<div class="aviso" style="margin-top:12px">📩 Avisó que pagó ' + e(D.aviso) + '. <button type="button" class="link" data-c="avisos">Verlo en Avisos</button></div>';
      else {
        if (D.meses.length) h += '<div class="cu-ad"><span class="cx">Meses por adelantado<small id="cuMt"></small></span><button type="button" data-c="menos" aria-label="Un mes menos">−</button><output id="cuMn">0</output><button type="button" data-c="mas" aria-label="Un mes más">＋</button></div>';
        if (D.planes.length) h += '<div class="cu-g">Planes con descuento</div>' + D.planes.map(function (p) { return '<label class="cu-r"><input type="checkbox" data-p="' + e(p.id) + '"><span class="cx">' + e(p.nombre) + '<small>' + cant(p.meses.length, 'mes', 'meses') + ', ' + e(p.de) + ' a ' + e(p.a) + (p.ahorro > 0 ? ' · ahorra ' + plata(p.ahorro) : '') + '</small></span><b>' + plata(p.m) + '</b></label>'; }).join('');
      }
      if (D.debe.length || D.meses.length || D.planes.length) h += '<div id="cuPago"><div class="fila2"><div><label for="cuMed">¿Cómo pagó?</label><select id="cuMed"><option>Efectivo</option><option>Transferencia</option><option>Mercado Pago</option></select></div><div><label for="cuFe">Fecha del pago</label><input type="date" id="cuFe" value="' + e(D.hoy) + '" max="' + e(D.hoy) + '"></div></div>' + (ficha.recargosActivos ? '<div class="muted" id="cuRec" style="margin-top:4px"></div>' : '') +
        '<label class="cu-adj" id="cuAdL"><input type="file" id="cuAd" accept="image/*,application/pdf"><span>📎 Adjuntar comprobante (opcional)</span></label><label for="cuOb">Nota (opcional)</label><input id="cuOb" maxlength="200" placeholder="Nº de operación, quién lo trajo…">' +
        '<div class="cu-tot"><span id="cuCu"></span><b id="cuTo"></b></div><button type="button" class="btn verde" data-c="cobrar" id="cuBo">Cobrar</button></div><div class="error" id="cuEr" role="alert"></div>';
    }
    var est = []; if (D.clases.length) est.push('♟️ Toma: ' + D.clases.map(e).join(', ')); if (D.eventos.length) est.push('🏆 Anotado en: ' + D.eventos.map(e).join(', ')); if (est.length) h += '<div class="cu-est">' + est.join('<br>') + '</div>';
    if (D.cobros.length) h += '<details style="margin-top:12px"><summary style="font-weight:600;cursor:pointer;padding:6px 0">Cobros anteriores</summary>' + D.cobros.map(function (c) { return '<div class="cu-r" style="cursor:default"><span class="cx">' + e(c.f) + ' · ' + e(c.medio) + '<small>' + e(c.que) + '</small><button type="button" class="link" data-ver="' + e(c.id) + '" style="font-size:13px">Ver detalle</button>' + (c.comp ? ' · <button type="button" class="link" data-comp="' + e(c.comp) + '" style="font-size:13px">📎 Comprobante</button>' : '') + '</span><b>' + plata(c.m) + '</b></div>'; }).join('') + '</details>';
    card.innerHTML = h; var a = '', act = ficha.estado === 'Activo';
    if (act && ver('eventos')) a += '<button type="button" data-a="ev"><i>🏆</i>Anotar a un evento</button>'; if (act && ver('clases')) a += '<button type="button" data-a="cl"><i>♟️</i>Anotar a clases</button>'; if (ficha.estado !== 'Baja') a += '<button type="button" data-a="ca"><i>🪪</i>Imprimir carnet</button>';
    acc.innerHTML = a; sumar(); var es = $id('fEstado'); if (act && debe) { es.className = 'estado ' + (ficha.alDia ? 'pend' : 'mal'); es.textContent = 'Debe ' + plata(debe) + (ficha.vencidas ? ' (' + cant(ficha.vencidas, 'cuota vencida', 'cuotas vencidas') + ')' : ''); }
  }
  function elegido() {
    var l = []; card.querySelectorAll('[data-i]').forEach(function (c) { var x = D.debe[Number(c.dataset.i)], inc = enPlan(x); c.disabled = inc; c.closest('.cu-r').classList.toggle('off', !c.checked || inc); if (c.checked && !inc) l.push(x); });
    var p = plan(); if (p) l.push({ k: 'plan', t: p.nombre, d: cant(p.meses.length, 'mes', 'meses') + ', ' + p.de + ' a ' + p.a, m: p.m });
    D.meses.slice(0, M).forEach(function (m) { l.push({ k: 'mes', t: 'Cuota social', d: m.l + ' (por adelantado)', m: m.m }); }); return l;
  }
  function sumar() {
    var l = elegido(), t = l.reduce(function (a, x) { return a + x.m; }, 0), q = $id('cuMt'); if (!$id('cuBo')) return;
    if (q) { $id('cuMn').textContent = M; q.textContent = M ? (M === 1 ? D.meses[0].l : D.meses[0].l + ' a ' + D.meses[M - 1].l) + ' · ' + plata(D.meses.slice(0, M).reduce(function (a, x) { return a + x.m; }, 0)) : P ? 'El plan ya cubre los próximos meses' : 'Ninguno. Tocá ＋ para sumar'; card.querySelector('[data-c=menos]').disabled = !M; card.querySelector('[data-c=mas]').disabled = !!P || M >= D.meses.length; }
    $id('cuCu').textContent = l.length ? cant(l.length, 'cosa elegida', 'cosas elegidas') : 'No elegiste nada'; $id('cuTo').textContent = plata(t); $id('cuBo').disabled = !l.length; $id('cuBo').textContent = l.length ? 'Cobrar ' + plata(t) : 'Cobrar';
    $id('cuPago').classList.toggle('oculto', !l.length && !D.debe.length);
    var r = $id('cuRec'); if (r) r.textContent = $id('cuFe').value < D.hoy ? 'El recargo se ajusta solo a la fecha del pago: el total final puede ser menor.' : 'Si pagó otro día, poné esa fecha: el recargo se calcula con ella.';
  }
  card.addEventListener('change', function (ev) {
    var t = ev.target; if (t.dataset.p !== undefined) { P = t.checked ? t.dataset.p : ''; if (P) M = 0; card.querySelectorAll('[data-p]').forEach(function (c) { c.checked = c.dataset.p === P; }); }
    if (t.id === 'cuAd') { var f = t.files[0]; $id('cuAdL').classList.toggle('on', !!f); $id('cuAdL').querySelector('span').textContent = f ? '✓ ' + f.name : '📎 Adjuntar comprobante (opcional)'; } sumar();
  });
  card.addEventListener('click', function (ev) {
    var t = ev.target.closest('button'); if (!t) return; var c = t.dataset.c;
    if (c === 'mas') { M++; sumar(); } else if (c === 'menos') { M--; sumar(); } else if (c === 'avisos') ir('avisos'); else if (c === 're') traer(ficha.nro); else if (c === 'cobrar') cobrar(t); else if (t.dataset.ver) verCobro(t.dataset.ver); else if (t.dataset.comp) verComprobante(t.dataset.comp, t);
  });
  function tabla(l) { return '<table class="cu-det">' + l.map(function (x) { return '<tr' + (x.x ? ' style="text-decoration:line-through;opacity:.5"' : '') + '><td>' + e(x.t) + '<small>' + e(x.d) + '</small></td><td>' + (typeof x.m === 'number' ? plata(x.m) : e(x.m)) + '</td></tr>'; }).join('') + '</table>'; }
  function cobrar(b) {
    var l = elegido(), tot = l.reduce(function (a, x) { return a + x.m; }, 0), de = function (k) { return l.filter(function (x) { return x.k === k; }).map(function (x) { return x.id; }); }, med = $id('cuMed').value, fe = $id('cuFe').value, nro = D.nro; $id('cuEr').textContent = '';
    if (!fe) { $id('cuEr').textContent = 'Elegí la fecha del pago.'; return; }
    modal('<h3 style="margin-top:0">¿Registrar este pago?</h3><p><b>' + e(ficha.nombre + ' ' + ficha.apellido) + '</b> · ' + e(med) + '</p><div style="max-height:45vh;overflow:auto">' + tabla(l) + '</div><div class="cu-tot" style="margin-top:0"><span>Total</span><b>' + plata(tot) + '</b></div>', [{ txt: 'Volver', clase: 'sec' }, { txt: 'Sí, cobrar', clase: 'verde', fn: function () {
      ocupado(b, true, 'Registrando…');
      leerComprobante($id('cuAd')).then(function (a) { return api('adminCobrarTodo', token, { id: ID, nro: nro, cuotas: de('cuota'), clases: de('clase'), eventos: de('evento'), meses: M, plan: P, medio: med, fecha: fe, obs: $id('cuOb').value, total: tot, archivo: a }); })
        .then(function (r) { window.socios = socios = []; D = null; card.innerHTML = '<div class="cargando">Actualizando la cuenta…</div>'; acc.innerHTML = ''; abrirFicha(nro, vistaAnterior); verCobro(r.id, r); })
        .catch(function (x) { ocupado(b, false); sumar(); $id('cuEr').textContent = msg(x); });
    } }]);
  }

  /* ---------- Detalle de un cobro: ver, imprimir, mandar ---------- */
  function verCobro(id, nuevo) {
    abrirHojaC(nuevo ? '✅ Pago registrado' : 'Detalle del cobro', nuevo ? '<div class="cu-tot" style="margin-top:0;border:0"><span>Total</span><b>' + e(nuevo.totalTxt) + '</b></div><div class="muted">Preparando el detalle…</div>' : '<div class="cargando">Cargando…</div>');
    api('adminCobro', token, id).then(function (c) {
      var wa = telWhatsApp(c.telefono), tx = 'Hola ' + c.nombre + '! Registramos tu pago del ' + c.fecha + ' (' + c.medio + '):\n' + c.items.filter(function (i) { return !i.x; }).map(function (i) { return '• ' + i.t + ', ' + i.d + ': ' + i.m; }).join('\n') + '\n*Total: ' + c.totalTxt + '*\n¡Gracias! ' + c.club;
      abrirHojaC(nuevo ? '✅ Pago registrado' : 'Detalle del cobro', '<div class="muted">' + e(c.socio) + ' · ' + e(c.fecha) + ' · ' + e(c.medio) + ' · Pago Nº ' + c.n + '</div>' + tabla(c.items) + '<div class="cu-tot" style="margin-top:0"><span>Total</span><b>' + e(c.totalTxt) + '</b></div>' + (c.obs ? '<p class="muted">Nota: ' + e(c.obs) + '</p>' : '') + (c.items.some(function (i) { return i.x; }) ? '<p class="muted">Lo tachado se deshizo después.</p>' : '') +
        (nuevo && (nuevo.mail || nuevo.push) ? '<p class="muted">Ya le avisamos' + (nuevo.mail ? ' por mail' : '') + (nuevo.push ? (nuevo.mail ? ' y' : '') + ' en la app' : '') + '.</p>' : '') +
        '<button type="button" class="btn" data-q="im">🖨️ Imprimir</button>' + (wa ? '<a class="btn verde" target="_blank" rel="noopener" href="https://wa.me/' + wa + '?text=' + encodeURIComponent(tx) + '">Mandar por WhatsApp</a>' : '') + '<button type="button" class="btn sec" data-hc="cerrar">Listo</button>', function (ev) { if (ev.target.dataset.q === 'im') imprimir(c); });
    }).catch(function (x) { abrirHojaC(nuevo ? '✅ Pago registrado' : 'Detalle del cobro', (nuevo ? '<p>El pago quedó guardado. No pudimos traer el detalle: lo encontrás en Cobros anteriores.</p>' : '') + '<div class="error">' + e(msg(x)) + '</div>'); });
  }
  function ventana(html) { var w = window.open('', '_blank'); if (!w) { toast('El navegador bloqueó la ventana: permití las ventanas emergentes para este sitio.'); return; } w.document.open(); w.document.write(html); w.document.close(); }
  var BASE = '*{box-sizing:border-box}body{margin:0;background:#ece9e1;color:#1d1d1b;font:15px/1.45 Georgia,"Times New Roman",serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}.barra{position:sticky;top:0;z-index:5;background:#fff;border-bottom:1px solid #ddd;padding:10px;text-align:center;font:14px Arial,sans-serif}.barra button{background:#1f3d2b;color:#fff;border:0;border-radius:8px;padding:12px 18px;font-size:15px}@media print{body{background:#fff}.barra{display:none}}';
  function imprimir(c) {
    var una = function (t) { return '<section><header><div class="es">' + ESC + '</div><div class="cl"><b>' + e(c.club) + '</b><span>Detalle de pago</span></div><div class="nu"><b>Pago Nº ' + c.n + '</b>' + e(c.fecha) + '<i>' + t + '</i></div></header><p>Recibimos de <b>' + e(c.socio) + '</b> · socio Nº ' + e(c.nro) + (c.dni ? ' · DNI ' + e(c.dni) : '') + '</p><table>' + c.items.map(function (i) { return '<tr' + (i.x ? ' class="x"' : '') + '><td>' + e(i.t) + '</td><td>' + e(i.d) + '</td><td>' + e(i.m) + '</td></tr>'; }).join('') + '<tr class="t"><td colspan="2">Total · ' + e(c.medio) + '</td><td>' + e(c.totalTxt) + '</td></tr></table>' + (c.obs ? '<p class="o">Nota: ' + e(c.obs) + '</p>' : '') + (c.recibo ? '<p class="o">Incluye las cuotas del comprobante Nº ' + e(c.recibo) + '.</p>' : '') + '<footer><div></div>Firma<small>Registrado por ' + e(c.usuario) + '</small></footer></section>'; };
    ventana('<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pago ' + c.n + ' - ' + e(c.socio) + '</title><style>@page{size:A4 portrait;margin:12mm}' + BASE + 'main{max-width:186mm;margin:16px auto;padding:0 10px}section{background:#fff;border:1.5px solid #1f3d2b;border-radius:6px;padding:12px 20px;margin-bottom:7mm;break-inside:avoid}header{display:flex;align-items:center;gap:14px;border-bottom:2px solid #1f3d2b;padding-bottom:10px}.es svg{height:60px;width:auto;display:block}.cl{flex:1}.cl b{display:block;font-size:18px;color:#1f3d2b;line-height:1.2}.nu{text-align:right}.nu b{display:block;font-size:17px;color:#1f3d2b}.nu i{display:block;font-size:12.5px;color:#666}table{width:100%;border-collapse:collapse}td{padding:4px 0;border-bottom:1px dotted #aaa;vertical-align:top}td+td{padding-left:12px}td:last-child{text-align:right;white-space:nowrap}.t td{border:0;border-top:2px solid #1f3d2b;font-weight:bold;font-size:18px;padding-top:8px}.x td{text-decoration:line-through;color:#999}.o{font-size:13px;color:#555;margin:8px 0 0}footer{margin:10px 0 0 auto;width:45%;text-align:center;font-size:13px;color:#555}footer div{height:30px;border-bottom:1px solid #333}footer small{display:block}@media(max-width:520px){header{flex-wrap:wrap}.nu{width:100%;text-align:left}}@media print{main{margin:0;padding:0;max-width:none}}</style></head><body><div class="barra"><button onclick="window.print()">Imprimir o guardar en PDF</button></div><main>' + una('Original') + una('Duplicado') + '</main></body></html>');
  }

  /* ================= Anotarlo a un evento o a clases ================= */
  acc.addEventListener('click', function (ev) { var b = ev.target.closest('button'), a = b && b.dataset.a; if (a === 'ca') carnets([D.nro]); else if (a === 'ev') aEvento(); else if (a === 'cl') aClases(); });
  function hecho(t) { cerrarHojaC(); toast(t); traer(D.nro); }
  function aEvento() {
    var quien = ficha.nombre;
    abrirHojaC('Anotar a ' + e(quien), D.proximos.length ? '<p class="muted" style="margin-top:0">Tocá el evento. Queda confirmado, y si se paga aparece en su cuenta.</p>' + D.proximos.map(function (x) { return '<button type="button" class="cj-mov" data-e="' + e(x.id) + '"' + (x.lleno ? ' disabled style="opacity:.5"' : '') + '><span class="mg-ic">🏆</span><span class="i"><b>' + e(x.t) + '</b><span>' + e(x.d) + (x.lleno ? ' · sin lugares' : '') + '</span></span><span class="m">' + (x.m ? plata(x.m) : 'Gratis') + '</span></button>'; }).join('') : '<div class="cj-vac">' + (D.eventos.length ? 'Ya está anotado en todo lo que viene.' : 'No hay eventos próximos.') + '</div>', function (ev) {
      var b = ev.target.closest('[data-e]'), x = b && D.proximos.filter(function (y) { return y.id === b.dataset.e; })[0]; if (!x) return;
      preguntar({ txt: 'Vas a anotar a <b>' + e(quien) + '</b> en <b>' + e(x.t) + '</b>' + (x.m ? ' (' + plata(x.m) + ')' : '') + '.', si: 'Sí, anotar' }).then(function () { b.disabled = true; return api('adminInscribir', token, x.id, { nro: D.nro }); }).then(function () { hecho('Anotado en ' + x.t); }).catch(function (y) { b.disabled = false; toast(msg(y)); });
    });
  }
  function aClases() {
    if (!D.cursos.length) { abrirHojaC('Anotar a clases', '<div class="cj-vac">No hay otros cursos activos.</div>'); return; }
    abrirHojaC('Anotar a ' + e(ficha.nombre), '<label for="cuCur" style="margin-top:0">Curso</label><select id="cuCur">' + D.cursos.map(function (c) { return '<option value="' + e(c.id) + '">' + e(c.t + ' · ' + c.d) + '</option>'; }).join('') + '</select><div class="cj-tabs" style="margin-top:12px"><button type="button" class="on" data-m="i">Se inscribe</button><button type="button" data-m="p">Clase de prueba</button></div>' +
      '<div id="cuIn"><p style="margin:10px 0">Paga <b id="cuPr"></b> por mes.</p><label class="cu-r"><input type="checkbox" id="cuEs" checked><span class="cx">Sumarle la cuota de este mes<small>Aparece en su cuenta para cobrarla</small></span></label></div><div id="cuPb" class="oculto"><label for="cuFp">¿Qué día viene?</label><input type="date" id="cuFp"></div><button type="button" class="btn verde" data-m="ok">Anotar</button><div class="error" id="cuCe"></div>', function (ev) {
      var m = ev.target.dataset.m; if (!m) return; if (m !== 'ok') { modo = m; ev.target.parentNode.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b === ev.target); }); $id('cuIn').classList.toggle('oculto', m === 'p'); $id('cuPb').classList.toggle('oculto', m !== 'p'); return; }
      ocupado(ev.target, true, 'Anotando…'); api('adminAltaAlumno', token, $id('cuCur').value, modo === 'p' ? { nro: D.nro, prueba: true, fechaPrueba: $id('cuFp').value } : { nro: D.nro }, $id('cuEs').checked).then(function (r) { hecho(r.prueba ? 'Clase de prueba agendada' : 'Anotado en clases'); }).catch(function (x) { ocupado(ev.target, false); $id('cuCe').textContent = msg(x); });
    });
    var modo = 'i', pone = function () { var c = D.cursos.filter(function (x) { return x.id === $id('cuCur').value; })[0]; $id('cuPr').textContent = plata(c.m); $id('cuFp').value = c.prox; }; pone(); $id('cuCur').addEventListener('change', pone);
  }

  /* ================= Carnet impreso ================= */
  function qrDe(t) { var d = document.createElement('div'); new QRCode(d, { text: t, width: 300, height: 300, colorDark: '#0b1610', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M }); var c = d.querySelector('canvas'); return c ? c.toDataURL('image/png') : ''; }
  window.imprimirCarnets = carnets;
  function carnets(nros) {
    if (!window.QRCode) { toast('Todavía se está cargando. Probá de nuevo en un momento.'); return; }
    var w = window.open('', '_blank'); if (!w) { toast('El navegador bloqueó la ventana: permití las ventanas emergentes para este sitio.'); return; } w.document.write('<p style="font-family:sans-serif;padding:20px">Preparando…</p>');
    api('adminCarnets', token, nros).then(function (r) {
      if (!r.lista.length) throw new Error('No hay carnets para imprimir.');
      var h = r.lista.map(function (s) { var n = s.nombre + ' ' + s.apellido; return '<div class="c"><div class="es">' + ESC + '</div><div class="d"><div class="cl">' + e(r.club) + '</div><div class="n"' + (n.length > 22 ? ' style="font-size:11.5pt"' : '') + '>' + e(n) + '</div><div class="l"></div><div class="t">Socio Nº <b>' + e(s.nro) + '</b><br>DNI ' + e(s.dni) + (s.categoria ? '<br>' + e(s.categoria) : '') + (s.desde ? ' · desde ' + e(s.desde) : '') + '</div></div><img src="' + qrDe(s.qr) + '" alt="Código QR"></div>'; }).join('');
      w.document.open(); w.document.write('<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + (r.lista.length > 1 ? 'Carnets' : 'Carnet de ' + e(r.lista[0].nombre + ' ' + r.lista[0].apellido)) + '</title><style>@page{size:A4 portrait;margin:11mm 14mm}' + BASE +
        'main{width:182mm;margin:16px auto;display:grid;grid-template-columns:86mm 86mm;gap:0 10mm;justify-content:center}.c{position:relative;width:86mm;height:54mm;background:#fff;border:.3mm dashed #999;overflow:hidden;break-inside:avoid;margin-bottom:.4mm;font-family:Arial,sans-serif}.c:before{content:"";position:absolute;left:0;top:0;bottom:0;width:17mm;background:#1f3d2b}.c:after{content:"";position:absolute;left:17mm;top:0;bottom:0;width:.8mm;background:#c9a85a}.es{position:absolute;left:2.5mm;top:9mm;width:12mm;z-index:1;background:#f6efd9;border-radius:1.5mm;padding:1.3mm}.es svg{width:100%;height:auto;display:block}.d{position:absolute;left:20.5mm;top:4.5mm;right:3mm}.cl{font-size:6.6pt;font-weight:bold;letter-spacing:.04em;text-transform:uppercase;color:#1f3d2b}.n{font:14pt/1.12 Georgia,serif;margin-top:2.4mm;height:11mm;overflow:hidden}.l{height:.4mm;width:26mm;background:#c9a85a;margin:1mm 0 2.4mm}.t{font-size:8.4pt;line-height:1.55;width:36mm;color:#333}.c img{position:absolute;right:3mm;bottom:3mm;width:25mm;height:25mm}' +
        '@media screen and (max-width:760px){main{width:auto;grid-template-columns:86mm}}@media print{main{margin:0 auto}}</style></head><body><div class="barra"><button onclick="window.print()">Imprimir o guardar en PDF</button><div style="margin-top:6px">' + cant(r.lista.length, 'carnet', 'carnets') + ', tamaño tarjeta: entran 10 por hoja. Imprimilos en cartulina, al 100%, y cortá por la línea.</div></div><main>' + h + '</main></body></html>'); w.document.close();
    }).catch(function (x) { w.close(); toast(msg(x)); });
  }

  /* ================= Más: socios que no usan la app ni el mail ================= */
  var mas = $id('vMas'), cSA = document.createElement('div'); cSA.className = 'card'; cSA.id = 'saCard'; cSA.innerHTML = '<details><summary style="font-weight:600;cursor:pointer">📵 Socios sin app ni mail</summary><div id="saC" style="margin-top:10px"><div class="muted">Cargando…</div></div></details>'; mas.appendChild(cSA);
  var SA = null, fil = 'nada', soloD = false, YA = {};
  cSA.querySelector('details').addEventListener('toggle', function () { if (this.open && !SA) api('adminSinApp', token).then(function (r) { SA = r; armarSA(); }).catch(function (x) { $id('saC').innerHTML = '<div class="error">' + e(msg(x)) + '</div>'; }); });
  function saL() { return SA.lista.filter(function (s) { return (fil === 'nada' ? !s.app && !s.mail : fil === 'app' ? !s.app : !s.mail) && (!soloD || s.debe); }); }
  function armarSA() {
    var n = function (f) { return SA.lista.filter(f).length; };
    $id('saC').innerHTML = '<div class="muted">A ellos no les llega nada automático: avisales por WhatsApp desde acá, o imprimí la lista para llamarlos.</div><div class="cj-tabs" style="margin-top:12px">' + [['nada', 'Ni app ni mail', n(function (s) { return !s.app && !s.mail; })], ['app', 'Sin app', n(function (s) { return !s.app; })], ['mail', 'Sin mail', n(function (s) { return !s.mail; })]].map(function (x) { return '<button type="button" data-f="' + x[0] + '"' + (fil === x[0] ? ' class="on"' : '') + '>' + x[1] + ' (' + x[2] + ')</button>'; }).join('') + '</div>' +
      '<label class="cu-r"><input type="checkbox" id="saD"' + (soloD ? ' checked' : '') + '><span class="cx">Solo los que deben algo</span></label><label for="saT">Mensaje</label><select id="saT"><option value="debe">Recordarles lo que deben</option><option value="otro">Escribir otro mensaje</option></select><textarea id="saM" rows="3" maxlength="600" class="oculto" style="margin-top:8px" placeholder="Ej.: este viernes arranca el torneo de verano, ¡te esperamos!"></textarea><div class="muted oculto" id="saN" style="margin-top:4px">Empieza solo con “Hola” y el nombre de cada uno.</div><button type="button" class="btn sec" data-f="imp">🖨️ Imprimir la lista</button><div id="saL" style="margin-top:10px"></div>'; listaSA();
  }
  function textoSA(s) {
    var h = 'Hola ' + s.nombre + ', '; if ($id('saT').value === 'otro') return $id('saM').value.trim() ? h + $id('saM').value.trim() + '\n' + SA.club : '';
    return s.debe ? h + '¿cómo va? Te escribimos del ' + SA.club + '. Tenés pendiente ' + s.debeTxt + ': ' + s.que + '.\nPodés pagar en la sede' + (SA.alias ? ' o por transferencia al alias ' + SA.alias + (SA.titular ? ' (' + SA.titular + ')' : '') : '') + '. Si ya pagaste, avisanos. ¡Gracias!' : '';
  }
  function listaSA() {
    var l = saL(); $id('saL').innerHTML = l.map(function (s) {
      var wa = telWhatsApp(s.telefono), t = textoSA(s); return '<div class="sa-i"><span class="cx">' + e(s.apellido + ', ' + s.nombre) + '<small>' + (s.debe ? 'Debe ' + e(s.debeTxt) : 'No debe nada') + (s.telefono ? ' · ' + e(s.telefono) : '') + '</small></span>' + (!wa ? '<span class="no">Sin teléfono</span>' : t ? '<a target="_blank" rel="noopener" data-n="' + e(s.nro) + '"' + (YA[s.nro] ? ' class="ya"' : '') + ' href="https://wa.me/' + wa + '?text=' + encodeURIComponent(t) + '">' + (YA[s.nro] ? '✓ Abierto' : 'WhatsApp') + '</a>' : '<span class="no">' + ($id('saT').value === 'otro' ? 'Escribí el mensaje' : 'Al día') + '</span>') + '</div>';
    }).join('') || '<div class="cj-vac">No hay nadie en esta lista 👌</div>';
  }
  cSA.addEventListener('input', function (ev) { if (ev.target.id === 'saM') { YA = {}; listaSA(); } });
  cSA.addEventListener('change', function (ev) { var t = ev.target; if (t.id === 'saD') { soloD = t.checked; listaSA(); } else if (t.id === 'saT') { YA = {}; ['saM', 'saN'].forEach(function (i) { $id(i).classList.toggle('oculto', t.value !== 'otro'); }); listaSA(); } });
  cSA.addEventListener('click', function (ev) {
    var t = ev.target, f = t.dataset.f; if (t.dataset.n) { YA[t.dataset.n] = 1; setTimeout(listaSA, 300); return; } if (!f) return;
    if (f !== 'imp') { fil = f; cSA.querySelectorAll('.cj-tabs button').forEach(function (b) { b.classList.toggle('on', b === t); }); listaSA(); return; }
    var l = saL(); if (!l.length) { toast('La lista está vacía'); return; }
    ventana('<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Socios para llamar</title><style>@page{size:A4 portrait;margin:12mm}' + BASE + 'main{max-width:186mm;margin:16px auto;padding:14px;background:#fff;font-family:Arial,sans-serif;font-size:13px}h1{font-size:18px;margin:0}table{width:100%;border-collapse:collapse;margin-top:12px}th,td{border:1px solid #bbb;padding:6px;text-align:left;vertical-align:top}th{background:#f0ede6}tr{break-inside:avoid}.k{width:14mm}@media print{main{margin:0;padding:0;max-width:none}}</style></head><body><div class="barra"><button onclick="window.print()">Imprimir o guardar en PDF</button></div><main><h1>' + e({ nada: 'Socios sin app ni mail', app: 'Socios sin app', mail: 'Socios sin mail' }[fil]) + '</h1><div>' + e(SA.club) + ' · ' + cant(l.length, 'socio', 'socios') + ' · ' + new Date().toLocaleDateString('es-AR') + '</div><table><thead><tr><th>Nº</th><th>Socio</th><th>Teléfono</th><th>Debe</th><th class="k">Avisado</th></tr></thead><tbody>' + l.map(function (s) { return '<tr><td>' + e(s.nro) + '</td><td>' + e(s.apellido + ', ' + s.nombre) + '</td><td>' + e(s.telefono || 'sin teléfono') + '</td><td>' + (s.debe ? '<b>' + e(s.debeTxt) + '</b><br>' + e(s.que) : '') + '</td><td></td></tr>'; }).join('') + '</tbody></table></main></body></html>');
  });
  var salirPrev = window.salir; window.salir = salir = function () { SA = null; D = null; YA = {}; return salirPrev.apply(this, arguments); };
})();

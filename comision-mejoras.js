/* Comisión CABB — buscador único, "Más" según lo que usa cada uno, cambios de datos que piden los socios,
 * problema del día y frases, y cierre de mes paso a paso.
 */
(function () {
  function $id(i) { return document.getElementById(i); }
  function e(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML.replace(/"/g, '&quot;'); }
  function cant(n, u, v) { return n + ' ' + (n === 1 ? u : v); }
  function llano(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function ver(p) { return !window.tiene || window.tiene(p); }
  var css = document.createElement('style');
  css.textContent = '#buB{display:flex;align-items:center;gap:10px;width:100%;background:#fff;border:1px solid var(--linea);border-radius:12px;padding:13px 14px;color:var(--gris);font-size:15px;margin-bottom:12px;text-align:left}#bu{position:fixed;inset:0;background:var(--crema);z-index:55;display:flex;flex-direction:column}#bu.oculto{display:none}.bu-c{display:flex;gap:8px;align-items:center;padding:calc(12px + env(safe-area-inset-top)) 14px 10px;max-width:760px;width:100%;margin:0 auto}.bu-c input{flex:1;margin:0;font-size:17px}.bu-c button{border:0;background:none;color:var(--azul2);font-weight:600;padding:12px 6px}#buR{flex:1;overflow:auto;padding:0 14px 40px;max-width:760px;width:100%;margin:0 auto}' +
    '.bu-t{font-size:12.5px;font-weight:700;color:var(--gris);margin:14px 4px 6px}#vMas details.mg-gr{margin:0 0 10px}#vMas .mg-gr>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;background:#fff;border:1px solid var(--linea);border-radius:14px;padding:13px 14px}#vMas .mg-gr>summary::-webkit-details-marker{display:none}.mg-gr>summary .x1{flex:1;font-size:15.5px;font-weight:700;color:var(--verde,#1f3d2b)}.mg-gr>summary .x1 small{display:block;font-weight:400;font-size:12.5px;color:var(--gris);margin-top:1px}.mg-gr[open]>summary{margin-bottom:8px}.mg-gr>summary .mg-fl{transition:transform .15s}.mg-gr[open]>summary .mg-fl{transform:rotate(90deg)}' +
    '#vMas .mg-gr>.mg-fila{margin:0;border-radius:0;padding:0;border-bottom-width:0}#vMas .mg-gr>.mg-fila.mg-1{border-radius:14px 14px 0 0}#vMas .mg-gr>.mg-fila.mg-u{border-bottom-width:1px;border-bottom-left-radius:14px;border-bottom-right-radius:14px}#vMas .mg-gr>.mg-fila.mg-1.mg-u{border-radius:14px}' +
    '.us{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 0 16px}.us button{background:#fff;border:1px solid var(--linea);border-radius:14px;padding:12px 4px 10px;font-size:12.5px;font-weight:600;color:var(--tinta);min-width:0;overflow-wrap:anywhere}.us i{display:block;font-style:normal;font-size:23px;margin-bottom:3px}' +
    '.cb-l{font-size:14px;margin:6px 0}.cb-l s{color:var(--gris)}.cm-p{display:flex;gap:12px;background:#fff;border:1px solid var(--linea);border-radius:14px;padding:13px 14px;margin-bottom:8px;align-items:flex-start}.cm-p.ok{background:#f1f7f2}.cm-p .t{flex:none;width:32px;height:32px;border-radius:50%;border:2px solid var(--linea);background:#fff;color:#fff;font-weight:700;font-size:16px;padding:0;margin-top:2px}.cm-p.ok .t{background:var(--ok);border-color:var(--ok)}.cm-p .i{flex:1;min-width:0;font-size:14px;color:var(--gris)}.cm-p .i b{display:block;color:var(--tinta);font-size:15.5px}.cm-p .i button{border:0;background:none;color:var(--azul2);font-weight:600;padding:8px 0 2px;font-size:14px}.cm-b{height:8px;border-radius:5px;background:var(--linea);overflow:hidden;margin:4px 0 16px}.cm-b i{display:block;height:100%;background:var(--ok)}.cm-n{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0 10px}.cm-n b{font-size:17px}.cm-n button{border:1px solid var(--linea);background:#fff;border-radius:10px;min-width:44px;min-height:44px;font-size:18px}.cm-n button:disabled{opacity:.35}' +
    '.ax-s{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0;border-top:1px solid var(--linea);font-size:15px;margin:0;cursor:pointer;color:var(--tinta)}.ax-s:first-of-type{border-top:0}.ax-s small{display:block;color:var(--gris);font-size:12.5px}.ax-s input{width:22px;height:22px;margin:0;flex:none}';
  document.head.appendChild(css);
  function pantalla(id, tit, padre) { var s = document.createElement('section'); s.id = id; s.className = 'oculto'; s.style.paddingBottom = '84px'; s.innerHTML = '<button class="volver" data-ir="' + (padre || 'mas') + '" type="button">‹ Volver</button><h2>' + tit + '</h2><div id="' + id + 'C"></div>'; $id('vMas').parentNode.insertBefore(s, $id('vMas').nextSibling); VISTAS.push(id); return $id(id + 'C'); }
  function tarjeta(t, fn) { var c = document.createElement('div'); c.className = 'card'; c.innerHTML = '<h3>' + t + '</h3><button class="btn" type="button">Abrir</button>'; $id('vMas').appendChild(c); c.querySelector('button').addEventListener('click', fn); }
  function falla(c) { return function (x) { c.innerHTML = '<div class="error">' + e(msg(x)) + '</div>'; }; }
  function volverA(id, a) { $id(id).querySelector('.volver').dataset.ir = a; }

  /* ================= Cambios de datos ================= */
  var cC = pantalla('vCambios', 'Cambios de datos'), CD = [], marc = {};
  function abrirCambios(de) { volverA('vCambios', de || 'mas'); mostrar('vCambios'); if (!CD.length) cC.innerHTML = '<div class="cargando">Cargando…</div>'; marc = {}; cargarCambios(); }
  function cargarCambios() { return api('adminCambiosDatos', token).then(function (l) { CD = l; pintarCambios(); }).catch(falla(cC)); }
  function pintarCambios() {
    var n = CD.filter(function (x) { return marc[x.id]; }).length;
    cC.innerHTML = '<p class="muted">Lo que los socios corrigieron desde su app. No cambia nada hasta que lo apruebes.</p>' + (CD.length ? (CD.length > 1 ? '<label class="chk"><input type="checkbox" id="cbT"' + (n === CD.length ? ' checked' : '') + '> <span>Elegir todos</span></label>' : '') + CD.map(function (x) {
      return '<div class="card"><label class="chk" style="margin:0 0 4px"><input type="checkbox" data-cb="' + e(x.id) + '"' + (marc[x.id] ? ' checked' : '') + '> <span><b>' + e(x.nombre) + '</b> · Nº ' + e(x.nro) + ' <span class="muted">· ' + e(x.fecha) + '</span></span></label>' + x.cambios.map(function (c) { return '<div class="cb-l"><b>' + e(c.c) + ':</b> <s>' + e(c.antes || 'vacío') + '</s> → <b>' + e(c.ahora || 'vacío') + '</b></div>'; }).join('') + (n ? '' : '<div class="fila2" style="margin-top:8px"><button type="button" class="btn verde" data-ok="' + e(x.id) + '">Aprobar</button><button type="button" class="btn sec" data-no="' + e(x.id) + '">Rechazar</button></div>') + '</div>';
    }).join('') + (n ? '<div class="fila2"><button type="button" class="btn verde" data-ok="*">Aprobar ' + n + '</button><button type="button" class="btn sec" data-no="*">Rechazar ' + n + '</button></div>' : '') : '<div class="cj-mov"><span class="mg-ic">👌</span><span class="i"><b>No hay cambios por revisar</b><span>Cuando un socio corrija algo, aparece acá y en el Inicio</span></span></div>');
  }
  cC.addEventListener('change', function (ev) { var d = ev.target.dataset; if (ev.target.id === 'cbT') { var si = ev.target.checked; CD.forEach(function (x) { marc[x.id] = si; }); } else if (d.cb) marc[d.cb] = ev.target.checked; pintarCambios(); });
  cC.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-ok],[data-no]'); if (!b) return; var si = !!b.dataset.ok, q = b.dataset.ok || b.dataset.no, ids = q === '*' ? CD.filter(function (x) { return marc[x.id]; }).map(function (x) { return x.id; }) : [q], uno = CD.filter(function (x) { return x.id === ids[0]; })[0];
    preguntar({ txt: (si ? 'Vas a guardar los datos nuevos de ' : 'Vas a rechazar el cambio de ') + (ids.length === 1 ? '<b>' + e(uno.nombre) + '</b>' : '<b>' + ids.length + ' socios</b>') + '.', si: si ? 'Sí, aprobar' : 'Sí, rechazar' }).then(function () { ocupado(b, true, 'Guardando…'); return api('adminCambiosResolver', token, ids, si); }).then(function (n) { marc = {}; toast(si ? cant(n, 'cambio guardado', 'cambios guardados') : cant(n, 'cambio rechazado', 'cambios rechazados')); return cargarCambios(); }).catch(function (x) { ocupado(b, false); if (x) toast(msg(x)); });
  });
  tarjeta('Cambios de datos', function () { abrirCambios(); });
  // Aviso en el Inicio
  var nCam = 0, pTab = window.cargarTablero;
  function avisoInicio() { var p = $id('inPend'), t = p && p.querySelector('.in-t'); if (!t) return; var v = p.querySelector('#inCam'); if (v) v.remove(); if (!nCam) return; var nada = p.querySelector('.cj-mov:not([data-in])'); if (nada && /Todo al día/.test(nada.textContent)) nada.remove(); t.insertAdjacentHTML('afterend', '<div class="cj-mov" id="inCam" style="cursor:pointer"><span class="mg-ic">📇</span><span class="i"><b>' + cant(nCam, 'socio corrigió sus datos', 'socios corrigieron sus datos') + '</b><span>Tocá para revisar y aprobar</span></span><span class="f">›</span></div>'); $id('inCam').onclick = function (ev) { ev.stopPropagation(); abrirCambios('inicio'); }; }
  window.cargarTablero = cargarTablero = function () { var r = pTab.apply(this, arguments); if (ver('socios')) api('adminInicio', token).then(function (x) { nCam = x.cambios || 0; setTimeout(avisoInicio, 0); }).catch(function () {}); return r; };
  new MutationObserver(function () { if (nCam && !$id('inCam')) avisoInicio(); }).observe($id('inPend'), { childList: true });

  /* ================= Problema del día y frases ================= */
  var cX = pantalla('vAjedrez', 'Problema del día y frases'), X = null;
  tarjeta('Problema del día y frases', function () { mostrar('vAjedrez'); if (!X) cX.innerHTML = '<div class="cargando">Cargando…</div>'; cargarX(); });
  function cargarX() { return api('adminAjedrez', token).then(function (r) { X = r; pintarX(); }).catch(falla(cX)); }
  function dma(i) { return i.slice(8) + '/' + i.slice(5, 7); }
  function pintarX() {
    var c = X.cfg, sw = function (k, t, s) { return '<label class="ax-s"><span>' + t + '<small>' + s + '</small></span><input type="checkbox" data-sw="' + k + '"' + (c[k] ? ' checked' : '') + '></label>'; };
    cX.innerHTML = '<div class="card"><h3>Qué ven los socios</h3>' + sw('problema', 'Problema del día', 'Uno por día, de Lichess') + sw('tabla', 'Tabla del mes', 'Con nombre e inicial del apellido') + sw('frases', 'Frase del día', 'En el Inicio, siempre con su fuente') + sw('lichess', 'Desafiarse en Lichess', 'Solo aparecen los que dejan su usuario') + '</div>' +
      '<div class="card"><h3>Elegir el problema de un día</h3><p class="muted">Por ejemplo, el del viernes con el tema de la clase. Si no elegís, sale el del día de Lichess.</p><div class="fila2"><div><label>Día</label><input id="axD" type="date" min="' + X.hoy + '" value="' + X.hoy + '"></div><div><label>Link de Lichess</label><input id="axL" placeholder="lichess.org/training/uy83z"></div></div><label>Mensaje para los socios (opcional)</label><input id="axN" maxlength="160" placeholder="Ej.: relacionado con la clase de hoy"><button type="button" class="btn" data-ax="elegir">Usar este problema</button><div class="error" id="axE"></div>' +
      X.elegidos.map(function (p) { return '<div class="cj-mov"><span class="mg-ic">🧩</span><span class="i"><b>' + dma(p.dia) + ' · dificultad ' + p.rating + '</b><span>' + e(p.nota || 'Sin mensaje') + '</span></span><button type="button" class="mini" data-axq="' + p.dia + '">quitar</button></div>'; }).join('') + '</div>' +
      '<div class="card"><h3>🏅 Tabla del mes</h3>' + (X.tabla.length ? X.tabla.map(function (t) { return '<div class="cb-l">' + t.pos + 'º <b>' + e(t.n) + '</b> · ' + cant(t.pts, 'punto', 'puntos') + ' en ' + cant(t.dias, 'día', 'días') + '</div>'; }).join('') : '<p class="muted">Todavía no jugó nadie este mes.</p>') + '<p class="muted">Hoy ' + (X.hoyJugaron === 1 ? 'lo intentó 1 socio' : 'lo intentaron ' + X.hoyJugaron + ' socios') + '.</p></div>' +
      '<div class="card"><h3>💬 Frases</h3><p class="muted">Van rotando, una por día. Estas ya vienen, con su fuente comprobada:</p>' + X.fijas.map(function (f) { return '<div class="cb-l">“' + e(f.t) + '”<br><span class="muted">' + e(f.a) + ', ' + e(f.f) + '</span></div>'; }).join('') + (c.propias.length ? '<h3 style="margin-top:16px">Las que agregaron ustedes</h3>' + c.propias.map(function (f, i) { return '<div class="cb-l">“' + e(f.t) + '”<br><span class="muted">' + e(f.a) + ', ' + e(f.f) + '</span> · <button type="button" class="mini" data-axf="' + i + '">borrar</button></div>'; }).join('') : '') + '<button type="button" class="btn sec" data-ax="frase">＋ Agregar una frase</button></div>';
  }
  function guardarX(d, ok) { return api('adminAjedrezGuardar', token, d).then(function (c) { X.cfg = c; pintarX(); toast(ok || 'Guardado'); }); }
  cX.addEventListener('change', function (ev) { var k = ev.target.dataset.sw; if (!k) return; var d = {}; d[k] = ev.target.checked; guardarX(d).catch(function (x) { toast(msg(x)); pintarX(); }); });
  cX.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return; var d = b.dataset;
    if (d.ax === 'elegir') { $id('axE').textContent = ''; ocupado(b, true, 'Buscando en Lichess…'); api('adminProblemaElegir', token, $id('axD').value, $id('axL').value, $id('axN').value).then(function (r) { toast('Listo: dificultad ' + r.rating); return cargarX(); }).catch(function (x) { ocupado(b, false); if ($id('axE')) $id('axE').textContent = msg(x); }); }
    else if (d.axq) preguntar({ txt: 'Vas a quitar el problema elegido para el ' + dma(d.axq) + '. Ese día sale el de Lichess.', si: 'Sí, quitar' }).then(function () { return api('adminProblemaQuitar', token, d.axq); }).then(cargarX).catch(function (x) { if (x) toast(msg(x)); });
    else if (d.axf) preguntar({ txt: 'Vas a borrar esa frase.', si: 'Sí, borrar' }).then(function () { return guardarX({ propias: X.cfg.propias.filter(function (f, i) { return i !== +d.axf; }) }, 'Frase borrada'); }).catch(function (x) { if (x) toast(msg(x)); });
    else if (d.ax === 'frase') abrirHojaC('Agregar una frase', '<label>Frase</label><textarea id="afT" rows="3" maxlength="240"></textarea><label>¿De quién es?</label><input id="afA" maxlength="80"><label>¿De dónde sale? (libro, año, página)</label><input id="afF" maxlength="120"><p class="muted">La fuente es obligatoria: circulan muchas frases mal atribuidas.</p><button type="button" class="btn verde" data-af="ok">Guardar</button><div class="error" id="afE"></div>', function (e2) {
      var g = e2.target; if (g.dataset.af !== 'ok') return; ocupado(g, true, 'Guardando…'); guardarX({ propias: X.cfg.propias.concat([{ t: $id('afT').value.trim(), a: $id('afA').value.trim(), f: $id('afF').value.trim() }]).filter(function (f) { return f.t; }) }, 'Frase agregada').then(cerrarHojaC).catch(function (x) { ocupado(g, false); $id('afE').textContent = msg(x); });
    });
  });

  /* ================= Cierre de mes ================= */
  var cM = pantalla('vCierre', 'Cierre de mes'), M = null;
  function abrirCierre(de) { volverA('vCierre', de || 'mas'); mostrar('vCierre'); cM.innerHTML = '<div class="cargando">Cargando…</div>'; cargarM(''); }
  tarjeta('Cierre de mes', function () { abrirCierre(); });
  function cargarM(per) { return api('adminCierre', token, per).then(function (r) { M = r; pintarM(); }).catch(falla(cM)); }
  function pasosM() {
    return [
      { k: 'avisos', t: 'Revisar los avisos de pago', s: M.avisos ? 'Quedan ' + M.avisos + ' sin revisar' : 'No queda ninguno', auto: !M.avisos, b: ['Ir a Avisos', function () { ir('avisos'); }], p: ver('cobros') },
      { k: 'caja', t: 'Cargar los gastos e ingresos que falten', s: 'Alquiler, luz, compras, ventas…', b: ['Ir a la Caja', caja], p: ver('caja') },
      { k: 'saldo', t: 'Contar la plata y compararla con la Caja', s: 'Si no coincide, buscá el movimiento que falta', b: ['Ver el saldo', caja], p: ver('caja') },
      { k: 'deudas', t: 'Avisar a los que deben', s: M.deben ? cant(M.deben, 'socio debe', 'socios deben') + ' ' + M.deuda : 'Nadie debe nada', auto: !M.deben, b: ['Ver quiénes', function () { ir('socios'); if (window.irSocios) irSocios('deuda'); }], p: ver('cobros') },
      { k: 'cuotas', t: 'Tener listas las cuotas de ' + M.sigMes.toLowerCase(), s: M.cuotasSig ? cant(M.cuotasSig, 'cuota generada', 'cuotas generadas') + ' para ' + cant(M.activos, 'socio activo', 'socios activos') : 'Todavía no se generaron', auto: M.cuotasSig > M.activos / 2, b: ['Ir a generar', function () { irFila(/Generar cuotas/); }], p: ver('cobros') },
      { k: 'reporte', t: 'Guardar el reporte del mes', s: 'En Excel o PDF, para la comisión', b: ['Ir a Reportes', function () { irFila(/^Reportes/); }], p: ver('reportes') },
      { k: 'copia', t: 'Hacer una copia de seguridad', s: 'De toda la planilla', b: ['Ir a Copias', function () { irFila(/Copias de seguridad/); }], p: ver('config') }];
  }
  function caja() { var b = document.querySelector('#tsCaja [data-cjabrir]'); if (b) b.click(); else irFila(/^Caja/); }
  function pintarM() {
    var P = pasosM(), h = P.filter(function (x) { return x.auto || M.pasos[x.k]; }).length;
    cM.innerHTML = '<div class="cm-n"><button type="button" data-cm="ant" aria-label="Mes anterior">‹</button><b>' + e(M.mes) + '</b><button type="button" data-cm="sig" aria-label="Mes siguiente"' + (M.hayMas ? '' : ' disabled') + '>›</button></div><div class="muted" style="text-align:center">' + (M.total ? 'Se cobraron ' + M.pagadas + ' de ' + M.total + ' cuotas' : 'Sin cuotas ese mes') + ' · ' + h + ' de ' + P.length + ' pasos listos</div><div class="cm-b"><i style="width:' + h / P.length * 100 + '%"></i></div>' +
      (M.cerrado ? '<div class="cj-mov" style="border-color:var(--ok)"><span class="mg-ic">✅</span><span class="i"><b>Mes cerrado</b><span>Por ' + e(M.cerrado.q) + ', el ' + e(M.cerrado.f) + '</span></span><button type="button" class="mini" data-cm="abrir">reabrir</button></div>' : '') +
      P.map(function (x, i) { var q = M.pasos[x.k], ok = x.auto || q; return '<div class="cm-p' + (ok ? ' ok' : '') + '"><button type="button" class="t" data-pa="' + x.k + '"' + (x.auto || !x.p ? ' disabled' : '') + ' aria-pressed="' + !!ok + '" aria-label="' + (ok ? 'Listo' : 'Marcar como listo') + ': ' + e(x.t) + '">✓</button><div class="i"><b>' + (i + 1) + '. ' + e(x.t) + '</b>' + e(x.s) + (q ? '<br>Lo marcó ' + e(q.q) + ', el ' + e(q.f) : '') + (ok || !x.p ? '' : '<br><button type="button" data-irp="' + i + '">' + x.b[0] + ' ›</button>') + '</div></div>'; }).join('') +
      (M.cerrado ? '' : '<button type="button" class="btn verde" data-cm="cerrar">Cerrar ' + e(M.mes.toLowerCase()) + '</button>') + '<p class="muted">Cerrar deja anotado quién y cuándo lo revisó. No bloquea nada: si hace falta, igual podés corregir ese mes.</p>';
  }
  cM.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return; var d = b.dataset, falta;
    if (d.irp !== undefined) pasosM()[+d.irp].b[1]();
    else if (d.pa) { b.disabled = true; api('adminCierrePaso', token, M.per, d.pa, !M.pasos[d.pa]).then(function () { return cargarM(M.per); }).catch(function (x) { b.disabled = false; toast(msg(x)); }); }
    else if (d.cm === 'ant' || d.cm === 'sig') { b.disabled = true; cargarM(d.cm === 'ant' ? M.ant : M.sig); }
    else if (d.cm === 'cerrar') { falta = pasosM().filter(function (x) { return !x.auto && !M.pasos[x.k]; }).length; preguntar({ txt: 'Vas a cerrar <b>' + e(M.mes.toLowerCase()) + '</b>.' + (falta ? ' Todavía ' + (falta === 1 ? 'falta 1 paso' : 'faltan ' + falta + ' pasos') + '.' : ''), si: 'Sí, cerrar' }).then(function () { return api('adminCierrePaso', token, M.per, 'cerrado', true); }).then(function () { toast('Mes cerrado'); return cargarM(M.per); }).catch(function (x) { if (x) toast(msg(x)); }); }
    else if (d.cm === 'abrir') preguntar({ txt: 'Vas a reabrir ' + e(M.mes.toLowerCase()) + '.', si: 'Sí, reabrir' }).then(function () { return api('adminCierrePaso', token, M.per, 'cerrado', false); }).then(function () { return cargarM(M.per); }).catch(function (x) { if (x) toast(msg(x)); });
  });

  /* ================= "Más": arriba lo que más usás, el resto plegado ================= */
  var mas = $id('vMas'), LSU = 'comision_uso';
  function uso() { try { return JSON.parse(localStorage.getItem(LSU) || '{}'); } catch (x) { return {}; } }
  function nombreF(c) { var t = c.querySelector('.mg-tx'); return t ? t.firstChild.textContent.trim() : ''; }
  function filas() { return [].filter.call(mas.querySelectorAll('.mg-fila'), function (c) { return !c.classList.contains('oculto') && nombreF(c); }); }
  function abrirFila(c) { var d = c.closest('.mg-gr'); if (d) d.open = true; var det = c.querySelector('details'), cab = c.querySelector('.mg-cab'); if (cab.tagName === 'BUTTON') cab.click(); else { ir('mas'); if (d) d.open = true; det.open = true; setTimeout(function () { c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); } }
  function irFila(re) { var c = filas().filter(function (x) { return re.test(nombreF(x)); })[0]; if (c) abrirFila(c); else toast('No tenés permiso para esa parte'); }
  mas.addEventListener('click', function (ev) { var b = ev.target.closest('.mg-cab'), c = b && b.closest('.mg-fila'); if (!c || (b.tagName === 'SUMMARY' && b.parentNode.open)) return; var u = uso(), k = nombreF(c); u[k] = (u[k] || 0) + 1; try { localStorage.setItem(LSU, JSON.stringify(u)); } catch (x) {} }, true);
  function masUsadas() {
    var v = mas.querySelector('.us-w'); if (v) v.remove(); var u = uso(), F = filas(), l = F.filter(function (c) { return u[nombreF(c)] >= 2; }).sort(function (a, b) { return u[nombreF(b)] - u[nombreF(a)]; }).slice(0, 4); if (l.length < 2) return;
    var w = document.createElement('div'); w.className = 'us-w'; w.innerHTML = '<div class="bu-t" style="margin-top:4px">Lo que más usás</div><div class="us">' + l.map(function (c, i) { return '<button type="button" data-u="' + i + '"><i>' + c.querySelector('.mg-ic').textContent + '</i>' + e(nombreF(c)) + '</button>'; }).join('') + '</div>';
    w.onclick = function (ev) { var b = ev.target.closest('[data-u]'); if (b) abrirFila(l[+b.dataset.u]); }; mas.insertBefore(w, mas.querySelector('.mg-gr'));
  }
  function plegar() {
    var ab = {}; mas.querySelectorAll('.mg-gr').forEach(function (d) { ab[d.dataset.t] = d.open; while (d.children[1]) mas.insertBefore(d.children[1], d); d.remove(); });
    ordPrev();
    [].slice.call(mas.querySelectorAll(':scope > .mg-tit')).forEach(function (t) { var d = document.createElement('details'), s = document.createElement('summary'), tt = t.firstChild.textContent, sm = t.querySelector('small'), n = t.nextElementSibling; d.className = 'mg-gr'; d.dataset.t = tt; d.open = !!ab[tt]; s.innerHTML = '<span class="x1">' + e(tt) + (sm ? '<small>' + e(sm.textContent) + '</small>' : '') + '</span><span class="mg-fl">›</span>'; d.appendChild(s); mas.insertBefore(d, t); while (n && n.classList.contains('card')) { var sg = n.nextElementSibling; d.appendChild(n); n = sg; } t.remove(); });
    masUsadas();
  }
  var ordPrev = window.ordenarMas; window.ordenarMas = plegar; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', plegar); else plegar();
  var irP = window.ir; window.ir = ir = function (n) { if (n === 'mas') masUsadas(); return irP.apply(this, arguments); };

  /* ================= Buscador único ================= */
  var bt = document.createElement('button'); bt.type = 'button'; bt.id = 'buB'; bt.innerHTML = '🔎 <span>Buscar un socio, un evento o una función</span>'; $id('vInicio').insertBefore(bt, $id('vInicio').firstChild);
  var bu = document.createElement('div'); bu.id = 'bu'; bu.className = 'oculto'; bu.setAttribute('role', 'dialog'); bu.setAttribute('aria-label', 'Buscador'); bu.innerHTML = '<div class="bu-c"><input id="buI" type="search" autocomplete="off" placeholder="Nombre, DNI, recibo, sanción…" aria-label="Buscar"><button type="button">Cerrar</button></div><div id="buR" aria-live="polite"></div>'; document.body.appendChild(bu);
  var SIN = [['cobrar pago pagar cuota', '💵', 'Cobrar a un socio', 'cobros', function () { ir('socios'); $id('sBuscar').value = ''; $id('sBuscar').focus(); }], ['escanear carnet qr camara', '📷', 'Escanear un carnet', 'ver', function () { ir('escanear'); }], ['nuevo socio alta inscribir agregar', '➕', 'Nuevo socio', 'socios', function () { ir('alta'); }], ['torneo circuito chess results auspiciante sponsor podio tabla', '🏆', 'Circuitos y torneos', 'eventos', function () { ir('eventos'); var b = document.querySelector('#evSolapas [data-s=circ]'); if (b) b.click(); }]];
  var PAL = { Caja: 'gasto ingreso plata saldo movimiento', Recibos: 'comprobante talonario', 'Descuentos y sanciones': 'multa suspension apercibimiento beca plan', 'Usuarios y permisos': 'clave contraseña comision', 'Mandar un aviso': 'mensaje notificacion mail', Morosidad: 'deuda deben atrasados carta', 'Vencimiento y recargos': 'interes fecha', 'Categorías y cuotas': 'precio valor cuota aumento', 'Padrón para votar': 'asamblea eleccion', Reportes: 'excel pdf balance', 'Copias de seguridad': 'backup resguardo', 'Problema del día y frases': 'ajedrez lichess tactica', 'Cambios de datos': 'telefono mail domicilio' };
  var S = [], E = [], R = [];
  function abrirBu() { bu.classList.remove('oculto'); document.body.style.overflow = 'hidden'; $id('buI').value = ''; pintarBu(); $id('buI').focus(); if (ver('ver')) api('adminSocios', token).then(function (l) { S = l; pintarBu(); }).catch(function () {}); if (ver('eventos')) api('adminEventos', token).then(function (l) { E = Array.isArray(l) ? l : []; pintarBu(); }).catch(function () {}); }
  function cerrarBu() { bu.classList.add('oculto'); document.body.style.overflow = ''; }
  function fila(ic, t, s, fn) { R.push(fn); return '<div class="cj-mov" role="button" tabindex="0" data-r="' + (R.length - 1) + '" style="cursor:pointer"><span class="mg-ic">' + ic + '</span><span class="i"><b>' + e(t) + '</b><span>' + e(s) + '</span></span><span class="f">›</span></div>'; }
  function pintarBu() { var h = armarBu(false), pa = false; if (!h && /[a-zñ]{3}/i.test($id('buI').value)) { h = armarBu(true); pa = !!h; } $id('buR').innerHTML = (pa ? '<div class="muted" style="padding:12px 4px 0">No hay nada con “' + e($id('buI').value.trim()) + '”. ¿Buscabas…?</div>' : '') + h || '<div class="muted" style="padding:20px 4px">No encontramos nada con “' + e($id('buI').value) + '”. Probá con otra palabra.</div>'; }
  function armarBu(flojo) {
    var q = llano($id('buI').value.trim()), p = q.split(/\s+/).filter(String), dig = q.replace(/\D/g, ''), h = ''; R = [];
    var exacto = function (t) { t = ' ' + llano(t); return p.every(function (x) { return t.indexOf(' ' + x) >= 0 || (x.length > 3 && t.indexOf(x) >= 0); }); }, casi = function (t) { t = llano(t).split(/[^a-z0-9ñ]+/).filter(String); return p.every(function (x) { return t.some(function (w) { return pareceA(x, w); }); }); }, va = exacto;
    if (flojo) va = casi;
    var func = SIN.filter(function (x) { return ver(x[3]) && (!q || va(x[0] + ' ' + x[2])); }).map(function (x) { return fila(x[1], x[2], 'Ir ahora', x[4]); }), sF = q ? filas().filter(function (c) { return va(c.querySelector('.mg-tx').textContent + ' ' + (PAL[nombreF(c)] || '')); }).map(function (c) { var s = c.querySelector('.mg-tx small'); return fila(c.querySelector('.mg-ic').textContent, nombreF(c), s ? s.textContent : '', function () { abrirFila(c); }); }) : [];
    if (q) {
      var so = S.filter(function (s) { return va([s.nombre, s.apellido, s.socio].filter(Boolean).join(' ')) || (dig.length > 1 && dig === q && (String(s.dni || '').indexOf(dig) >= 0)) || (dig && dig === q && String(s.nro) === dig); }), ev = E.filter(function (x) { return va(x.titulo); });
      if (so.length) h += '<div class="bu-t">Socios</div>' + so.slice(0, 8).map(function (s) { return fila('👤', s.nombre + (s.apellido ? ' ' + s.apellido : ''), 'Nº ' + s.nro + (s.dni ? ' · DNI ' + s.dni : ''), function () { abrirFicha(s.nro, 'inicio'); }); }).join('') + (so.length > 8 ? '<div class="muted" style="padding:4px">Y ' + (so.length - 8) + ' más: escribí algo más para achicar la lista.</div>' : '');
      if (ev.length) h += '<div class="bu-t">Eventos</div>' + ev.slice(0, 5).map(function (x) { return fila('🏆', x.titulo, x.fechaTxt || x.fecha || '', function () { ir('eventos'); abrirEvento(x.id); }); }).join('');
    }
    func = func.concat(sF); if (func.length) h += '<div class="bu-t">' + (q ? 'Funciones' : 'Accesos rápidos') + '</div>' + func.slice(0, 10).join('');
    return h;
  }
  bt.addEventListener('click', abrirBu); $id('buI').addEventListener('input', pintarBu); bu.querySelector('.bu-c button').addEventListener('click', cerrarBu);
  function elegir(ev) { var b = ev.target.closest('[data-r]'); if (!b) return; var f = R[+b.dataset.r]; cerrarBu(); f(); }
  $id('buR').addEventListener('click', elegir);
  bu.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') cerrarBu(); else if (ev.key === 'Enter') { ev.preventDefault(); if (ev.target.dataset.r) elegir(ev); else { var b = $id('buR').querySelector('[data-r]'); if (b) b.click(); } } });
  document.addEventListener('keydown', function (ev) { if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k' && token) { ev.preventDefault(); abrirBu(); } });
  var salP = window.salir; window.salir = salir = function () { S = []; E = []; CD = []; X = M = null; nCam = 0; cerrarBu(); return salP.apply(this, arguments); };
})();

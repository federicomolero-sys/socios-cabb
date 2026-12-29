/* Comisión CABB — Avisos: todo lo que mandaron los socios desde la app (pagos de cuotas, planes, familias,
 * eventos y clases, y pedidos de clases), en una sola lista. Se confirma de a uno o eligiendo varios.
 */
(function () {
  function $id(id) { return document.getElementById(id); }
  function e(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML.replace(/"/g, '&quot;'); }
  function cant(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }
  function hoyIso() { var h = new Date(); return h.getFullYear() + '-' + ('0' + (h.getMonth() + 1)).slice(-2) + '-' + ('0' + h.getDate()).slice(-2); }
  var L = [], PE = [], IN = [], E = null, pedido = 0, lista = $id('aLista'), vista = $id('vAvisos');
  vista.querySelector('h2').textContent = 'Avisos'; vista.querySelector('p').textContent = 'Lo que los socios mandaron desde la app. Fijate que la plata esté y confirmá.';

  function ver(p) { return !window.tiene || window.tiene(p); }
  function traer(accion, si) { return si ? api(accion, token) : Promise.resolve(null); }

  window.cargarAvisos = cargarAvisos = function () {
    var n = ++pedido; if (E) { E = null; barraSel(null); }
    if (!lista.querySelector('.cj-mov')) lista.innerHTML = '<div class="cargando">Cargando…</div>';
    return vivoTodos([traer('adminAvisos', ver('cobros')), traer('adminAvisosEventos', ver('cobros') || ver('eventos')), traer('adminAvisosClases', ver('clases') || ver('misclases')), traer('adminInscPendientes', ver('eventos'))]).then(function (r) {
      if (n !== pedido) return;
      L = (r[0] || []).map(function (a) {
        var g = { Plan: 'Planes de pago', Adelanto: 'Cuotas por adelantado', Familia: 'Pagos de familias' }[a.tipo] || 'Cuotas';
        return { k: 'c' + a.fila, tipo: a.tipo || 'Cuota', g: g, ic: a.tipo === 'Familia' ? '👪' : '💳', nombre: a.socio, nro: a.nro, que: a.periodo, monto: a.montoTxt, medio: a.medio, fecha: a.fecha, com: a.comentario, comp: a.comprobante, fila: a.fila, nada: a.cuotas === 0 };
      }).concat((r[1] || []).map(function (a) {
        return { k: 'e' + a.id, tipo: 'Evento', g: 'Eventos', ic: '🏆', nombre: a.nombre, nro: a.nro, que: a.evento, monto: a.montoTxt, medio: a.medio, com: a.comentario, comp: a.comprobante, id: a.id };
      })).concat((r[2] ? r[2].pagos : []).map(function (a) {
        return { k: 'g' + a.ids.join('_'), tipo: 'Clase', g: 'Clases', ic: '♟️', nombre: a.nombre, nro: a.nro, que: a.detalle, monto: a.totalTxt, medio: a.medio, fecha: a.fecha, com: a.comentario, comp: a.comprobante, ids: a.ids };
      }));
      PE = r[2] ? r[2].pedidos : [];
      IN = r[3] || []; marcarAvisos(L.length + PE.length + IN.length, true); pintar();
    }).catch(function (x) { if (n === pedido) lista.innerHTML = '<div class="error">' + e(msg(x)) + '</div>'; });
  };

  function fila(x) {
    if (yendo[x.k]) return '<div class="cj-mov" style="opacity:.6" aria-busy="true"><span class="mg-ic">⏳</span><span class="i"><b>' + e(x.nombre) + '</b><span>Registrando el pago…</span></span>' + (x.monto && !x.nada ? '<span class="m">' + e(x.monto) + '</span>' : '') + '</div>';
    return '<button type="button" class="cj-mov" data-av="' + e(x.k) + '">' + (E ? '<span class="tilde' + (E.indexOf(x.k) >= 0 ? ' on' : '') + '"></span>' : '<span class="mg-ic">' + x.ic + '</span>') +
      '<span class="i"><b>' + e(x.nombre) + '</b><span>' + e(x.que) + '<br>' + e(x.medio) + (x.fecha ? ' · ' + e(x.fecha) : '') + (x.comp ? ' · 📎' : '') + (x.com ? ' · 💬' : '') + '</span></span>' +
      (x.monto && !x.nada ? '<span class="m">' + e(x.monto) + '</span>' : '') + (E ? '' : '<span class="f">›</span>') + '</button>';
  }
  function pintar() {
    var grupos = []; L.forEach(function (x) { if (grupos.indexOf(x.g) < 0) grupos.push(x.g); });
    lista.innerHTML = (L.length > 1 && !E ? '<div style="text-align:right;margin:-4px 4px 0"><button type="button" class="link" data-av="elegir">Elegir varios</button></div>' : '') +
      grupos.map(function (g) { return '<div class="cj-dia">Pagos: ' + g.toLowerCase() + '</div>' + L.filter(function (x) { return x.g === g; }).map(fila).join(''); }).join('') +
      (IN.length && !E ? '<div class="cj-dia" style="display:flex;justify-content:space-between;align-items:baseline"><span>Inscripciones a confirmar</span>' + (IN.length > 1 ? '<button type="button" class="link" data-in="todas">Confirmar todas</button>' : '') + '</div>' + IN.map(function (x, i) {
        return '<button type="button" class="cj-mov" data-in="' + i + '"><span class="mg-ic">🏆</span><span class="i"><b>' + e(x.nombre) + '</b><span>' + e(x.evento) + ' · ' + e(x.fecha.slice(0, 5)) + (x.pago === 'Pendiente' ? '<br>Debe ' + e(x.montoTxt) : x.pago === 'Avisado' ? '<br>Avisó que pagó' : '') + '</span></span><span class="f">›</span></button>';
      }).join('') : '') + (PE.length && !E ? '<div class="cj-dia">Pedidos de clases</div>' + PE.map(function (p, i) {
        return '<button type="button" class="cj-mov" data-pe="' + i + '"><span class="mg-ic">' + (p.tipo === 'Prueba' ? '🎁' : '✍️') + '</span><span class="i"><b>' + e(p.nombre) + '</b><span>' + (p.tipo === 'Prueba' ? 'Quiere probar una clase de ' : 'Quiere anotarse en ') + e(p.curso) + '</span></span><span class="f">›</span></button>';
      }).join('') : '') + (L.length || PE.length || IN.length ? '' : '<div class="cj-vac">No hay avisos pendientes 👌</div>');
    vista.style.paddingBottom = E ? '80px' : '';
    if (E) barra();
  }
  function salir() { if (!E) return; E = null; barraSel(null); pintar(); }
  function barra() {
    var sel = L.filter(function (x) { return E.indexOf(x.k) >= 0; });
    barraSel({ n: sel.length, uno: 'aviso elegido', varios: 'avisos elegidos', salir: salir, todos: function () { E = L.filter(function (x) { return !yendo[x.k]; }).map(function (x) { return x.k; }); pintar(); },
      acciones: [{ txt: 'No llegó', clase: 'peligro', fn: function () { rechazar(sel); } }, { txt: '✓ Confirmar', clase: 'verde', fn: function () { confirmarPagos(sel); } }] });
  }

  // Cada tipo de aviso tiene su acción; se mandan juntas y se suman los resultados
  function mandar(tandas) {
    var t = { hechos: 0, errores: [] };
    return tandas.filter(function (x) { return x[1].length; }).reduce(function (p, x) {
      return p.then(function () { return x[0] === 'adminConfirmarAvisos' ? api(x[0], token, x[1]) : api('adminLote', token, x[0], x[1]); }).then(function (r) { t.hechos += r.hechos; t.errores = t.errores.concat(r.errores); }, function (er) { t.errores.push(msg(er)); });
    }, Promise.resolve()).then(function () { if (!t.hechos) throw new Error(t.errores[0] || 'No se pudo.'); return t; });
  }
  function de(l, tipos) { return l.filter(function (x) { return tipos.indexOf(x.tipo) >= 0; }); }
  function fin(l, uno, varios) { return function (r) { cerrarHojaC(); if (E) { E = null; barraSel(null); } contarLote(r, uno, varios); window.socios = socios = []; return cargarAvisos(); }; }
  function mal(x) { toast(msg(x)); }
  // Mientras se registra, el aviso queda bloqueado: así no se confirma dos veces
  var yendo = {};
  function bloquear(l, si) { l.forEach(function (x) { if (si) yendo[x.k] = 1; else delete yendo[x.k]; }); if (E) { E = null; barraSel(null); } pintar(); }
  function confirmarPagos(l) {
    l = l.filter(function (x) { return !yendo[x.k]; }); if (!l.length) return;
    var uno = l.length === 1;
    preguntar({ txt: (uno ? 'Se registra el pago de <b>' + e(l[0].nombre) + '</b>: ' + e(l[0].que) + (l[0].monto ? ', ' + e(l[0].monto) : '') + '.' : 'Se registran <b>' + l.length + ' pagos</b>, cada uno con el medio que informó el socio.') + ' ¿Viste que la plata llegó?', si: 'Sí, registrar' }).then(function () {
      l = l.filter(function (x) { return !yendo[x.k]; }); if (!l.length) return new Promise(function () {});
      cerrarHojaC(); bloquear(l, true); var h = hoyIso();
      return mandar([['adminConfirmarAvisos', de(l, ['Cuota', 'Plan', 'Adelanto', 'Familia']).map(function (x) { return x.fila; })], ['adminPagoInscripcion', de(l, ['Evento']).map(function (x) { return [x.id, x.medio || 'Transferencia', h]; })],
        ['adminPagoClase', de(l, ['Clase']).map(function (x) { return [x.ids, x.medio || 'Transferencia', h]; })]]);
    }).then(function (r) { return Promise.resolve(fin(l, 'pago registrado', 'pagos registrados')(r)).then(function () { bloquear(l, false); }); }).catch(function (x) { bloquear(l, false); mal(x); if (/ya estaban? (resuelto|registrado)/.test(msg(x))) cargarAvisos(); });
  }
  function rechazar(l) {
    preguntar({ borrar: true, txt: (l.length === 1 ? 'El aviso de <b>' + e(l[0].nombre) + '</b> se rechaza' : 'Se rechazan <b>' + l.length + ' avisos</b>') + ': no se registra ningún pago y le avisamos al socio que lo revise.', si: 'Sí, no llegó' }).then(function () {
      toast('Guardando…');
      return mandar([['adminResolverAviso', de(l, ['Cuota', 'Plan', 'Adelanto', 'Familia']).map(function (x) { return [x.fila, 'Rechazado']; })], ['adminRechazarPagoEvento', de(l, ['Evento']).map(function (x) { return [x.id]; })], ['adminRechazarAvisoClase', de(l, ['Clase']).map(function (x) { return [x.ids]; })]]);
    }).then(fin(l, 'aviso rechazado', 'avisos rechazados')).catch(mal);
  }
  function detalle(x) {
    var dato = function (a, b) { return b ? '<div><span>' + a + '</span><b>' + e(b) + '</b></div>' : ''; };
    abrirHojaC(e(x.nombre), '<div class="cj-dat">' + dato('Avisó que pagó', x.que) + dato(x.tipo === 'Cuota' ? 'Debe por eso' : 'Monto', x.nada ? 'Nada: eso ya no figura pendiente' : x.monto) + dato('Medio', x.medio) + dato('Fecha del aviso', x.fecha) + dato('Socio', x.nro ? 'Nº ' + x.nro : 'No es socio') + dato('Comentario', x.com) + '</div>' +
      (x.comp ? '<button type="button" class="btn sec" data-a="comp">📎 Ver el comprobante</button>' : '') + (x.nada ? '' : '<button type="button" class="btn verde" data-a="si">✓ Llegó: registrar el pago</button>') +
      '<div class="fila2"><button type="button" class="btn peligro" data-a="no">No llegó</button>' + (x.nro && ver('ver') ? '<button type="button" class="btn sec" data-a="ficha">Ver su ficha</button>' : '') + '</div>' +
      (x.tipo === 'Cuota' && !x.nada ? '<p class="muted">Se registra con la fecha del aviso. Si pagó otra cosa o con otra fecha, hacelo desde su ficha.</p>' : ''), function (ev) {
      var a = ev.target.dataset.a;
      if (a === 'comp') verComprobante(x.comp, ev.target); else if (a === 'si') confirmarPagos([x]); else if (a === 'no') rechazar([x]); else if (a === 'ficha') { cerrarHojaC(); abrirFicha(x.nro, 'avisos'); }
    });
  }
  function confirmarInsc(l) {
    preguntar({ txt: (l.length === 1 ? 'La inscripción de <b>' + e(l[0].nombre) + '</b> a ' + e(l[0].evento) + ' queda confirmada' : 'Se confirman <b>' + l.length + ' inscripciones</b>') + ' y le' + (l.length === 1 ? '' : 's') + ' avisamos en la app.', si: 'Sí, confirmar' }).then(function () { toast('Confirmando…'); return api('adminConfirmarInsc', token, l.map(function (x) { return x.id; })); })
      .then(function (r) { cerrarHojaC(); contarLote(r, 'inscripción confirmada', 'inscripciones confirmadas'); cargarAvisos(); }).catch(mal);
  }
  function verInscP(x) {
    abrirHojaC(e(x.nombre), '<div class="cj-dat"><div><span>Quiere jugar</span><b>' + e(x.evento) + '</b></div><div><span>Fecha</span><b>' + e(x.fecha) + '</b></div><div><span>Pago</span><b>' + (x.pago === 'Pendiente' ? 'Debe ' + e(x.montoTxt) : x.pago === 'Avisado' ? 'Avisó que pagó ' + e(x.montoTxt) : x.pago === 'Pagado' ? 'Pagado' : 'Sin costo') + '</b></div></div><button type="button" class="btn verde" data-i="si">✓ Confirmar su lugar</button><div class="fila2"><button type="button" class="btn peligro" data-i="no">No confirmar</button>' + (x.nro && ver('ver') ? '<button type="button" class="btn sec" data-i="ficha">Ver su ficha</button>' : '') + '</div>' + (x.pago === 'Pendiente' ? '<p class="muted">Si le cobrás, se confirma sola.</p>' : ''), function (ev) {
      var a = ev.target.dataset.i; if (a === 'si') confirmarInsc([x]); else if (a === 'ficha') { cerrarHojaC(); abrirFicha(x.nro, 'avisos'); }
      else if (a === 'no') preguntar({ borrar: true, txt: '<b>' + e(x.nombre) + '</b> sale de la lista de ' + e(x.evento) + ' y le avisamos.', si: 'Sí, sacarlo' }).then(function () { return api('adminCancelarInscripcion', token, x.id); }).then(function () { cerrarHojaC(); toast('Inscripción quitada'); cargarAvisos(); }).catch(mal);
    });
  }
  lista.addEventListener('click', function (ev) {
    var ni = ev.target.closest('[data-in]'); if (ni) { if (ni.dataset.in === 'todas') confirmarInsc(IN); else verInscP(IN[Number(ni.dataset.in)]); return; }
    var t = ev.target.closest('[data-av],[data-pe]'); if (!t) return; var k = t.dataset.av;
    if (t.dataset.pe !== undefined) { window._clases.verPedido(PE[Number(t.dataset.pe)], function () { cerrarHojaC(); cargarAvisos(); }); return; }
    if (k === 'elegir') { E = []; pintar(); return; }
    if (E) { var i = E.indexOf(k); if (i < 0) E.push(k); else E.splice(i, 1); pintar(); return; }
    detalle(L.filter(function (x) { return x.k === k; })[0]);
  });
})();

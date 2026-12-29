/* Comisión CABB — Familias y grupos, en una pantalla propia, y elegir varios socios en la lista.
 *  - Familias: se arman tocando a los integrantes; propone las que comparten apellido.
 *  - Grupos: para descuentos (Jubilados 30 %) o estadísticas, con sus socios adentro.
 */
(function () {
  function $id(i) { return document.getElementById(i); }
  function e(s) { return esc(s).replace(/"/g, '&quot;'); }
  function cant(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }

  var css = document.createElement('style');
  css.textContent =
    '#vGrupos{padding-bottom:76px}.fg-card{display:flex;gap:12px;align-items:center;width:100%;text-align:left;background:#fff;border:1px solid var(--linea);border-radius:14px;padding:14px;margin-bottom:8px;color:var(--tinta)}.fg-card .i{flex:1;min-width:0}.fg-card .i b{display:block;font-size:16px;overflow-wrap:anywhere}.fg-card .i span{display:block;font-size:13px;color:var(--gris);margin-top:2px;overflow-wrap:anywhere}.fg-card .d{text-align:right;font-weight:700;white-space:nowrap}.fg-card .d small{display:block;font-weight:400;color:var(--gris);font-size:12px}' +
    '.fg-ic{width:44px;height:44px;border-radius:12px;background:var(--crema);display:flex;align-items:center;justify-content:center;font-size:22px;flex:none}.fg-sub{font-size:13px;font-weight:700;color:var(--gris);margin:18px 4px 8px}' +
    '.fg-sug{display:flex;flex-wrap:wrap;gap:8px}.fg-sug button{border:1px dashed var(--ok);background:#f2f9f4;color:var(--ok);border-radius:999px;padding:9px 14px;font-size:14px;font-weight:600}' +
    '.fg-pie{position:fixed;left:0;right:0;bottom:calc(58px + env(safe-area-inset-bottom));z-index:9;padding:8px 14px;background:linear-gradient(rgba(244,242,237,0),var(--crema) 30%)}.fg-pie .btn{max-width:612px;margin:0 auto;padding:14px;font-size:16px;box-shadow:0 2px 6px rgba(0,0,0,.18)}' +
    '.fg-paso{display:flex;align-items:center;gap:8px;font-size:15.5px;font-weight:700;margin:18px 0 8px}.fg-paso i{font-style:normal;width:24px;height:24px;border-radius:50%;background:var(--azul);color:#fff;font-size:13px;display:flex;align-items:center;justify-content:center}' +
    '.fg-el{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.fg-el button{border:0;background:var(--azul);color:#fff;border-radius:999px;padding:8px 12px;font-size:14px}.fg-lis{max-height:260px;overflow-y:auto;border:1px solid var(--linea);border-radius:12px;margin-top:6px}.fg-lis button{display:flex;width:100%;gap:10px;align-items:center;text-align:left;background:#fff;border:0;border-bottom:1px solid var(--linea);padding:10px 12px;font-size:15px;color:var(--tinta)}.fg-lis small{display:block;color:var(--gris);font-size:12.5px}' +
    '.fg-op{display:flex;gap:10px;align-items:center;font-size:15px;color:var(--tinta);margin:10px 0 0}.fg-op input{width:20px;height:20px;flex:none}.fg-int{display:flex;justify-content:space-between;gap:10px;align-items:center;width:100%;background:none;border:0;border-bottom:1px solid var(--linea);padding:11px 0;font-size:15px;text-align:left;color:var(--tinta)}.fg-int small{display:block;color:var(--gris);font-size:12.5px}' +
    '.socio .tilde{margin-right:-2px}';
  document.head.appendChild(css);

  var vista = document.createElement('section'); vista.id = 'vGrupos'; vista.className = 'oculto';
  document.querySelector('.wrap').appendChild(vista); VISTAS.push('vGrupos');
  var hoja = document.createElement('div'); hoja.id = 'fgHoja'; hoja.className = 'modal hoja oculto'; hoja.innerHTML = '<div class="caja"></div>';
  document.body.insertBefore(hoja, $id('modal'));
  var acceso = document.createElement('div'); acceso.className = 'card'; acceso.style.cursor = 'pointer';
  acceso.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div><h3 style="margin:0">👪 Familias y grupos</h3><div class="muted">Armar familias, quién paga, y grupos con descuento</div></div><button type="button" class="btn" style="width:auto;margin:0">Abrir</button></div>';
  $id('vMas').appendChild(acceso); acceso.addEventListener('click', function () { abrir('fam'); });

  var tab = 'fam', FA = [], GR = null, SO = [], origen = null, sel = null; // sel: nombres elegidos, o null si no se está eligiendo
  function volver() { if (origen) { var n = origen; origen = null; abrirFicha(n, vistaAnterior); } else ir('mas'); }
  function cargar() {
    return vivoTodos([api('adminFamilias', token), api('adminGrupos', token), api('adminSocios', token)]).then(function (r) { FA = r[0]; GR = r[1]; SO = r[2]; socios = r[2]; });
  }
  function abrir(t, pre) {
    tab = t; sel = null; origen = pre && pre.nro ? pre.nro : null;
    mostrar('vGrupos'); if (!GR) vista.innerHTML = '<div class="cargando">Cargando familias y grupos…</div>'; else pintar();
    cargar().then(function () {
      pintar();
      if (origen) { var f = familiaDe(origen); if (f) detalleFamilia(f); else formFamilia({ integrantes: [String(origen)] }); }
    }).catch(function (x) { vista.innerHTML = '<button class="volver" type="button" data-fg="volver">← Volver</button><div class="error">' + e(msg(x)) + '</div>'; });
  }
  window.abrirFamilias = function (pre) { abrir('fam', pre); };
  function recargar(txt) { toast(txt); sel = null; barraSel(null); return cargar().then(pintar).catch(function (x) { toast(msg(x)); }); }

  function socio(n) { return SO.filter(function (s) { return String(s.nro) === String(n); })[0]; }
  function nom(s) { return s ? s.nombre + ' ' + s.apellido : ''; }
  function familiaDe(n) { return FA.filter(function (f) { return f.integrantes.some(function (i) { return i.nro === String(n); }); })[0]; }
  function apellido1(s) { return sinAcentos(s.apellido).trim(); }
  // Socios sin familia que comparten apellido
  function sugeridas() {
    var m = {};
    SO.forEach(function (s) { if (s.estado === 'Baja' || familiaDe(s.nro)) return; var k = apellido1(s); if (k) (m[k] = m[k] || []).push(s); });
    return Object.keys(m).filter(function (k) { return m[k].length > 1; }).map(function (k) { return { nombre: 'Familia ' + m[k][0].apellido, integrantes: m[k].map(function (s) { return String(s.nro); }) }; });
  }

  function pintar() {
    var l = tab === 'fam' ? FA : GR.grupos;
    var h = '<button class="volver" type="button" data-fg="volver">← Volver</button><h2 style="margin-bottom:12px">Familias y grupos</h2>' +
      '<div class="cj-tabs">' + [['fam', '👪 Familias'], ['gru', '🏷️ Grupos']].map(function (t) { return '<button type="button" data-tab="' + t[0] + '"' + (tab === t[0] ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join('') + '</div>' +
      '<div class="muted" style="margin:0 4px 10px">' + (tab === 'fam' ? 'Socios de una misma casa: uno puede pagar por todos y tener descuento familiar.' : 'Etiquetas para dar un descuento (Jubilados 30 %) o para las estadísticas. Un socio puede estar en varios.') + '</div>';
    if (l.length > 1 && !sel) h += '<div style="text-align:right;margin:-4px 4px 8px"><button type="button" class="link" data-fg="elegir">Elegir varios</button></div>';
    if (tab === 'fam') {
      h += FA.map(function (f) {
        return tarjeta(f.nombre, '👪', f.integrantes.length ? f.integrantes.map(function (i) { return i.nombre.split(', ')[1] || i.nombre; }).join(', ') : 'Sin integrantes', f.responsableNombre && (f.pagaCuotas || f.pagaEventos) ? 'Paga ' + (f.responsableNombre.split(', ')[1] || f.responsableNombre) : 'Cada uno paga lo suyo', f.deuda ? '<span style="color:var(--mal)">' + e(f.deudaTxt) + '</span><small>deben</small>' : '<span style="color:var(--ok)">Al día</span>');
      }).join('') || '<div class="cj-vac">Todavía no hay familias.<br>Tocá "+ Nueva familia" para armar la primera.</div>';
      var s = sel ? [] : sugeridas();
      if (s.length) h += '<div class="fg-sub">Comparten apellido y no tienen familia</div><div class="fg-sug">' + s.slice(0, 20).map(function (x, i) { return '<button type="button" data-sug="' + i + '">+ ' + e(x.nombre) + ' (' + x.integrantes.length + ')</button>'; }).join('') + '</div><div class="muted" style="margin:8px 4px 0">Tocá una para revisarla antes de guardar: que compartan apellido no quiere decir que sean familia.</div>';
      if (!sel) h += '<button type="button" class="fg-card" data-fg="descfam" style="margin-top:18px"><span class="fg-ic">％</span><span class="i"><b>Descuento por familia</b><span>' + (GR.familiar ? GR.familiar + ' % desde el integrante Nº ' + GR.familiarDesde : 'Desactivado') + '</span></span><span class="d">›</span></button>';
    } else {
      h += GR.grupos.map(function (g) { return tarjeta(g.nombre, '🏷️', cant(g.socios, 'socio', 'socios') + (g.descripcion ? ' · ' + g.descripcion : ''), '', g.valor ? (g.tipo === '%' ? g.valor + ' %' : plata(g.valor)) + '<small>descuento</small>' : '<small>sin descuento</small>'); }).join('') ||
        '<div class="cj-vac">Todavía no hay grupos.<br>Tocá "+ Nuevo grupo" para crear el primero.</div>';
    }
    if (!sel) h += '<div class="fg-pie"><button type="button" class="btn verde" data-fg="nuevo">+ ' + (tab === 'fam' ? 'Nueva familia' : 'Nuevo grupo') + '</button></div>';
    vista.innerHTML = h;
    if (sel) barra();
  }
  function tarjeta(n, ic, t1, t2, der) {
    return '<button type="button" class="fg-card" data-item="' + e(n) + '">' + (sel ? '<span class="tilde' + (sel.indexOf(n) >= 0 ? ' on' : '') + '"></span>' : '<span class="fg-ic">' + ic + '</span>') + '<span class="i"><b>' + e(n) + '</b><span>' + e(t1) + '</span>' + (t2 ? '<span>' + e(t2) + '</span>' : '') + '</span><span class="d">' + der + '</span></button>';
  }
  function barra() {
    var fam = tab === 'fam';
    barraSel({ n: sel.length, uno: fam ? 'familia elegida' : 'grupo elegido', varios: fam ? 'familias elegidas' : 'grupos elegidos', salir: function () { sel = null; barraSel(null); pintar(); },
      todos: function () { sel = (fam ? FA : GR.grupos).map(function (x) { return x.nombre; }); pintar(); },
      acciones: [{ txt: '🗑️ Borrar', clase: 'peligro', fn: function () { borrar(sel.slice()); } }] });
  }
  function borrar(l) {
    var fam = tab === 'fam', uno = l.length === 1;
    preguntar({ borrar: true, txt: 'Vas a borrar ' + (uno ? (fam ? 'la familia' : 'el grupo') + ' <b>' + e(l[0]) + '</b>' : '<b>' + l.length + (fam ? ' familias' : ' grupos') + '</b>') + '. Los socios no se borran: ' + (fam ? 'quedan sin familia y sin descuento familiar.' : 'dejan de tener ese grupo y su descuento.') }).then(function () {
      return api('adminLote', token, fam ? 'adminBorrarFamilia' : 'adminBorrarGrupo', l.map(function (n) { return [n]; })).then(function (r) { cerrar(); contarLote(r, fam ? 'familia borrada' : 'grupo borrado', fam ? 'familias borradas' : 'grupos borrados'); sel = null; barraSel(null); return cargar().then(pintar); });
    }).catch(function (x) { toast(msg(x)); });
  }

  /* ---------- Hojas ---------- */
  function abrirHoja(t, h) { hoja.firstChild.innerHTML = '<h3><span>' + t + '</span><button type="button" class="x" data-fg="cerrar" aria-label="Cerrar">✕</button></h3>' + h; hoja.classList.remove('oculto'); hoja.firstChild.scrollTop = 0; }
  function cerrar() { hoja.classList.add('oculto'); hoja.firstChild.innerHTML = ''; F = null; }

  function detalleFamilia(f) {
    abrirHoja('👪 ' + e(f.nombre), f.integrantes.map(function (i) {
      var r = i.nro === f.responsable;
      return '<button type="button" class="fg-int" data-ficha="' + e(i.nro) + '"><span>' + e(i.nombre) + '<small>Nº ' + e(i.nro) + (i.estado !== 'Activo' ? ' · ' + e(i.estado) : '') + (r ? ' · 💳 paga ' + (f.pagaCuotas && f.pagaEventos ? 'cuotas y eventos de todos' : f.pagaCuotas ? 'las cuotas de todos' : f.pagaEventos ? 'los eventos de todos' : '(sin nada a cargo)') : '') + '</small></span><b style="color:var(--' + (i.deuda ? 'mal' : 'ok') + ')">' + (i.deuda ? e(i.deudaTxt) : 'Al día') + '</b></button>';
    }).join('') + (f.notas ? '<div class="muted" style="margin-top:8px">' + e(f.notas) + '</div>' : '') +
      (f.deuda ? '<button type="button" class="btn verde" data-fam="pagar">Registrar pago de todo: ' + e(f.deudaTxt) + '</button>' : '') +
      '<div class="fila2"><button type="button" class="btn sec" data-fam="editar">✏️ Modificar</button><button type="button" class="btn peligro" data-fam="borrar">🗑️ Borrar</button></div>');
    hoja._f = f;
  }

  var F = null; // familia en edición: {anterior, integrantes, nombre, tocado, resp, cuotas, eventos}
  function formFamilia(f) {
    F = { anterior: f.anterior || null, integrantes: (f.integrantes || []).slice(), nombre: f.nombre || '', tocado: !!f.anterior, resp: f.resp || '', cuotas: f.anterior ? !!f.cuotas : true, eventos: !!f.eventos, notas: f.notas || '' };
    abrirHoja(F.anterior ? 'Modificar familia' : 'Nueva familia',
      '<div class="fg-paso"><i>1</i>¿Quiénes la forman?</div><div class="fg-el" id="fgEl"></div><input id="fgBus" type="search" autocomplete="off" placeholder="Buscar por nombre o Nº"><div class="fg-lis" id="fgLis"></div>' +
      '<div class="fg-paso"><i>2</i>¿Cómo se llama?</div><input id="fgNom" maxlength="60" placeholder="Familia Pérez" value="' + e(F.nombre) + '">' +
      '<div class="fg-paso"><i>3</i>¿Quién paga?</div><div class="cj-ch" id="fgResp"></div><div id="fgQue"><label class="fg-op"><input type="checkbox" id="fgCuo"' + (F.cuotas ? ' checked' : '') + '> Las cuotas de toda la familia</label><label class="fg-op"><input type="checkbox" id="fgEve"' + (F.eventos ? ' checked' : '') + '> Los eventos de toda la familia</label></div>' +
      '<label>Notas (opcional)</label><input id="fgNot" maxlength="200" value="' + e(F.notas) + '"><div class="error" id="fgErr"></div><button type="button" class="btn verde" id="fgOk" style="margin-top:4px">' + (F.anterior ? 'Guardar cambios' : 'Crear familia') + '</button>');
    refrescar();
  }
  function refrescar() {
    $id('fgEl').innerHTML = F.integrantes.map(function (n) { return '<button type="button" data-saca="' + e(n) + '">' + e(nom(socio(n)) || 'Nº ' + n) + ' ✕</button>'; }).join('') || '<span class="muted">Buscá y tocá al menos dos socios.</span>';
    if (!F.tocado) {
      var c = {}, top = ''; F.integrantes.forEach(function (n) { var s = socio(n); if (!s) return; c[s.apellido] = (c[s.apellido] || 0) + 1; if (!top || c[s.apellido] > c[top]) top = s.apellido; });
      $id('fgNom').value = top ? 'Familia ' + top : '';
    }
    if (F.resp && F.integrantes.indexOf(F.resp) < 0) F.resp = '';
    $id('fgResp').innerHTML = '<button type="button" data-resp=""' + (F.resp ? '' : ' class="on"') + '>Cada uno lo suyo</button>' + F.integrantes.map(function (n) { var s = socio(n); return '<button type="button" data-resp="' + e(n) + '"' + (F.resp === n ? ' class="on"' : '') + '>' + e(s ? s.nombre : n) + '</button>'; }).join('');
    $id('fgQue').classList.toggle('oculto', !F.resp);
    lista();
  }
  function lista() {
    var q = sinAcentos($id('fgBus').value).trim(), ap = F.integrantes.map(function (n) { var s = socio(n); return s ? apellido1(s) : ''; });
    var l = SO.filter(function (s) { return s.estado !== 'Baja' && F.integrantes.indexOf(String(s.nro)) < 0 && (/^\d+$/.test(q) ? String(s.nro) === q : q ? true : ap.length ? ap.indexOf(apellido1(s)) >= 0 : true); }); if (q && !/^\d+$/.test(q)) l = filtrarTexto(l, q, function (s) { return s.nombre + ' ' + s.apellido; });
    $id('fgLis').classList.toggle('oculto', !l.length && !q);
    $id('fgLis').innerHTML = l.slice(0, 40).map(function (s) { var f = familiaDe(s.nro); return '<button type="button" data-suma="' + e(s.nro) + '"><span class="tilde"></span><span>' + e(s.apellido + ', ' + s.nombre) + '<small>Nº ' + e(s.nro) + (f && f.nombre !== F.anterior ? ' · ahora en ' + e(f.nombre) : '') + '</small></span></button>'; }).join('') || '<div class="muted" style="padding:12px">No hay socios con ese nombre.</div>';
  }
  function guardarFamilia(b) {
    var err = $id('fgErr'), nombre = $id('fgNom').value.trim(); err.textContent = '';
    if (F.integrantes.length < 2) { err.textContent = 'Elegí al menos dos socios.'; return; }
    if (!nombre) { err.textContent = 'Ponele un nombre.'; return; }
    if (FA.some(function (f) { return sinAcentos(f.nombre) === sinAcentos(nombre) && f.nombre !== F.anterior; })) { err.textContent = 'Ya hay una familia con ese nombre. Agregale algo para distinguirla, por ejemplo "' + nombre + ' (Alem)".'; return; }
    var cu = !!F.resp && $id('fgCuo').checked, ev = !!F.resp && $id('fgEve').checked;
    if (F.resp && !cu && !ev) { err.textContent = 'Marcá qué paga ' + nom(socio(F.resp)) + ', o elegí "Cada uno lo suyo".'; return; }
    var mud = F.integrantes.filter(function (n) { var f = familiaDe(n); return f && f.nombre !== F.anterior; });
    var d = { nombre: nombre, integrantes: F.integrantes, responsable: F.resp, pagaCuotas: cu, pagaEventos: ev, notas: $id('fgNot').value }, ant = F.anterior;
    var sigue = mud.length ? preguntar({ txt: mud.map(function (n) { return '<b>' + e(nom(socio(n))) + '</b> deja ' + e(familiaDe(n).nombre); }).join('; ') + ' y pasa a <b>' + e(nombre) + '</b>.', si: 'Sí, pasar' }) : Promise.resolve();
    sigue.then(function () { ocupado(b, true, 'Guardando…'); return api('adminGuardarFamilia', token, d, ant); })
      .then(function () { cerrar(); return recargar('Familia guardada'); }).catch(function (x) { if ($id('fgErr')) $id('fgErr').textContent = msg(x); ocupado(b, false); });
  }

  function detalleGrupo(g) {
    abrirHoja('🏷️ ' + e(g.nombre), '<div class="muted">' + (g.valor ? 'Descuento de ' + (g.tipo === '%' ? g.valor + ' % de la cuota' : plata(g.valor)) : 'Sin descuento') + (g.descripcion ? ' · ' + e(g.descripcion) : '') + '</div><div id="fgSocios" style="margin-top:8px"><div class="muted">Cargando socios…</div></div>' +
      '<button type="button" class="btn verde" data-gru="socios">👥 Agregar o sacar socios</button><div class="fila2"><button type="button" class="btn sec" data-gru="editar">✏️ Modificar</button><button type="button" class="btn peligro" data-gru="borrar">🗑️ Borrar</button></div>');
    hoja._g = g;
    api('adminSociosDeGrupo', token, g.nombre).then(function (r) {
      var c = $id('fgSocios'); if (!c || hoja._g !== g) return; var l = r.socios.filter(function (s) { return s.en; });
      c.innerHTML = l.map(function (s) { return '<button type="button" class="fg-int" data-ficha="' + e(s.nro) + '"><span>' + e(s.nombre) + '<small>Nº ' + e(s.nro) + (s.estado !== 'Activo' ? ' · ' + e(s.estado) : '') + '</small></span><span class="muted">›</span></button>'; }).join('') || '<div class="muted">Todavía no tiene socios.</div>';
    }).catch(function (x) { var c = $id('fgSocios'); if (c) c.innerHTML = '<div class="error">' + e(msg(x)) + '</div>'; });
  }
  function formGrupo(g) {
    var t = g && g.valor ? g.tipo : '';
    abrirHoja(g ? 'Modificar grupo' : 'Nuevo grupo', '<label>Nombre</label><input id="ggNom" maxlength="40" placeholder="Ej.: Jubilados" value="' + e(g ? g.nombre : '') + '"><label>¿Tiene descuento?</label><div class="cj-ch" id="ggTipo">' + [['', 'No'], ['%', '% de la cuota'], ['$', '$ fijo']].map(function (x) { return '<button type="button" data-gt="' + x[0] + '"' + (t === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>' +
      '<input id="ggVal" type="number" min="0" step="any" inputmode="decimal" placeholder="¿Cuánto?" style="margin-top:8px"' + (t ? '' : ' class="oculto"') + ' value="' + (g && g.valor ? e(g.valor) : '') + '"><label>Descripción (opcional)</label><input id="ggDes" maxlength="120" value="' + e(g ? g.descripcion : '') + '">' +
      '<div class="muted" style="margin-top:8px">El descuento se aplica en las cuotas que se generen de acá en adelante.</div><div class="error" id="fgErr"></div><button type="button" class="btn verde" id="ggOk" style="margin-top:4px">' + (g ? 'Guardar cambios' : 'Crear y elegir los socios') + '</button>');
    hoja._g = g || null; hoja._t = t;
  }
  function guardarGrupo(b) {
    var g = hoja._g, n = $id('ggNom').value.trim(), v = hoja._t ? Number($id('ggVal').value) : 0, err = $id('fgErr'); err.textContent = '';
    if (!n) { err.textContent = 'Ponele un nombre.'; return; }
    if (hoja._t && !(v > 0)) { err.textContent = 'Poné de cuánto es el descuento.'; return; }
    if (hoja._t === '%' && v > 100) { err.textContent = 'El descuento no puede pasar del 100 %.'; return; }
    if (GR.grupos.some(function (x) { return sinAcentos(x.nombre) === sinAcentos(n) && (!g || x.nombre !== g.nombre); })) { err.textContent = 'Ya hay un grupo con ese nombre.'; return; }
    ocupado(b, true, 'Guardando…');
    api('adminGuardarGrupo', token, { nombre: n, valor: v, tipo: hoja._t || '%', descripcion: $id('ggDes').value }, g ? g.nombre : null)
      .then(function () { cerrar(); return recargar('Grupo guardado').then(function () { if (!g) elegirSocios(n); }); }).catch(function (x) { if ($id('fgErr')) $id('fgErr').textContent = msg(x); ocupado(b, false); });
  }
  function elegirSocios(n) { cerrar(); window.sociosDelGrupo(n, function () { cargar().then(pintar); }); }
  function formDescFam() {
    abrirHoja('Descuento por familia', '<div class="muted">Se descuenta solo, según cuántos de la familia son socios activos.</div><div class="fila2"><div><label>Descuento (%)</label><input id="dfP" type="number" min="0" max="100" value="' + e(GR.familiar) + '"></div><div><label>Desde el integrante Nº</label><input id="dfD" type="number" min="2" value="' + e(GR.familiarDesde) + '"></div></div><div class="muted" style="margin-top:8px">Con 0 % queda desactivado.</div><div class="error" id="fgErr"></div><button type="button" class="btn" id="dfOk" style="margin-top:4px">Guardar</button>');
  }

  /* ---------- Toques ---------- */
  vista.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-fg],[data-tab],[data-item],[data-sug]'); if (!t) return; var d = t.dataset;
    if (d.fg === 'volver') volver();
    else if (d.fg === 'elegir') { sel = []; pintar(); }
    else if (d.fg === 'nuevo') { if (tab === 'fam') formFamilia({}); else formGrupo(null); }
    else if (d.fg === 'descfam') formDescFam();
    else if (d.tab) { tab = d.tab; sel = null; barraSel(null); pintar(); }
    else if (d.sug) formFamilia(sugeridas()[Number(d.sug)]);
    else if (d.item) {
      if (sel) { var i = sel.indexOf(d.item); if (i < 0) sel.push(d.item); else sel.splice(i, 1); pintar(); return; }
      var x = (tab === 'fam' ? FA : GR.grupos).filter(function (y) { return y.nombre === d.item; })[0];
      if (x) (tab === 'fam' ? detalleFamilia : detalleGrupo)(x);
    }
  });
  hoja.addEventListener('input', function (ev) { if (ev.target.id === 'fgBus') lista(); else if (ev.target.id === 'fgNom') F.tocado = !!ev.target.value.trim(); if ($id('fgErr')) $id('fgErr').textContent = ''; });
  hoja.addEventListener('click', function (ev) {
    if (ev.target === hoja) { if (!F && !$id('ggNom')) cerrar(); return; }
    var t = ev.target.closest('button'); if (!t) return; var d = t.dataset, f = hoja._f, g = hoja._g;
    if (d.fg === 'cerrar') cerrar();
    else if (d.ficha) { cerrar(); abrirFicha(d.ficha, 'mas'); }
    else if (d.suma) { F.integrantes.push(d.suma); $id('fgBus').value = ''; refrescar(); }
    else if (d.saca) { F.integrantes = F.integrantes.filter(function (n) { return n !== d.saca; }); refrescar(); }
    else if (d.resp !== undefined) { F.resp = d.resp; refrescar(); }
    else if (t.id === 'fgOk') guardarFamilia(t);
    else if (d.fam === 'editar') formFamilia({ anterior: f.nombre, nombre: f.nombre, integrantes: f.integrantes.map(function (i) { return i.nro; }), resp: f.responsable, cuotas: f.pagaCuotas, eventos: f.pagaEventos, notas: f.notas });
    else if (d.fam === 'borrar') borrar([f.nombre]);
    else if (d.fam === 'pagar') {
      modal('<h3 style="margin-top:0">Registrar pago</h3><p>' + e(f.nombre) + ' paga todo lo pendiente: <b>' + e(f.deudaTxt) + '</b></p><label>¿Cómo pagó?</label><select id="fgMedio"><option>Efectivo</option><option>Transferencia</option><option>Mercado Pago</option></select><label>Fecha</label><input type="date" id="fgFec" value="' + new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10) + '">',
        [{ txt: 'Cancelar', clase: 'sec' }, { txt: 'Registrar', clase: 'verde', fn: function () {
          api('adminPagoFamilia', token, f.nombre, $id('fgMedio').value, $id('fgFec').value, '').then(function (r) { cerrar(); return recargar('Pago registrado: ' + cant(r.cantidad, 'cuota', 'cuotas') + ', ' + r.total); }).catch(function (x) { toast(msg(x)); });
        } }]);
    }
    else if (d.gru === 'socios') elegirSocios(g.nombre);
    else if (d.gru === 'editar') formGrupo(g);
    else if (d.gru === 'borrar') borrar([g.nombre]);
    else if (d.gt !== undefined) { hoja._t = d.gt; hoja.querySelectorAll('[data-gt]').forEach(function (b) { b.classList.toggle('on', b === t); }); $id('ggVal').classList.toggle('oculto', !d.gt); if (d.gt) $id('ggVal').focus(); }
    else if (t.id === 'ggOk') guardarGrupo(t);
    else if (t.id === 'dfOk') { ocupado(t, true, 'Guardando…'); api('adminDescuentoFamiliar', token, $id('dfP').value, $id('dfD').value).then(function () { cerrar(); return recargar('Descuento familiar guardado'); }).catch(function (x) { $id('fgErr').textContent = msg(x); ocupado(t, false); }); }
  });

  /* ================= Socios: elegir varios ================= */
  var S = null, chip = document.createElement('button');
  chip.type = 'button'; chip.className = 'link'; chip.textContent = 'Elegir varios'; chip.style.cssText = 'float:right;margin-top:-2px';
  var cuenta = $id('sCuenta'), fila = document.createElement('div'); cuenta.parentNode.insertBefore(fila, cuenta); fila.appendChild(chip);
  function visibles() { return Array.prototype.map.call(document.querySelectorAll('#sLista .socio'), function (x) { return x.dataset.nro; }); }
  function marcar() {
    document.querySelectorAll('#sLista .socio').forEach(function (x) {
      var t = x.querySelector('.tilde'); if (!S) { if (t) t.remove(); return; }
      if (!t) { t = document.createElement('span'); t.className = 'tilde'; x.insertBefore(t, x.firstChild); }
      t.classList.toggle('on', S.indexOf(x.dataset.nro) >= 0);
    });
    chip.classList.toggle('oculto', !!S); $id('vSocios').style.paddingBottom = S ? '70px' : '';
    if (!S) return;
    barraSel({ n: S.length, uno: 'socio elegido', varios: 'socios elegidos', salir: salir, todos: function () { visibles().forEach(function (n) { if (S.indexOf(n) < 0) S.push(n); }); marcar(); },
      acciones: [{ txt: '🏷️ Grupo', clase: 'sec', fn: aGrupo }, { txt: '📂 Categoría', clase: 'sec', fn: aCategoria }, { txt: '🪪 Carnets', clase: 'sec', fn: function () { imprimirCarnets(S.slice()); } }, { txt: '📣 Avisar', clase: 'sec', fn: aviso }] });
  }
  function salir() { if (!S) return; S = null; barraSel(null); marcar(); }
  chip.addEventListener('click', function () { S = []; marcar(); });
  new MutationObserver(function () { if (S) marcar(); }).observe($id('sLista'), { childList: true });
  $id('sLista').addEventListener('click', function (ev) {
    if (!S) return; var x = ev.target.closest('.socio'); if (!x) return; ev.stopPropagation(); ev.stopImmediatePropagation();
    var i = S.indexOf(x.dataset.nro); if (i < 0) S.push(x.dataset.nro); else S.splice(i, 1); marcar();
  }, true);
  function lote(d, txt) {
    var l = S.slice();
    preguntar({ txt: 'Vas a ' + txt + ' <b>' + cant(l.length, 'socio', 'socios') + '</b>. Se aplica en las cuotas que se generen de acá en adelante.', si: 'Sí, cambiar' })
      .then(function () { toast('Guardando…'); return api('adminSociosLote', token, l, d); }).then(function (r) { salir(); toast(r.cambiados ? cant(r.cambiados, 'socio cambiado', 'socios cambiados') : 'Ya estaban así: no hubo cambios'); GR = null; cargarSocios(); }).catch(function (x) { toast(msg(x)); });
  }
  function aGrupo() {
    api('adminGrupos', token).then(function (g) {
      if (!g.grupos.length) { toast('Todavía no hay grupos: creá uno en Más → Familias y grupos'); return; }
      modal('<h3 style="margin-top:0">¿A qué grupo?</h3><select id="loG">' + g.grupos.map(function (x) { return '<option>' + e(x.nombre) + '</option>'; }).join('') + '</select><label class="fg-op"><input type="checkbox" id="loQ"> Sacarlos del grupo en vez de agregarlos</label>', [{ txt: 'Cancelar', clase: 'sec' }, { txt: 'Seguir', fn: function () {
        var n = $id('loG').value, q = $id('loQ').checked; lote(q ? { quitarGrupo: n } : { grupo: n }, (q ? 'sacar de "' : 'sumar a "') + e(n) + '" a');
      } }]);
    }).catch(function (x) { toast(msg(x)); });
  }
  function aCategoria() {
    api('adminCategorias', token).then(function (l) {
      modal('<h3 style="margin-top:0">¿A qué categoría pasan?</h3><select id="loC">' + l.map(function (x) { return '<option>' + e(x) + '</option>'; }).join('') + '</select>', [{ txt: 'Cancelar', clase: 'sec' }, { txt: 'Seguir', fn: function () { var n = $id('loC').value; lote({ categoria: n }, 'pasar a la categoría "' + e(n) + '" a'); } }]);
    }).catch(function (x) { toast(msg(x)); });
  }
  function aviso() {
    var l = S.slice();
    modal('<h3 style="margin-top:0">Aviso para ' + cant(l.length, 'socio', 'socios') + '</h3><label>Título</label><input id="loT" maxlength="60"><label>Mensaje</label><textarea id="loM" rows="3" maxlength="2000"></textarea><label class="fg-op"><input type="checkbox" id="loA" checked> A la app</label><label class="fg-op"><input type="checkbox" id="loE"> Por mail</label>', [{ txt: 'Cancelar', clase: 'sec' }, { txt: 'Mandar', clase: 'verde', fn: function () {
      var o = { app: $id('loA').checked, mail: $id('loE').checked, nros: l }; toast('Enviando…');
      api('adminAvisoATodos', token, $id('loT').value, $id('loM').value, o).then(function (r) { salir(); toast('Mandado: ' + [r.app ? cant(r.app.enviadas, 'celular', 'celulares') : '', r.mail ? cant(r.mail.enviados, 'mail', 'mails') + (r.mail.enCola ? ' (' + r.mail.enCola + ' en espera)' : '') : ''].filter(String).join(' y ')); }).catch(function (x) { toast(msg(x)); });
    } }]);
  }
})();

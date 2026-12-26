/* Comisión CABB — Clases (cursos, profesores, pedidos, alumnos y pagos, lista para imprimir)
 * y Beneficios en locales (cupones que ven los socios al día).
 * Se apoya en comision.js (api, token, esc, toast, modal, confirmar, ocupado, msg, mostrar, VISTAS)
 * y en los estilos de comision-gestion.js (gs-item, gs-tag, chk…).
 */
(function () {
  var D = null;          // datos de adminClases
  var solapa = 'cursos';
  var filtroCurso = '', filtroMes = '';

  var estilos = document.createElement('style');
  estilos.textContent =
    '.cl-tot { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 10px; }' +
    '.cl-tot div { background: #fff; border: 1px solid var(--linea); border-radius: 10px; padding: 8px 10px; font-size: 12px; color: var(--gris); } .cl-tot b { display: block; font-size: 17px; color: var(--tinta); }' +
    '.cl-al { display: flex; justify-content: space-between; gap: 8px; align-items: flex-start; border-top: 1px solid var(--linea); padding: 9px 0; font-size: 14px; } .cl-al:first-child { border-top: 0; }' +
    '.cl-al .s { font-size: 12px; color: var(--gris); } .cl-al .r { text-align: right; flex: none; }' +
    '.cl-al .ops { display: flex; gap: 10px; justify-content: flex-end; margin-top: 4px; }' +
    '.cl-head { display: flex; justify-content: space-between; gap: 8px; align-items: baseline; }' +
    '.cl-controles { display: flex; gap: 8px; flex-wrap: wrap; } .cl-controles > * { flex: 1; min-width: 140px; }' +
    '.cl-btns { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px; } .cl-btns .btn { flex: 1; min-width: 30%; margin: 0; padding: 10px; font-size: 14px; }' +
    '.bn-it { display: flex; gap: 10px; align-items: center; border-top: 1px solid var(--linea); padding: 10px 0; } .bn-it:first-child { border-top: 0; }' +
    '.bn-logo { width: 64px; height: 40px; flex: none; display: flex; align-items: center; justify-content: center; background: #fff; border: 1px solid var(--linea); border-radius: 8px; overflow: hidden; } .bn-logo img { max-width: 100%; max-height: 100%; }' +
    '.bn-it .tx { flex: 1; min-width: 0; font-size: 14px; } .bn-it .s { font-size: 12px; color: var(--gris); }' +
    '.bn-ord { display: flex; flex-direction: column; gap: 2px; } .bn-ord button { border: 1px solid var(--linea); background: #fff; border-radius: 6px; width: 30px; height: 24px; font-size: 12px; padding: 0; }' +
    '.bn-prev { margin-top: 12px; }' +
    /* cupón (igual que en la app del socio) */
    '.cup { --c: #1f3d2b; position: relative; display: flex; background: #fff; border-radius: 16px; box-shadow: 0 1px 0 var(--linea), 0 6px 16px rgba(31,61,43,.10); overflow: hidden; min-height: 150px; }' +
    '.cup::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 6px; background: var(--c); }' +
    '.cup-main { flex: 1; min-width: 0; padding: 14px 12px 12px 20px; display: flex; flex-direction: column; gap: 6px; }' +
    '.cup-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }' +
    '.cup-logo { height: 46px; max-width: 62%; display: flex; align-items: center; } .cup-logo img { max-height: 46px; max-width: 100%; object-fit: contain; }' +
    '.cup-ini { width: 46px; height: 46px; border-radius: 12px; background: var(--c); color: #fff; font-weight: 800; font-size: 18px; display: flex; align-items: center; justify-content: center; }' +
    '.cup-dto { text-align: right; line-height: .9; color: var(--c); flex: none; } .cup-dto .n { font-size: 38px; font-weight: 800; font-family: Georgia, serif; } .cup-dto .p { font-size: 22px; font-weight: 700; }' +
    '.cup-dto .t { display: block; font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--gris); margin-top: 4px; } .cup-dto.txt { font-size: 18px; font-weight: 800; max-width: 45%; line-height: 1.1; }' +
    '.cup-local { font-weight: 700; font-size: 15px; } .cup-local span { font-weight: 400; color: var(--gris); font-size: 13px; } .cup-det { font-size: 12px; color: var(--gris); }' +
    '.cup-links { display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: 12px; margin-top: auto; color: var(--verde); font-weight: 600; }' +
    '.cup-stub { position: relative; flex: none; width: 96px; border-left: 2px dashed var(--linea); background: repeating-conic-gradient(#f6f1e7 0 25%, #fffdf8 0 50%) 0 0 / 16px 16px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; text-align: center; }' +
    '.cup-stub::before, .cup-stub::after { content: ""; position: absolute; left: -11px; width: 20px; height: 20px; border-radius: 50%; background: var(--crema); } .cup-stub::before { top: -10px; } .cup-stub::after { bottom: -10px; }' +
    '.cup-stub img { width: 44px; } .cup-nro { font-size: 10px; font-weight: 800; letter-spacing: .1em; color: var(--verde); } .cup-sello { font-size: 10px; font-weight: 800; color: #fff; background: var(--ok); border-radius: 999px; padding: 3px 8px; }';
  estilos.textContent += '#vClases,#vEventos,#vEvento{padding-bottom:84px}.cl-tags{display:flex!important;flex-wrap:wrap;gap:4px;margin-top:4px}.cl-tags:empty{display:none!important}.cl-tags .gs-tag{margin:0;font-style:normal}.cl-n{text-align:right;font-size:11.5px;color:var(--gris);flex:none}.cl-n b{display:block;font-size:16px;color:var(--tinta);white-space:nowrap}.cl-n.mal b{color:var(--mal)}' +
    '.cl-acc{display:flex;justify-content:space-between;margin:-2px 4px 0}.cj-dia small{display:block;font-weight:400}.cj-pie .cl-p1{background:var(--ok)}.cj-pie .cl-p2{background:var(--azul)}#clNP{background:var(--mal);color:#fff;border-radius:999px;font-size:11px;padding:1px 6px;margin-left:4px}#clNP:empty{display:none}.cj-tabs#clSol button{font-size:13.5px;padding:9px 2px}' +
    '.cl-cuo{display:flex;justify-content:space-between;align-items:center;gap:10px;background:var(--crema);border-radius:10px;padding:8px 12px;margin-bottom:6px;font-size:14px}.cl-cuo small{display:block;color:var(--gris);font-size:12px}body.en-clases .toast,body.en-eventos .toast{bottom:calc(140px + env(safe-area-inset-bottom))}#modal .caja{max-height:92vh;overflow-y:auto}';
  document.head.appendChild(estilos);

  function plata(n) { return '$ ' + Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function hoyIso() { var h = new Date(); return h.getFullYear() + '-' + ('0' + (h.getMonth() + 1)).slice(-2) + '-' + ('0' + h.getDate()).slice(-2); }
  function opciones(lista, sel) { return lista.map(function (o) { var v = typeof o === 'string' ? o : o.v, t = typeof o === 'string' ? o : o.t; return '<option value="' + esc(v) + '"' + (String(v) === String(sel) ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join(''); }
  var MEDIOS = ['Efectivo', 'Transferencia', 'Mercado Pago'];

  /* ================= Vistas y accesos ================= */
  function seccion(id, titulo, sol) {
    var s = document.createElement('section');
    s.id = id; s.className = 'oculto';
    s.innerHTML = '<button class="volver" data-ir="mas" type="button">‹ Volver</button><h2>' + titulo + '</h2>' + (sol || '') + '<div id="' + id + 'Cuerpo"></div>';
    document.querySelector('.wrap').appendChild(s);
    VISTAS.push(id);
    return s;
  }
  seccion('vClases', 'Clases', '<div class="cj-tabs" id="clSol"><button data-s="alumnos" type="button">Alumnos</button><button data-s="cursos" type="button">Cursos</button><button data-s="pedidos" type="button">Pedidos<b id="clNP"></b></button><button data-s="profes" type="button">Profesores</button></div>');
  new MutationObserver(function () { document.body.classList.toggle('en-clases', !document.getElementById('vClases').classList.contains('oculto')); }).observe(document.getElementById('vClases'), { attributes: true, attributeFilter: ['class'] });
  seccion('vBeneficios', 'Beneficios en locales', '');

  var vMas = document.getElementById('vMas');
  var cardC = document.createElement('div');
  cardC.className = 'card';
  cardC.innerHTML = '<h3>Clases</h3><p class="muted" style="margin:0">Cursos y profesores, pedidos de inscripción de los socios, alumnos (también no socios), cuotas de las clases y listas para imprimir.</p><button class="btn" id="bClases" type="button">Abrir</button>';
  var cardB = document.createElement('div');
  cardB.className = 'card';
  cardB.innerHTML = '<h3>Beneficios en locales</h3><p class="muted" style="margin:0">Descuentos en comercios adheridos. Los socios al día los ven como cupones en su app.</p><button class="btn" id="bBenef" type="button">Abrir</button>';
  vMas.insertBefore(cardB, vMas.children[1]);
  vMas.insertBefore(cardC, vMas.children[1]);
  document.getElementById('bClases').addEventListener('click', function () { abrirClases('alumnos'); });
  document.getElementById('bBenef').addEventListener('click', abrirBeneficios);

  function cuerpo(id, h) { var c = document.getElementById(id + 'Cuerpo'); c.innerHTML = h; return c; }
  function $q(sel) { return document.querySelector(sel); }

  function abrirClases(s, extra) {
    solapa = s;
    document.querySelectorAll('#clSol button').forEach(function (x) { x.classList.toggle('on', x.dataset.s === s); });
    mostrar('vClases');
    E = null; var cu0 = document.getElementById('vClasesCuerpo'); cu0.onclick = null; if (!cu0.firstChild || cu0.dataset.s !== s) cuerpo('vClases', '<div class="cargando">Cargando…</div>'); cu0.dataset.s = s;
    return api('adminClases', token).then(function (d) {
      D = d;
      document.getElementById('clNP').textContent = d.pedidos.length || '';
      ({ cursos: vCursos, pedidos: vPedidos, alumnos: vAlumnos, profes: vProfes })[s](extra || {});
    }).catch(function (e) { cuerpo('vClases', '<div class="error">' + esc(msg(e)) + '</div>'); });
  }
  window.abrirClases = abrirClases;
  document.getElementById('clSol').addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b) abrirClases(b.dataset.s); });

  /* ================= Cursos ================= */
  function cant(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }
  function jefe() { return !window.tiene || window.tiene('clases'); }   // el profesor que ve solo lo suyo no cambia cursos
  function pie(txt, fn, txt2, fn2) {
    var p = document.createElement('div'); p.className = 'cj-pie';
    p.innerHTML = '<div>' + (txt2 ? '<button type="button" class="cl-p2">' + txt2 + '</button>' : '') + '<button type="button" class="cl-p1">' + txt + '</button></div>';
    p.querySelector('.cl-p1').onclick = fn; if (txt2) p.querySelector('.cl-p2').onclick = fn2;
    document.getElementById('vClasesCuerpo').appendChild(p);
  }
  function filaH(id, icono, titulo, sub, der, extra) {
    return '<button type="button" class="cj-mov' + (extra || '') + '" data-id="' + esc(id) + '">' + (icono ? '<span class="mg-ic">' + icono + '</span>' : '') + '<span class="i"><b>' + titulo + '</b>' + sub + '</span>' + (der || '') + '<span class="f">›</span></button>';
  }
  function vCursos(pre) {
    var activos = D.cursos.filter(function (c) { return c.activo; }), inactivos = D.cursos.filter(function (c) { return !c.activo; });
    var item = function (c) {
      return filaH(c.id, '♟️', esc(c.nombre), '<span>' + esc(c.horario) + '<br>' + esc(c.profesorNombre || 'Sin profesor') + '</span>' +
        '<span class="cl-tags">' + (!c.activo ? '<i class="gs-tag">inactivo</i>' : c.ofrecer ? '<i class="gs-tag ok">lo ven los socios</i>' : '<i class="gs-tag">no se ofrece</i>') + (c.prueba && c.activo ? '<i class="gs-tag ok">prueba gratis</i>' : '') +
        (c.pedidos ? '<i class="gs-tag av">' + cant(c.pedidos, 'pedido', 'pedidos') + '</i>' : '') + '</span>',
        '<span class="cl-n"><b>' + c.inscriptos + (c.cupo ? '/' + c.cupo : '') + '</b>alumnos</span>');
    };
    var c = cuerpo('vClases', (activos.length ? activos.map(item).join('') : '<div class="cj-vac">Todavía no hay cursos activos.</div>') +
      (inactivos.length ? '<details style="margin-top:12px"><summary class="muted" style="cursor:pointer;padding:6px 4px">Inactivos (' + inactivos.length + ')</summary>' + inactivos.map(item).join('') + '</details>' : ''));
    if (jefe()) pie('＋ Nuevo curso', function () { formCurso(null); });
    c.onclick = function (ev) {
      var row = ev.target.closest('.cj-mov'); if (!row) return;
      verCurso(D.cursos.filter(function (x) { return x.id === row.dataset.id; })[0]);
    };
    if (pre.nuevo) formCurso(null);
  }
  function verCurso(cu) {
    var dato = function (a, b) { return b ? '<div><span>' + a + '</span><b>' + esc(b) + '</b></div>' : ''; };
    abrirHojaC(esc(cu.nombre), '<div class="cj-dat">' + dato('Profesor', cu.profesorNombre || 'Sin profesor') + dato('Horario', cu.horario) + dato('Próxima clase', cu.proxima || (cu.frecuencia === 'Quincenal' ? 'Falta la fecha de la primera clase' : '')) +
      dato('Alumnos', cu.inscriptos + (cu.cupo ? ' de ' + cu.cupo + ' lugares' : '')) + dato('Cuota socios', cu.precioSocioTxt) + dato('Cuota no socios', cu.precioNoSocioTxt) + dato('En la app de los socios', cu.activo ? (cu.ofrecer ? 'Se ofrece' : 'No se ofrece') : 'Curso inactivo') + '</div>' +
      '<button type="button" class="btn" data-c="al">Ver sus alumnos y pagos</button>' + (jefe() ? '<div class="fila2"><button type="button" class="btn sec" data-c="ed">✏️ Editar</button>' +
      (cu.activo ? '<button type="button" class="btn sec" data-c="of">' + (cu.ofrecer ? 'Dejar de ofrecer' : 'Ofrecer a los socios') + '</button>' : '') + '</div>' +
      (!window.tiene || window.tiene('borrar') ? '<button type="button" class="btn peligro" data-c="bor">🗑️ ' + (cu.activo ? 'Quitar el curso' : 'Borrar el curso') + '</button>' : '') : ''), function (ev) {
      var a = ev.target.dataset.c; if (!a) return;
      if (a === 'al') { filtroCurso = cu.id; cerrarHojaC(); abrirClases('alumnos'); }
      else if (a === 'ed') formCurso(cu);
      else if (a === 'of') {
        api('adminOfrecerCurso', token, cu.id, !cu.ofrecer).then(function () { cerrarHojaC(); toast(cu.ofrecer ? 'Ya no se ofrece' : 'Ahora los socios lo ven en su app'); abrirClases('cursos'); })
          .catch(function (e) { toast(msg(e)); if (/precio/.test(msg(e))) formCurso(cu); });
      } else if (a === 'bor') {
        preguntar({ borrar: true, txt: 'Vas a quitar <b>' + esc(cu.titulo) + '</b>. Si tiene o tuvo alumnos queda inactivo, con su historial. Si nunca tuvo, se borra.', si: 'Sí, quitar' })
          .then(function () { return api('adminBorrarCurso', token, cu.id); }).then(function (r) { cerrarHojaC(); toast(r.desactivado ? 'Curso desactivado' : 'Curso borrado'); abrirClases('cursos'); }).catch(function (e) { toast(msg(e)); });
      }
    });
  }

  function formCurso(cu) {
    cu = cu || { frecuencia: 'Semanal', desde: '18:00', hasta: '19:00', activo: true, ofrecer: false };
    var profes = D.profes.filter(function (p) { return p.activo || p.id === cu.profesor; });
    var f = abrirHojaC(cu.id ? 'Editar curso' : 'Nuevo curso',
      '<div class="fila2"><div><label>Nombre / nivel</label><input id="cuNom" list="cuNoms" maxlength="60" value="' + esc(cu.nombre || '') + '" placeholder="Ej.: Intermedios"><datalist id="cuNoms"><option>Iniciales</option><option>Intermedios</option><option>Avanzados</option><option>Adultos</option><option>Infantiles</option></datalist></div>' +
      '<div><label>Profesor</label><select id="cuProf"><option value="">Elegí…</option>' + opciones(profes.map(function (p) { return { v: p.id, t: p.nombre }; }), cu.profesor) + '</select></div></div>' +
      '<div class="fila2"><div><label>Día</label><select id="cuDia"><option value="">Elegí…</option>' + opciones(D.dias, cu.dia) + '</select></div>' +
      '<div><label>Frecuencia</label><select id="cuFrec">' + opciones([{ v: 'Semanal', t: 'Todas las semanas' }, { v: 'Quincenal', t: 'Una semana sí, una no' }], cu.frecuencia) + '</select></div></div>' +
      '<div id="cuIniB" class="' + (cu.frecuencia === 'Quincenal' ? '' : 'oculto') + '"><label>Fecha de una clase (para calcular las semanas que toca)</label><input id="cuIni" type="date" value="' + esc(cu.inicio || '') + '"></div>' +
      '<div class="fila2"><div><label>Desde</label><input id="cuDesde" type="time" value="' + esc(cu.desde || '') + '"></div><div><label>Hasta</label><input id="cuHasta" type="time" value="' + esc(cu.hasta || '') + '"></div></div>' +
      '<div class="fila2"><div><label>Cuota mensual socios</label><input id="cuPS" type="number" min="0" step="100" value="' + (cu.precioSocio || '') + '"></div><div><label>Cuota mensual no socios</label><input id="cuPN" type="number" min="0" step="100" value="' + (cu.precioNoSocio || '') + '"></div></div>' +
      '<div class="fila2"><div><label>Cupo (vacío = sin límite)</label><input id="cuCupo" type="number" min="0" step="1" value="' + (cu.cupo || '') + '"></div><div></div></div>' +
      '<label>Descripción para los socios (opcional)</label><input id="cuDesc" maxlength="300" value="' + esc(cu.descripcion || '') + '" placeholder="Ej.: para chicos de 8 a 12 años que ya saben mover las piezas">' +
      '<label class="chk"><input type="checkbox" id="cuOf"' + (cu.ofrecer ? ' checked' : '') + '> Ofrecerlo a los socios en la app</label>' +
      '<label class="chk"><input type="checkbox" id="cuPrueba"' + (cu.prueba ? ' checked' : '') + '> Ofrece una clase de prueba gratis</label>' +
      '<label class="chk"><input type="checkbox" id="cuAct"' + (cu.activo !== false ? ' checked' : '') + '> Curso activo (si lo desactivás no se generan cuotas)</label>' +
      '<button class="btn verde" id="cuGuardar" type="button">Guardar</button><div class="error" id="cuErr"></div>');
    f.querySelector('#cuFrec').onchange = function () { f.querySelector('#cuIniB').classList.toggle('oculto', this.value !== 'Quincenal'); };
    f.querySelector('#cuGuardar').onclick = function () {
      var b = this; f.querySelector('#cuErr').textContent = ''; ocupado(b, true, 'Guardando…');
      api('adminGuardarCurso', token, { id: cu.id, nombre: $q('#cuNom').value, profesor: $q('#cuProf').value, dia: $q('#cuDia').value, frecuencia: $q('#cuFrec').value,
        inicio: $q('#cuIni').value, desde: $q('#cuDesde').value, hasta: $q('#cuHasta').value, precioSocio: $q('#cuPS').value, precioNoSocio: $q('#cuPN').value,
        cupo: $q('#cuCupo').value, descripcion: $q('#cuDesc').value, ofrecer: $q('#cuOf').checked, activo: $q('#cuAct').checked, prueba: $q('#cuPrueba').checked })
        .then(function () { cerrarHojaC(); toast('Curso guardado'); abrirClases('cursos'); })
        .catch(function (e) { f.querySelector('#cuErr').textContent = msg(e); }).then(function () { ocupado(b, false); });
    };
  }

  /* ================= Pedidos y clases de prueba ================= */
  function vPedidos() {
    var de = function (t) { return D.pedidos.filter(function (p) { return p.tipo === t; }); };
    var item = function (p) {
      return filaH(p.id, p.tipo === 'Pedido' ? '✍️' : '🎁', esc(p.nombre), '<span>' + esc(p.curso) + '<br>' + (p.tipo === 'PruebaAgendada' ? 'Prueba el ' + esc(p.fechaPrueba.slice(0, 5)) : 'Pidió el ' + esc(p.fecha)) + (p.nro ? ' · socio Nº ' + esc(p.nro) : ' · no socio') + '</span>' +
        '<span class="cl-tags">' + (!p.alDia ? '<i class="gs-tag mal">debe ' + esc(p.deudaTxt) + ' de cuota social</i>' : '') + (p.lleno && p.tipo === 'Pedido' ? '<i class="gs-tag av">cupo lleno ' + esc(p.cupoTxt) + '</i>' : '') + '</span>');
    };
    var bloque = function (tit, l) { return l.length ? '<div class="cj-dia">' + tit + '</div>' + l.map(item).join('') : ''; };
    var c = cuerpo('vClases', bloque('Quieren anotarse', de('Pedido')) + bloque('Piden una clase de prueba', de('Prueba')) + bloque('Pruebas agendadas: ¿se anotaron?', de('PruebaAgendada')) || '<div class="cj-vac">No hay pedidos pendientes 👌</div>');
    c.onclick = function (ev) {
      var row = ev.target.closest('.cj-mov'); if (!row) return;
      verPedido(D.pedidos.filter(function (x) { return x.id === row.dataset.id; })[0], function () { cerrarHojaC(); abrirClases('pedidos'); });
    };
  }
  function verPedido(p, luego) {
    var dato = function (a, b) { return b ? '<div><span>' + a + '</span><b>' + esc(b) + '</b></div>' : ''; };
    var b = function (a, t, cl) { return '<button type="button" class="btn ' + (cl || '') + '" data-p="' + a + '">' + t + '</button>'; };
    abrirHojaC(esc(p.nombre), '<div class="cj-dat">' + dato('Curso', p.curso) + dato('Horario', p.horario) + dato('Pidió el', p.fecha) + dato('Clase de prueba', p.fechaPrueba) + dato('Socio', p.nro ? 'Nº ' + p.nro : 'No es socio') + dato('Teléfono', p.telefono) + dato('Cuota social', p.alDia === false ? 'Debe ' + p.deudaTxt : '') + dato('Comentario', p.comentario) + '</div>' +
      (p.tipo === 'Pedido' ? b('si', 'Anotar en el curso', 'verde') + b('no', 'Rechazar', 'peligro') : p.tipo === 'Prueba' ? b('ag', 'Agendar la clase de prueba', 'verde') + b('no', 'Rechazar', 'peligro') :
        b('quedo', 'Se anotó en el curso', 'verde') + '<div class="fila2">' + b('ag', 'Cambiar fecha', 'sec') + b('nosiguio', 'No siguió', 'sec') + '</div>'), function (ev) {
      var a = ev.target.dataset.p; if (!a) return;
      if (a === 'si' || a === 'no') resolverPedido(p, a === 'si', luego); else if (a === 'ag') agendarPrueba(p, luego); else resultadoPrueba(p, a === 'quedo', luego);
    });
  }
  function agendarPrueba(p, luego) {
    modal('<p><b>Clase de prueba de ' + esc(p.nombre) + '</b><br><span class="muted">' + esc(p.curso) + ' · ' + esc(p.horario) + '</span></p><label>Día</label><input type="date" id="peFecha" value="' + esc(p.fechaPruebaIso || p.proximaIso || '') + '">' +
      '<p class="muted">Le avisamos al celular el día y la hora.</p>',
      [{ txt: 'Cancelar', clase: 'sec' }, { txt: 'Agendar', clase: 'si', fn: function () {
        api('adminAgendarPrueba', token, p.id, document.getElementById('peFecha').value).then(function () { toast('Clase de prueba agendada'); luego(); }).catch(function (e) { toast(msg(e)); });
      } }]);
  }
  function resultadoPrueba(p, seQueda, luego) {
    if (seQueda) modal('<p><b>' + esc(p.nombre) + ' se anota en ' + esc(p.curso) + '</b></p><label class="chk"><input type="checkbox" id="peCob" checked> Cobrarle la cuota de este mes</label>',
      [{ txt: 'Cancelar', clase: 'sec' }, { txt: 'Anotar', clase: 'si', fn: function () {
        api('adminResultadoPrueba', token, p.id, true, document.getElementById('peCob').checked).then(function () { toast('Alumno inscripto'); luego(); }).catch(function (e) { toast(msg(e)); });
      } }]);
    else confirmar('¿' + esc(p.nombre) + ' no siguió después de la clase de prueba?', 'No siguió', function () {
      api('adminResultadoPrueba', token, p.id, false).then(function () { toast('Listo'); luego(); }).catch(function (e) { toast(msg(e)); });
    });
  }
  function resolverPedido(p, aprobar, luego) {
    if (aprobar) {
      modal('<p><b>Anotar a ' + esc(p.nombre) + ' en ' + esc(p.curso) + '</b></p>' + (p.lleno ? '<p class="error">Ojo: el cupo ya está completo (' + esc(p.cupoTxt || '') + ').</p>' : '') +
        '<label class="chk"><input type="checkbox" id="peCobrar" checked> Cobrarle la cuota de este mes</label><p class="muted">Le avisamos al celular que quedó anotado/a.</p>',
        [{ txt: 'Cancelar', clase: 'sec' }, { txt: 'Aprobar', clase: 'si', fn: function () {
          api('adminResolverPedido', token, p.id, true, document.getElementById('peCobrar').checked).then(function () { toast('Inscripción aprobada'); luego(); }).catch(function (e) { toast(msg(e)); });
        } }]);
    } else {
      modal('<p><b>¿Rechazar el pedido de ' + esc(p.nombre) + '?</b></p><label>Motivo (le llega al socio)</label><input id="peMot" maxlength="200" placeholder="Ej.: el curso está completo, te avisamos si se libera un lugar">',
        [{ txt: 'Cancelar', clase: 'sec' }, { txt: 'Rechazar', clase: 'peligro', fn: function () {
          api('adminResolverPedido', token, p.id, false, false, document.getElementById('peMot').value).then(function () { toast('Pedido rechazado'); luego(); }).catch(function (e) { toast(msg(e)); });
        } }]);
    }
  }

  /* ================= Alumnos y pagos ================= */
  var ultimaLista = null, E = null;   // E: alumnos elegidos, o null
  var MESN = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  function mesTxt(p) { return MESN[Number(p.slice(5, 7)) - 1] + ' ' + p.slice(0, 4); }
  function mesMas(p, n) { var d = new Date(Number(p.slice(0, 4)), Number(p.slice(5, 7)) - 1 + n, 1); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); }
  function vAlumnos() {
    if (!filtroMes) filtroMes = D.periodoActual;
    var cs = D.cursos.filter(function (c) { return c.activo || c.inscriptos; });
    if (filtroCurso && !cs.some(function (c) { return c.id === filtroCurso; })) filtroCurso = '';
    var c = cuerpo('vClases', '<div class="cj-mes"><button type="button" data-m="-1" aria-label="Mes anterior">‹</button><label><span id="alMesT"></span><small>Tocá para elegir otro mes</small><input type="month" id="alMes" aria-label="Elegir mes"></label><button type="button" data-m="1" aria-label="Mes siguiente">›</button></div>' +
      (cs.length > 1 ? '<div class="chips" id="alCursos" style="padding-top:0;margin-bottom:10px"><button type="button" class="chip" data-cu="">Todos</button>' + cs.map(function (x) { return '<button type="button" class="chip" data-cu="' + esc(x.id) + '">' + esc(x.nombre) + (x.dia ? ' · ' + esc(x.dia.slice(0, 3)) : '') + '</button>'; }).join('') + '</div>' : '') +
      '<div id="alRes"></div>');
    if (D.cursos.some(function (x) { return x.activo; })) pie('＋ Anotar alumno', function () { anotar(filtroCurso); }, jefe() ? 'Generar cuotas' : '', generar);
    c.onclick = function (ev) {
      var t = ev.target.closest('[data-m],[data-cu],[data-al],[data-a]'); if (!t) return;
      if (t.dataset.m) { filtroMes = mesMas(filtroMes, Number(t.dataset.m)); cargarLista(); }
      else if (t.dataset.cu !== undefined) { filtroCurso = t.dataset.cu; cargarLista(); }
      else if (t.dataset.a === 'imprimir') { if (ultimaLista) imprimir(ultimaLista); }
      else if (t.dataset.a === 'elegir') { E = []; pintarAlumnos(); }
      else if (t.dataset.al) {
        if (E) { var i = E.indexOf(t.dataset.al); if (i < 0) E.push(t.dataset.al); else E.splice(i, 1); pintarAlumnos(); return; }
        var a = buscarAlumno(t.dataset.al); if (a) verAlumno(a);
      }
    };
    c.querySelector('#alMes').onchange = function () { filtroMes = this.value || D.periodoActual; cargarLista(); };
    cargarLista();
  }
  function generar() {
    preguntar({ txt: 'Se genera la cuota de <b>' + mesTxt(filtroMes) + '</b> a los alumnos que todavía no la tienen.', si: 'Sí, generar' }).then(function () { return api('adminGenerarCargosClases', token, filtroMes); })
      .then(function (r) { toast(r.creadas ? 'Se generaron ' + cant(r.creadas, 'cuota', 'cuotas') + ' de ' + r.legible : 'Las cuotas de ' + r.legible + ' ya estaban generadas'); cargarLista(); }).catch(function (e) { toast(msg(e)); });
  }
  function buscarAlumno(id) {
    var r = null;
    (ultimaLista ? ultimaLista.cursos : []).forEach(function (c) { c.alumnos.forEach(function (a) { if (a.id === id) { r = a; r._curso = c; } }); });
    return r;
  }
  var pedidoL = 0;
  function cargarLista() {
    var res = document.getElementById('alRes'); if (!res) return;
    var n = ++pedidoL; if (E) { E = null; barraSel(null); }
    document.getElementById('alMesT').textContent = mesTxt(filtroMes); document.getElementById('alMes').value = filtroMes;
    document.querySelectorAll('#alCursos .chip').forEach(function (x) { x.classList.toggle('on', x.dataset.cu === filtroCurso); });
    if (!res.firstChild) res.innerHTML = '<div class="cargando">Cargando…</div>'; else res.style.opacity = .5;
    api('adminAlumnosClases', token, filtroCurso, filtroMes).then(function (L) {
      if (n !== pedidoL) return; res.style.opacity = '';
      if (!filtroCurso) L.cursos = L.cursos.filter(function (c) { return c.alumnos.length; });
      ultimaLista = L; pintarAlumnos();
    }).catch(function (e) { if (n !== pedidoL) return; res.style.opacity = ''; res.innerHTML = '<div class="error">' + esc(msg(e)) + '</div>'; });
  }
  function chipMes(a) {
    return a.mes === 'Prueba' ? '<i class="gs-tag av">clase de prueba ' + esc(a.fechaPrueba.slice(0, 5)) + '</i>' : a.mes === 'Pagada' ? '<i class="gs-tag ok">pagó</i>' : a.mes === 'Avisado' ? '<i class="gs-tag av">avisó que pagó</i>' : a.mes === 'Pendiente' ? '<i class="gs-tag mal">sin pagar</i>' : '<i class="gs-tag">sin cuota este mes</i>';
  }
  function pintarAlumnos() {
    var res = document.getElementById('alRes'), L = ultimaLista; if (!res || !L) return;
    var hay = L.cursos.some(function (c) { return c.alumnos.length; });
    res.innerHTML = '<div class="cj-saldo"><div class="t">Cobrado de ' + esc(L.legible.toLowerCase()) + '</div><div class="v">' + esc(L.totales.cobradoTxt) + '</div><div class="g"><div>Falta cobrar del mes<b>' + esc(L.totales.pendienteTxt) + '</b></div><div>Deuda total<b>' + esc(L.totales.deudaTxt) + '</b></div></div>' +
      (L.porProfesor.length > 1 ? '<div class="a">' + L.porProfesor.map(function (p) { return esc(p.profesor) + ': ' + esc(p.cobradoTxt); }).join(' · ') + '</div>' : '') + '</div>' +
      (hay && !E ? '<div class="cl-acc"><button type="button" class="link" data-a="imprimir">🖨️ Imprimir lista</button><button type="button" class="link" data-a="elegir">Elegir varios</button></div>' : '') +
      L.cursos.map(function (c) {
        return '<div class="cj-dia">' + esc(c.titulo) + ' · ' + c.inscriptos + (c.cupo ? '/' + c.cupo : '') + '<small>' + esc(c.horario) + '</small></div>' + (c.alumnos.map(function (a) {
          return '<button type="button" class="cj-mov" data-al="' + esc(a.id) + '">' + (E ? '<span class="tilde' + (E.indexOf(a.id) >= 0 ? ' on' : '') + '"></span>' : '') + '<span class="i"><b>' + esc(a.nombre) + '</b><span>' + (a.socio ? 'Socio Nº ' + esc(a.nro) : 'No socio') + ' · ' + esc(a.precioTxt) + '</span><span class="cl-tags">' + chipMes(a) + (a.estado === 'Baja' ? '<i class="gs-tag">de baja</i>' : '') + (a.lichess ? '<i class="gs-tag ok">♟️ comparte partidas</i>' : '') + '</span></span>' +
            (a.deuda ? '<span class="cl-n mal"><b>' + esc(a.deudaTxt) + '</b>debe</span>' : '') + (E ? '' : '<span class="f">›</span>') + '</button>';
        }).join('') || '<div class="muted" style="padding:4px">Sin alumnos.</div>');
      }).join('') + (L.cursos.length ? '' : '<div class="cj-vac">No hay alumnos anotados.</div>');
    if (E) barraAlumnos();
  }
  function dejarDeElegir() { if (!E) return; E = null; barraSel(null); pintarAlumnos(); }
  function barraAlumnos() {
    var sel = E.map(buscarAlumno).filter(Boolean);
    barraSel({ n: E.length, uno: 'alumno elegido', varios: 'alumnos elegidos', salir: dejarDeElegir,
      todos: function () { E = []; ultimaLista.cursos.forEach(function (c) { c.alumnos.forEach(function (a) { E.push(a.id); }); }); pintarAlumnos(); },
      acciones: [{ txt: '💵 Cobrar', clase: 'verde', fn: function () { cobrarVarios(sel); } }, { txt: 'Dar de baja', clase: 'peligro', fn: function () { bajaVarios(sel); } }] });
  }
  function cobrarVarios(l) {
    var con = l.filter(function (a) { return a.pendientes.length; });
    if (!con.length) { toast('Los que elegiste no deben nada'); return; }
    var suma = function (todo) { return con.reduce(function (t, a) { return t + (todo ? a.deuda : (a.pendientes.filter(function (p) { return p.periodo === filtroMes; })[0] || { monto: 0 }).monto); }, 0); };
    var mes = suma(false);
    modal('<h3 style="margin-top:0">Cobrar a ' + cant(con.length, 'alumno', 'alumnos') + '</h3><label class="chk"><input type="radio" name="cvQ" value="mes"' + (mes ? ' checked' : ' disabled') + '> Solo ' + mesTxt(filtroMes) + ' (' + plata(mes) + ')</label><label class="chk"><input type="radio" name="cvQ" value="todo"' + (mes ? '' : ' checked') + '> Todo lo que deben (' + plata(suma(true)) + ')</label>' +
      '<label>¿Cómo pagaron?</label><select id="cvM">' + opciones(MEDIOS) + '</select><label>Fecha</label><input type="date" id="cvF" value="' + hoyIso() + '">',
      [{ txt: 'Cancelar', clase: 'sec' }, { txt: 'Registrar pagos', clase: 'verde', fn: function () {
        var todo = document.querySelector('input[name=cvQ]:checked').value === 'todo', m = document.getElementById('cvM').value, f = document.getElementById('cvF').value;
        var args = con.map(function (a) { return a.pendientes.filter(function (p) { return todo || p.periodo === filtroMes; }).map(function (p) { return p.id; }); }).filter(function (x) { return x.length; }).map(function (ids) { return [ids, m, f]; });
        toast('Registrando…'); api('adminLote', token, 'adminPagoClase', args).then(function (r) { dejarDeElegir(); contarLote(r, 'pago registrado', 'pagos registrados'); cargarLista(); }).catch(function (e) { toast(msg(e)); });
      } }]);
  }
  function bajaVarios(l) {
    l = l.filter(function (a) { return a.estado === 'Inscripto'; }); if (!l.length) { toast('Ya están de baja o en clase de prueba'); return; }
    preguntar({ borrar: true, txt: 'Vas a dar de baja a <b>' + cant(l.length, 'alumno', 'alumnos') + '</b>. Lo que deben queda como deuda.', si: 'Sí, dar de baja' })
      .then(function () { toast('Guardando…'); return api('adminLote', token, 'adminBajaAlumno', l.map(function (a) { return [a.id, false]; })); })
      .then(function (r) { dejarDeElegir(); contarLote(r, 'alumno dado de baja', 'alumnos dados de baja'); cargarLista(); }).catch(function (e) { toast(msg(e)); });
  }
  function verAlumno(a) {
    var dato = function (x, b) { return b ? '<div><span>' + x + '</span><b>' + b + '</b></div>' : ''; }, borra = !window.tiene || window.tiene('borrar');
    var linea = function (p, txt, bot) { return '<div class="cl-cuo"><span><b>' + esc(p.legible) + '</b> · ' + esc(p.montoTxt) + '<small>' + txt + '</small></span>' + (borra ? bot : '') + '</div>'; };
    var wa = telWhatsApp(a.telefono);
    abrirHojaC(esc(a.nombre), '<div class="cj-dat">' + dato('Curso', esc(a._curso.titulo)) + dato('Es', a.socio ? 'Socio Nº ' + esc(a.nro) : 'No socio') + dato('Paga', esc(a.precioTxt)) + dato('Teléfono', a.telefono ? (wa ? '<a href="https://wa.me/' + wa + '" target="_blank" rel="noopener">' + esc(a.telefono) + '</a>' : esc(a.telefono)) : '') + dato('Nota', esc(a.comentario)) + '</div>' +
      (a.lichess ? '<button type="button" class="btn sec" data-v="part">♟️ Ver sus partidas</button>' : '') +
      (a.pendientes.length ? '<div class="cj-dia">Debe ' + esc(a.deudaTxt) + '</div>' + a.pendientes.map(function (p) { return linea(p, p.avisado ? 'Avisó que pagó' : 'Sin pagar', '<button type="button" class="mini" data-anu="' + esc(p.id) + '">anular</button>'); }).join('') : '') +
      ((a.pagadas || []).length ? '<div class="cj-dia">Pagó</div>' + a.pagadas.map(function (p) { return linea(p, esc(p.pago), '<button type="button" class="mini" data-des="' + esc(p.id) + '">deshacer pago</button>'); }).join('') : '') +
      (a.pendientes.length ? '<button type="button" class="btn verde" data-v="pagar">Cobrar</button>' : '') + (a.estado === 'PruebaAgendada' ? '<p class="muted">Está en clase de prueba. Cuando venga, marcá en Pedidos si se anotó.</p>' : '<div class="fila2"><button type="button" class="btn sec" data-v="ed">✏️ Editar</button>' + (a.estado === 'Inscripto' ? '<button type="button" class="btn peligro" data-v="baja">Dar de baja</button>' : '') + '</div>'), function (ev) {
      var d = ev.target.dataset, luego = function (t) { cerrarHojaC(); toast(t); cargarLista(); }, mal = function (e) { toast(msg(e)); };
      if (d.v === 'part') verPartidas(a);
      else if (d.v === 'pagar') { cerrarHojaC(); pagar(a); }
      else if (d.v === 'ed') { cerrarHojaC(); masAlumno(a); }
      else if (d.v === 'baja') modal('<h3 style="margin-top:0">¿Dar de baja a ' + esc(a.nombre) + '?</h3><p>Deja de estar en ' + esc(a._curso.titulo) + ' y no se le generan más cuotas.</p>' + (a.pendientes.length && borra ? '<label class="chk"><input type="checkbox" id="bjA"> Además, perdonarle lo que debe (' + esc(a.deudaTxt) + ')</label>' : ''),
        [{ txt: 'Cancelar', clase: 'sec' }, { txt: 'Dar de baja', clase: 'peligro', fn: function () { var q = document.getElementById('bjA'); api('adminBajaAlumno', token, a.id, !!(q && q.checked)).then(function () { luego('Alumno dado de baja'); }).catch(mal); } }]);
      else if (d.anu) preguntar({ borrar: true, txt: 'La cuota deja de figurar como deuda de <b>' + esc(a.nombre) + '</b>.', si: 'Sí, anular' }).then(function () { return api('adminAnularCargoClase', token, d.anu); }).then(function () { luego('Cuota anulada'); }).catch(mal);
      else if (d.des) preguntar({ borrar: true, txt: 'La cuota vuelve a quedar <b>sin pagar</b> y sale de la caja. Usalo si el pago se cargó por error.', si: 'Sí, deshacer' }).then(function () { return api('adminDeshacerPagoClase', token, [d.des]); }).then(function () { luego('Pago deshecho'); }).catch(mal);
    });
  }
  function verPartidas(a) {
    cerrarHojaC(); abrirHojaC('Partidas de ' + esc(a.nombre), '<div id="alPart"></div><button type="button" class="btn sec" data-v="vol">‹ Volver a la ficha</button>', function (ev) { if (ev.target.dataset.v === 'vol') { cerrarHojaC(); verAlumno(a); } });
    PartidasLichess(document.getElementById('alPart'), a.lichess, { nombre: a.nombre });
  }
  function pagar(a) {
    modal('<p><b>Cobrar a ' + esc(a.nombre) + '</b></p>' + a.pendientes.map(function (p) {
      return '<label class="chk"><input type="checkbox" class="pgSel" value="' + esc(p.id) + '" data-m="' + p.monto + '" checked> ' + esc(p.legible) + ' — ' + esc(p.montoTxt) + (p.avisado ? ' (avisó que pagó)' : '') + '</label>';
    }).join('') + '<label>Medio</label><select id="pgMedio">' + opciones(MEDIOS) + '</select><label>Fecha</label><input type="date" id="pgFecha" value="' + hoyIso() + '">',
      [{ txt: 'Cancelar', clase: 'sec' }, { txt: 'Registrar pago', clase: 'si', fn: function () {
        var ids = Array.prototype.map.call(document.querySelectorAll('.pgSel:checked'), function (i) { return i.value; });
        if (!ids.length) { toast('No elegiste ninguna cuota'); return; }
        api('adminPagoClase', token, ids, document.getElementById('pgMedio').value, document.getElementById('pgFecha').value)
          .then(function (r) { toast('Pago registrado: ' + r.total); cargarLista(); }).catch(function (e) { toast(msg(e)); });
      } }]);
  }
  function masAlumno(a) {
    modal('<p><b>' + esc(a.nombre) + '</b> <span class="muted">' + (a.socio ? 'socio Nº ' + esc(a.nro) : 'no socio') + ' · ' + esc(a._curso.titulo) + '</span></p>' +
      (a.socio ? '' : '<label>Nombre</label><input id="maNom" value="' + esc(a.nombre) + '"><div class="fila2"><div><label>Teléfono</label><input id="maTel" value="' + esc(a.telefono) + '"></div><div><label>Email</label><input id="maMail" value="' + esc(a.email) + '"></div></div>') +
      '<label>Cuota especial (vacío = la del curso; 0 = becado)</label><input id="maPre" type="number" min="0" step="100" value="' + esc(a.precio) + '">' +
      '<label>Nota</label><input id="maCom" maxlength="200" value="' + esc(a.comentario) + '">' +
      '',
      [{ txt: 'Cancelar', clase: 'sec' }, { txt: 'Guardar', clase: 'si', fn: function () {
        var d = { precio: document.getElementById('maPre').value, comentario: document.getElementById('maCom').value };
        if (!a.socio) { d.nombre = document.getElementById('maNom').value; d.telefono = document.getElementById('maTel').value; d.email = document.getElementById('maMail').value; }
        var p = api('adminEditarAlumno', token, a.id, d);
        p.then(function () { toast('Guardado'); cargarLista(); }).catch(function (e) { toast(msg(e)); });
      } }]);
  }
  function anotar(idCurso) {
    var cursos = D.cursos.filter(function (c) { return c.activo; });
    modal('<p><b>Anotar alumno</b></p><label>Curso</label><select id="caCur">' + opciones(cursos.map(function (c) { return { v: c.id, t: c.nombre + ' — ' + (c.profesorNombre || '') + ' (' + c.dia + ')' }; }), idCurso) + '</select>' +
      '<div class="radio-fila"><label><input type="radio" name="caTipo" value="s" checked> Socio</label><label><input type="radio" name="caTipo" value="n"> No socio</label></div>' +
      '<div id="caSoc"><input id="caBus" placeholder="Buscar socio por nombre o Nº"><div class="sel-res oculto" id="caRes"></div><div class="muted" id="caElegido"></div></div>' +
      '<div id="caNo" class="oculto"><label>Nombre y apellido</label><input id="caNom" maxlength="80"><div class="fila2"><div><label>Teléfono</label><input id="caTel" inputmode="tel"></div><div><label>Email</label><input id="caMail" type="email"></div></div></div>' +
      '<label>¿Qué hace?</label><div class="radio-fila"><label><input type="radio" name="caModo" value="i" checked> Se inscribe</label><label><input type="radio" name="caModo" value="p"> Clase de prueba gratis</label></div>' +
      '<div id="caIns"><label>Cuota especial (opcional; 0 = becado)</label><input id="caPre" type="number" min="0" step="100">' +
      '<label class="chk"><input type="checkbox" id="caCob" checked> Cobrarle la cuota de este mes</label></div>' +
      '<div id="caPru" class="oculto"><label>Día de la clase de prueba</label><input type="date" id="caFP"></div><div class="error" id="caErr"></div>',
      [{ txt: 'Cancelar', clase: 'sec' }, { txt: 'Anotar', clase: 'si', fn: function () {
        var no = document.querySelector('input[name=caTipo]:checked').value === 'n';
        var d = no ? { nombre: document.getElementById('caNom').value, telefono: document.getElementById('caTel').value, email: document.getElementById('caMail').value } : { nro: elegido };
        d.precio = document.getElementById('caPre').value;
        if (document.querySelector('input[name=caModo]:checked').value === 'p') { d.prueba = true; d.fechaPrueba = document.getElementById('caFP').value; }
        if (!no && !elegido) { toast('Elegí el socio'); return; }
        api('adminAltaAlumno', token, document.getElementById('caCur').value, d, document.getElementById('caCob').checked)
          .then(function (r) { toast(r.prueba ? 'Clase de prueba agendada' : 'Alumno anotado' + (r.cargos ? ' (con la cuota de este mes)' : '')); cargarLista(); }).catch(function (e) { toast(msg(e)); });
      } }]);
    var elegido = '';
    var fechaDe = function () { var cu = D.cursos.filter(function (x) { return x.id === document.getElementById('caCur').value; })[0]; document.getElementById('caFP').value = cu ? (cu.proximaIso || '') : ''; };
    fechaDe(); document.getElementById('caCur').onchange = fechaDe;
    document.querySelectorAll('input[name=caModo]').forEach(function (r) { r.onchange = function () { var pr = this.value === 'p'; document.getElementById('caIns').classList.toggle('oculto', pr); document.getElementById('caPru').classList.toggle('oculto', !pr); }; });
    document.querySelectorAll('input[name=caTipo]').forEach(function (r) { r.onchange = function () { var no = this.value === 'n'; document.getElementById('caSoc').classList.toggle('oculto', no); document.getElementById('caNo').classList.toggle('oculto', !no); }; });
    document.getElementById('caBus').oninput = function () {
      var q = sinAcentos(this.value.trim()), res = document.getElementById('caRes');
      if (!q) { res.classList.add('oculto'); return; }
      var m = (/^\d+$/.test(q) ? D.socios.filter(function (s) { return s.nro === q; }) : filtrarTexto(D.socios, q, function (s) { return s.nombre; })).slice(0, 8);
      res.innerHTML = m.length ? m.map(function (s) { return '<div data-nro="' + esc(s.nro) + '">' + esc(s.nombre) + ' <span class="muted">Nº ' + esc(s.nro) + '</span></div>'; }).join('') : '<div class="muted">Sin resultados</div>';
      res.classList.remove('oculto');
    };
    document.getElementById('caRes').onclick = function (ev) {
      var r = ev.target.closest('[data-nro]'); if (!r) return;
      elegido = r.dataset.nro; this.classList.add('oculto');
      document.getElementById('caBus').value = ''; document.getElementById('caElegido').innerHTML = 'Elegido: <b>' + esc(r.textContent) + '</b>';
    };
  }
  function imprimir(L) {
    var w = window.open('', '_blank');
    if (!w) { toast('El navegador bloqueó la ventana: permití las ventanas emergentes.'); return; }
    var h = '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Clases ' + esc(L.legible) + '</title><style>' +
      'body{font-family:Arial,sans-serif;color:#1d1d1b;margin:24px;font-size:12px} h1{font-size:18px;margin:0} .sub{color:#666;margin:2px 0 14px}' +
      'h2{font-size:14px;margin:18px 0 4px;page-break-after:avoid} .h{color:#666;margin-bottom:6px} table{width:100%;border-collapse:collapse;page-break-inside:auto} tr{page-break-inside:avoid}' +
      'th,td{border:1px solid #bbb;padding:4px 6px;text-align:left} th{background:#f0ede6;font-size:11px} td.n{text-align:right} td.a{width:22px} .mal{color:#b3261e;font-weight:bold} .ok{color:#2e7d4f}' +
      '.tot{margin-top:14px;font-size:12px} @media print{body{margin:10mm} .np{display:none}}</style></head><body>' +
      '<button class="np" onclick="print()" style="float:right;padding:8px 14px">Imprimir</button><h1>' + esc(L.club) + ' — Clases</h1><div class="sub">' + esc(L.legible) + ' · impreso el ' + new Date().toLocaleDateString('es-AR') + '</div>';
    L.cursos.forEach(function (c) {
      h += '<h2>' + esc(c.titulo) + '</h2><div class="h">' + esc(c.horario) + ' · ' + c.inscriptos + ' alumnos · cobrado ' + esc(c.cobradoTxt) + ' · pendiente ' + esc(c.pendienteTxt) + '</div>' +
        '<table><tr><th>#</th><th>Alumno</th><th>Socio</th><th>Teléfono</th><th>' + esc(L.legible) + '</th><th>Debe</th><th colspan="5">Asistencia</th></tr>' +
        (c.alumnos.length ? c.alumnos.map(function (a, i) {
          return '<tr><td>' + (i + 1) + '</td><td>' + esc(a.nombre) + (a.estado === 'Baja' ? ' (baja)' : '') + '</td><td>' + (a.socio ? 'Nº ' + esc(a.nro) : 'No') + '</td><td>' + esc(a.telefono) + '</td>' +
            '<td class="' + (a.mes === 'Pagada' ? 'ok' : a.mes === 'Pendiente' ? 'mal' : '') + '">' + esc(a.mes === 'Pagada' ? 'Pagada' : a.mes === 'Avisado' ? 'Avisó pago' : a.mes === 'Pendiente' ? 'Debe ' + a.mesMonto : a.mes === 'Prueba' ? 'Prueba ' + a.fechaPrueba.slice(0, 5) : '—') + '</td>' +
            '<td class="n' + (a.deuda ? ' mal' : '') + '">' + esc(a.deudaTxt) + '</td><td class="a"></td><td class="a"></td><td class="a"></td><td class="a"></td><td class="a"></td></tr>';
        }).join('') : '<tr><td colspan="11">Sin alumnos</td></tr>') + '</table>';
    });
    h += '<div class="tot"><b>Total ' + esc(L.legible) + ':</b> ' + L.totales.inscriptos + ' alumnos · cobrado ' + esc(L.totales.cobradoTxt) + ' · pendiente ' + esc(L.totales.pendienteTxt) + ' · deuda total ' + esc(L.totales.deudaTxt) +
      (L.porProfesor.length ? '<br>' + L.porProfesor.map(function (p) { return esc(p.profesor) + ': ' + esc(p.cobradoTxt); }).join(' · ') : '') + '</div></body></html>';
    w.document.open(); w.document.write(h); w.document.close();
    setTimeout(function () { try { w.focus(); w.print(); } catch (e) { /* el usuario imprime con el botón */ } }, 400);
  }

  /* ================= Profesores ================= */
  function vProfes() {
    var act = D.profes.filter(function (p) { return p.activo; }), inact = D.profes.filter(function (p) { return !p.activo; });
    var item = function (p) { return filaH(p.id, '🧑‍🏫', esc(p.nombre), '<span>' + ([p.telefono, p.email].filter(Boolean).map(esc).join(' · ') || 'Sin datos de contacto') + '</span>', '<span class="cl-n"><b>' + p.cursos + '</b>' + (p.cursos === 1 ? 'curso' : 'cursos') + '</span>'); };
    var c = cuerpo('vClases', (act.map(item).join('') || '<div class="cj-vac">Todavía no hay profesores.</div>') +
      (inact.length ? '<details style="margin-top:12px"><summary class="muted" style="cursor:pointer;padding:6px 4px">Inactivos (' + inact.length + ')</summary>' + inact.map(item).join('') + '</details>' : ''));
    if (jefe()) pie('＋ Nuevo profesor', function () { formProfe({}); });
    c.onclick = function (ev) { var row = ev.target.closest('.cj-mov'); if (row && jefe()) formProfe(D.profes.filter(function (x) { return x.id === row.dataset.id; })[0]); };
  }
  function formProfe(p) {
    abrirHojaC(p.id ? esc(p.nombre) : 'Nuevo profesor', '<label>Nombre</label><input id="prNom" maxlength="60" value="' + esc(p.nombre || '') + '"><div class="fila2"><div><label>Teléfono</label><input id="prTel" inputmode="tel" value="' + esc(p.telefono || '') + '"></div><div><label>Mail</label><input id="prMail" type="email" value="' + esc(p.email || '') + '"></div></div>' +
      '<label>Notas (opcional)</label><input id="prNotas" maxlength="200" value="' + esc(p.notas || '') + '"><button class="btn verde" data-r="ok" type="button">' + (p.id && !p.activo ? 'Guardar y reactivar' : 'Guardar') + '</button>' +
      (p.id && p.activo && (!window.tiene || window.tiene('borrar')) ? '<button class="btn peligro" data-r="bor" type="button">🗑️ Quitar</button>' : '') + '<div class="error" id="prErr"></div>', function (ev) {
      var b = ev.target, a = b.dataset.r, er = function (e) { var x = document.getElementById('prErr'); if (x) x.textContent = msg(e); };
      if (a === 'ok') {
        er(''); ocupado(b, true, 'Guardando…');
        api('adminGuardarProfesor', token, { id: p.id || null, nombre: $q('#prNom').value, telefono: $q('#prTel').value, email: $q('#prMail').value, notas: $q('#prNotas').value, activo: true })
          .then(function () { cerrarHojaC(); toast('Profesor guardado'); abrirClases('profes'); }).catch(function (e) { er(e); ocupado(b, false); });
      } else if (a === 'bor') preguntar({ borrar: true, txt: 'Vas a quitar a <b>' + esc(p.nombre) + '</b>. Si tiene cursos queda inactivo; si no, se borra.', si: 'Sí, quitar' }).then(function () { return api('adminBorrarProfesor', token, p.id); })
        .then(function (r) { cerrarHojaC(); toast(r.desactivado ? 'Profesor desactivado' : 'Profesor borrado'); abrirClases('profes'); }).catch(function (e) { toast(msg(e)); });
    });
  }

  window._clases = { verPedido: verPedido, achicarLogo: achicarLogo };

  /* ================= Grupos: cargar varios socios de una vez ================= */
  window.sociosDelGrupo = sociosDelGrupo;
  function sociosDelGrupo(grupo, listo) {
    api('adminSociosDeGrupo', token, grupo).then(function (r) {
      var sel = {}; r.socios.forEach(function (s) { if (s.en) sel[s.nro] = true; });
      modal('<p><b>Socios del grupo "' + esc(r.grupo) + '"</b> <span class="muted" id="gsCuenta"></span></p>' +
        '<input id="gsBus" placeholder="Buscar por nombre o Nº">' +
        '<div class="chips" style="padding-top:8px"><button type="button" class="chip" data-r="fem">+ Todas las mujeres</button><button type="button" class="chip" data-r="masc">+ Todos los hombres</button>' +
        '<button type="button" class="chip" data-r="65">+ 65 años o más</button><button type="button" class="chip" data-r="menor">+ Menores de 18</button><button type="button" class="chip" data-r="nadie">Sacar a todos</button></div>' +
        '<div id="gsLis" style="max-height:46vh;overflow-y:auto;border:1px solid var(--linea);border-radius:10px;margin-top:8px;padding:0 10px"></div>' +
        '<p class="muted">Los descuentos del grupo se aplican en las cuotas que se generen de acá en adelante.</p>',
        [{ txt: 'Cancelar', clase: 'sec' }, { txt: 'Guardar', clase: 'si', fn: function () {
          api('adminSociosGrupo', token, r.grupo, Object.keys(sel)).then(function (x) {
            toast('Grupo actualizado: ' + x.agregados + ' agregado' + (x.agregados === 1 ? '' : 's') + ', ' + x.quitados + ' sacado' + (x.quitados === 1 ? '' : 's'));
            if (listo) listo();
          }).catch(function (e) { toast(msg(e)); });
        } }]);
      var pintar = function () {
        var q = sinAcentos(document.getElementById('gsBus').value.trim());
        document.getElementById('gsLis').innerHTML = (/^\d+$/.test(q) ? r.socios.filter(function (s) { return s.nro === q; }) : filtrarTexto(r.socios, q, function (s) { return s.nombre; })).map(function (s) {
          return '<label class="chk" style="border-top:1px solid var(--linea);margin:0;padding:8px 0"><input type="checkbox" value="' + esc(s.nro) + '"' + (sel[s.nro] ? ' checked' : '') + '> ' + esc(s.nombre) +
            ' <span class="muted">Nº ' + esc(s.nro) + (s.genero ? ' · ' + esc(s.genero) : '') + (s.edad !== null ? ' · ' + s.edad + ' años' : '') + (s.estado !== 'Activo' ? ' · ' + esc(s.estado) : '') + '</span></label>';
        }).join('') || '<div class="muted" style="padding:8px 0">Sin resultados</div>';
        document.getElementById('gsCuenta').textContent = '· ' + Object.keys(sel).length + ' elegidos';
      };
      pintar();
      document.getElementById('gsBus').oninput = pintar;
      document.getElementById('gsLis').onchange = function (ev) { if (ev.target.checked) sel[ev.target.value] = true; else delete sel[ev.target.value]; pintar(); };
      document.querySelector('#modalCaja .chips').onclick = function (ev) {
        var b = ev.target.closest('[data-r]'); if (!b) return;
        var f = { fem: function (s) { return s.genero === 'Femenino'; }, masc: function (s) { return s.genero === 'Masculino'; }, '65': function (s) { return s.edad !== null && s.edad >= 65; }, menor: function (s) { return s.edad !== null && s.edad < 18; } }[b.dataset.r];
        if (b.dataset.r === 'nadie') sel = {}; else r.socios.forEach(function (s) { if (f(s)) sel[s.nro] = true; });
        pintar();
      };
    }).catch(function (e) { toast(msg(e)); });
  }

  /* ================= Beneficios ================= */
  var BEN = [];
  function dtoHtml(t) {
    var m = String(t).match(/^\s*(\d{1,3})\s*%\s*(.*)$/);
    return m ? '<div class="cup-dto"><span class="n">' + m[1] + '</span><span class="p">%</span><span class="t">' + esc(m[2] || 'de descuento') + '</span></div>' : '<div class="cup-dto txt">' + esc(t || '…') + '</div>';
  }
  function cuponHtml(b) {
    var ini = String(b.local || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(function (x) { return x.charAt(0).toUpperCase(); }).join('');
    var links = [b.direccion ? '📍 ' + b.direccion : '', b.instagram ? '@' + String(b.instagram).replace(/^@/, '') : '', b.telefono ? '📞 ' + b.telefono : ''].filter(Boolean).map(esc).join(' &nbsp; ');
    var det = [b.detalle, b.condiciones].filter(Boolean).map(esc).join(' · ');
    return '<div class="cup" style="--c:' + esc(b.color || '#1f3d2b') + '"><div class="cup-main"><div class="cup-top"><div class="cup-logo">' + (b.logo ? '<img src="' + esc(b.logo) + '" alt="">' : '<div class="cup-ini">' + esc(ini) + '</div>') + '</div>' + dtoHtml(b.descuento) + '</div>' +
      '<div class="cup-local">' + esc(b.local || 'Nombre del local') + (b.rubro ? ' <span>· ' + esc(b.rubro) + '</span>' : '') + '</div>' + (det ? '<div class="cup-det">' + det + '</div>' : '') + (links ? '<div class="cup-links">' + links + '</div>' : '') + '</div>' +
      '<div class="cup-stub"><img src="escudo.svg" alt=""><div class="cup-nro">SOCIO Nº 00</div><div class="cup-sello">AL DÍA ✓</div></div></div>';
  }
  function abrirBeneficios() {
    mostrar('vBeneficios');
    cuerpo('vBeneficios', '<div class="muted">Cargando…</div>');
    api('adminBeneficios', token).then(function (l) { BEN = l; pintarBeneficios(); }).catch(function (e) { cuerpo('vBeneficios', '<div class="error">' + esc(msg(e)) + '</div>'); });
  }
  window.abrirBeneficios = abrirBeneficios;
  function pintarBeneficios() {
    var c = cuerpo('vBeneficios', '<div class="card"><div class="cl-head"><h3>Locales adheridos</h3><button class="link" id="bnNuevo" type="button">+ Nuevo</button></div>' +
      (BEN.length ? BEN.map(function (b, i) {
        return '<div class="bn-it" data-id="' + esc(b.id) + '"><div class="bn-ord"><button class="bnUp" type="button"' + (i ? '' : ' disabled') + '>▲</button><button class="bnDn" type="button"' + (i < BEN.length - 1 ? '' : ' disabled') + '>▼</button></div>' +
          '<div class="bn-logo">' + (b.logo ? '<img src="' + esc(b.logo) + '" alt="">' : '<b>' + esc(b.local.charAt(0)) + '</b>') + '</div>' +
          '<div class="tx"><b>' + esc(b.local) + '</b> · ' + esc(b.descuento) + ' <span class="gs-tag ' + (b.estadoTxt === 'Visible' ? 'ok' : b.estadoTxt === 'Vencido' ? 'mal' : '') + '">' + esc(b.estadoTxt.toLowerCase()) + '</span>' +
          '<div class="s">' + esc(b.vigenciaTxt) + (b.detalle ? ' · ' + esc(b.detalle) : '') + '</div>' +
          '<div class="ops" style="display:flex;gap:10px;margin-top:4px"><button class="link bnEd" type="button">Editar</button><button class="link bnAct" type="button">' + (b.activo ? 'Pausar' : 'Activar') + '</button><button class="mini bnBor" type="button">borrar</button></div></div></div>';
      }).join('') : '<div class="muted">Todavía no hay beneficios cargados.</div>') +
      '<p class="muted">El orden de esta lista es el orden en que los ven los socios. Los socios con cuotas vencidas los ven bloqueados.</p></div><div class="card oculto" id="bnForm"></div>');
    c.querySelector('#bnNuevo').onclick = function () { formBeneficio(null); };
    c.onclick = function (ev) {
      var row = ev.target.closest('.bn-it'); if (!row) return;
      var b = BEN.filter(function (x) { return x.id === row.dataset.id; })[0];
      var t = ev.target;
      if (t.classList.contains('bnEd')) formBeneficio(b);
      else if (t.classList.contains('bnUp') || t.classList.contains('bnDn')) api('adminOrdenBeneficio', token, b.id, t.classList.contains('bnUp') ? -1 : 1).then(abrirBeneficios).catch(function (e) { toast(msg(e)); });
      else if (t.classList.contains('bnAct')) api('adminGuardarBeneficio', token, sinLogo(b, { activo: !b.activo })).then(function () { toast(b.activo ? 'Beneficio pausado' : 'Beneficio activo'); abrirBeneficios(); }).catch(function (e) { toast(msg(e)); });
      else if (t.classList.contains('bnBor')) confirmar('¿Borrar el beneficio de ' + esc(b.local) + '? (si es temporal, mejor pausalo)', 'Borrar', function () {
        api('adminBorrarBeneficio', token, b.id).then(function () { toast('Beneficio borrado'); abrirBeneficios(); }).catch(function (e) { toast(msg(e)); });
      }, 'peligro');
    };
  }
  function sinLogo(b, extra) { var x = Object.assign({}, b, extra || {}); delete x.logo; return x; }
  function formBeneficio(b) {
    var f = $q('#bnForm'); f.classList.remove('oculto');
    var nuevo = !b;
    b = b ? Object.assign({}, b) : { color: '#1f3d2b', activo: true, detalle: 'No acumulable con otras promociones' };
    var logo = b.logo || '';
    var campo = function (id, lab, val, extra) { return '<label>' + lab + '</label><input id="' + id + '" value="' + esc(val || '') + '"' + (extra || '') + '>'; };
    f.innerHTML = '<h3>' + (nuevo ? 'Nuevo beneficio' : 'Editar ' + esc(b.local)) + '</h3>' +
      '<div class="fila2"><div>' + campo('bnLocal', 'Local', b.local, ' maxlength="60"') + '</div><div>' + campo('bnDto', 'Descuento', b.descuento, ' maxlength="40" placeholder="15% · 2x1 · Envío gratis"') + '</div></div>' +
      campo('bnRubro', 'Rubro (opcional)', b.rubro, ' maxlength="60" placeholder="Ej.: Pinturería"') +
      campo('bnDet', 'Aclaración', b.detalle, ' maxlength="200"') + campo('bnCond', 'Condiciones (opcional)', b.condiciones, ' maxlength="200" placeholder="Ej.: Válido en efectivo"') +
      '<div class="fila2"><div>' + campo('bnDir', 'Dirección', b.direccion, ' maxlength="120"') + '</div><div>' + campo('bnTel', 'Teléfono', b.telefono, ' maxlength="40" inputmode="tel"') + '</div></div>' +
      '<div class="fila2"><div>' + campo('bnIg', 'Instagram', b.instagram, ' maxlength="60" placeholder="@usuario"') + '</div><div>' + campo('bnWeb', 'Web', b.web, ' maxlength="150"') + '</div></div>' +
      '<div class="fila2"><div><label>Desde (opcional)</label><input id="bnDesde" type="date" value="' + esc(b.desde || '') + '"></div><div><label>Hasta (opcional)</label><input id="bnHasta" type="date" value="' + esc(b.hasta || '') + '"></div></div>' +
      '<div class="fila2"><div><label>Color</label><input id="bnColor" type="color" value="' + esc(b.color) + '" style="height:44px;padding:4px"></div><div><label>Logo</label><input id="bnLogo" type="file" accept="image/*"></div></div>' +
      '<button class="link" id="bnSinLogo" type="button" style="margin-top:6px">Quitar logo</button>' +
      '<label class="chk"><input type="checkbox" id="bnAct"' + (b.activo ? ' checked' : '') + '> Visible para los socios</label>' +
      (nuevo ? '<label class="chk"><input type="checkbox" id="bnAvisar"> Avisar al celular a los socios</label>' : '') +
      '<div class="bn-prev" id="bnPrev"></div>' +
      '<div class="fila2"><button class="btn" id="bnGuardar" type="button">Guardar</button><button class="btn sec" id="bnCancel" type="button">Cancelar</button></div><div class="error" id="bnErr"></div>';
    var leer = function () {
      return { id: b.id, local: $q('#bnLocal').value, descuento: $q('#bnDto').value, rubro: $q('#bnRubro').value, detalle: $q('#bnDet').value, condiciones: $q('#bnCond').value,
               direccion: $q('#bnDir').value, telefono: $q('#bnTel').value, instagram: $q('#bnIg').value, web: $q('#bnWeb').value, desde: $q('#bnDesde').value, hasta: $q('#bnHasta').value,
               color: $q('#bnColor').value, activo: $q('#bnAct').checked, logo: logo };
    };
    var prev = function () { $q('#bnPrev').innerHTML = '<div class="muted" style="margin-bottom:6px">Así lo ve el socio:</div>' + cuponHtml(leer()); };
    f.oninput = prev; prev();
    $q('#bnSinLogo').onclick = function () { logo = ''; $q('#bnLogo').value = ''; prev(); };
    $q('#bnLogo').onchange = function () {
      var file = this.files[0]; if (!file) return;
      achicarLogo(file).then(function (d) { logo = d; prev(); }).catch(function (e) { toast(msg(e)); });
    };
    $q('#bnCancel').onclick = function () { f.classList.add('oculto'); };
    $q('#bnGuardar').onclick = function () {
      var btn = this; $q('#bnErr').textContent = ''; ocupado(btn, true, 'Guardando…');
      var d = leer();
      if (!nuevo && d.logo === (BEN.filter(function (x) { return x.id === b.id; })[0] || {}).logo) delete d.logo; // no reenviar el mismo logo
      api('adminGuardarBeneficio', token, d, nuevo && $q('#bnAvisar').checked)
        .then(function (r) { toast('Beneficio guardado' + (r.notificados ? ' · avisado a ' + r.notificados + ' celulares' : '')); abrirBeneficios(); })
        .catch(function (e) { $q('#bnErr').textContent = msg(e); }).then(function () { ocupado(btn, false); });
    };
    f.scrollIntoView({ behavior: 'smooth' });
  }
  /** Achica el logo a 360×140 máx., con fondo blanco, en JPEG (para que entre en una celda de la planilla). */
  function achicarLogo(file) {
    return new Promise(function (ok, mal) {
      if (!/^image\//.test(file.type)) { mal(new Error('Elegí una imagen (JPG o PNG).')); return; }
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var k = Math.min(1, 360 / img.width, 140 / img.height);
        var c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        var q = 0.88, d = c.toDataURL('image/jpeg', q);
        while (d.length > 45000 && q > 0.4) { q -= 0.1; d = c.toDataURL('image/jpeg', q); }
        if (d.length > 47000) mal(new Error('El logo es muy pesado.')); else ok(d);
      };
      img.onerror = function () { URL.revokeObjectURL(url); mal(new Error('No se pudo leer la imagen.')); };
      img.src = url;
    });
  }
})();

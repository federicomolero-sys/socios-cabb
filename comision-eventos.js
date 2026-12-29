/* Comisión CABB — eventos (torneos, charlas, simultáneas…).
 * Se apoya en comision.js (api, esc, token, modal, confirmar, toast, ocupado, mostrar, ir, VISTAS, socios).
 */
(function () {
  var evActual = null;

  var css = document.createElement('style');
  css.textContent =
    '.evc { display: flex; gap: 12px; background: var(--papel); border: 1px solid var(--linea); border-radius: 12px; padding: 12px; margin-bottom: 8px; cursor: pointer; }' +
    '.evc.pasado { opacity: .6; }' +
    '.evc .f { flex: none; width: 50px; text-align: center; background: var(--azul); color: #fff; border-radius: 10px; padding: 6px 0; line-height: 1.1; }' +
    '.evc .f .d { font-size: 19px; font-weight: 700; } .evc .f .m { font-size: 11px; text-transform: uppercase; opacity: .85; }' +
    '.evc .i { flex: 1; min-width: 0; } .evc .t { font-weight: 700; } .evc .s { font-size: 12px; color: var(--gris); margin-top: 2px; }' +
    '.chipest { font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 999px; margin-left: 6px; vertical-align: middle; }' +
    '.chipest.Publicado { background: #dcefe3; color: var(--ok); } .chipest.Borrador { background: #eee; color: #555; } .chipest.Cancelado { background: #fbe0de; color: var(--mal); }' +
    '.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 12px; }' +
    '.stats div { background: var(--papel); border: 1px solid var(--linea); border-radius: 12px; padding: 10px; text-align: center; }' +
    '.stats b { display: block; font-size: 20px; } .stats span { font-size: 11px; color: var(--gris); text-transform: uppercase; }' +
    '.acciones { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 12px; } .acciones .btn { margin: 0; font-size: 14px; padding: 11px 8px; }' +
    '.insc { border-top: 1px solid var(--linea); padding: 10px 0; font-size: 14px; } .insc:first-child { border-top: 0; }' +
    '.insc .fila { display: flex; align-items: center; gap: 8px; } .insc .n { flex: 1; font-weight: 600; } .insc .d { font-size: 12px; color: var(--gris); }' +
    '.insc .ops { display: flex; gap: 6px; margin-top: 8px; flex-wrap: wrap; } .insc .ops select { width: auto; padding: 7px; font-size: 14px; }' +
    '.insc .ops button { border: 1px solid var(--azul); background: #fff; color: var(--azul); border-radius: 8px; padding: 7px 10px; font-size: 13px; }' +
    '.insc .ops button.si { background: var(--ok); border-color: var(--ok); color: #fff; } .insc .ops button.no { border-color: var(--mal); color: var(--mal); }' +
    '.desc { border: 1px solid var(--linea); border-radius: 10px; padding: 10px; margin-top: 10px; }' +
    '.desc > label:first-child { display: flex; gap: 8px; align-items: center; color: var(--tinta); font-weight: 600; margin: 0; }' +
    '.desc input[type=checkbox], .chkfila input[type=checkbox] { width: 20px; height: 20px; }' +
    '.desc .cuerpo { margin-top: 6px; } .tipoval { display: flex; gap: 8px; } .tipoval select { flex: 0 0 90px; }' +
    '.chkfila { display: flex; gap: 8px; align-items: center; color: var(--tinta); font-weight: 600; margin-top: 12px; }' +
    '.pestanas { display: flex; gap: 6px; margin-bottom: 8px; } .pestanas button { flex: 1; border: 1px solid var(--azul); background: #fff; color: var(--azul); border-radius: 8px; padding: 8px; }' +
    '.pestanas button.on { background: var(--azul); color: #fff; }' +
    '.resultado { border: 1px solid var(--linea); border-radius: 8px; padding: 8px 10px; margin-top: 6px; cursor: pointer; font-size: 14px; }' +
    '.filtros { display: flex; gap: 8px; margin-bottom: 8px; } .filtros select { flex: 1; padding: 9px; font-size: 15px; }' +
    '.totales { display: flex; gap: 8px; flex-wrap: wrap; margin: 4px 0 10px; } .totales span { background: var(--papel); border: 1px solid var(--linea); border-radius: 8px; padding: 6px 10px; font-size: 13px; }';
  document.head.appendChild(css);

  /* ---------- pestaña en la barra inferior ---------- */
  var nav = document.getElementById('nav');
  var tab = document.createElement('button');
  tab.setAttribute('data-ir', 'eventos');
  tab.innerHTML = '<span class="i">★</span>Eventos';
  nav.insertBefore(tab, nav.querySelector('[data-ir=mas]'));

  /* ---------- vistas ---------- */
  var wrap = document.querySelector('.wrap');
  var html =
    '<section id="vEventos" class="oculto">' +
    '  <h2>Eventos</h2><div class="cj-pie"><div><button class="cl-p1" id="bNuevoEv" type="button">＋ Nuevo evento</button></div></div>' +
    '  <div class="cj-tabs" id="evSolapas"><button class="on" data-s="prox" type="button">Próximos</button><button data-s="past" type="button">Pasados</button></div>' +
    '  <div id="evFiltros" class="oculto"><div class="filtros"><select id="evAnio"></select><select id="evMes"></select></div>' +
    '  <input id="evBuscar" type="search" placeholder="Buscar por nombre del evento" autocomplete="off" style="margin-bottom:8px">' +
    '  <div class="totales" id="evTotales"></div></div>' +
    '  <div id="evcLista"></div>' +
    '</section>' +
    '<section id="vEvento" class="oculto">' +
    '  <button class="volver" data-ir="eventos" type="button">‹ Eventos</button>' +
    '  <div class="ficha-top"><div class="n" id="edTit"></div><div class="d" id="edSub"></div><div class="d" id="edPrecio" style="margin-top:6px"></div></div>' +
    '  <div class="stats"><div><b id="edIns"></b><span>Anotados</span></div><div><b id="edPag"></b><span>Pagaron</span></div><div><b id="edRec"></b><span>Recaudado</span></div></div>' +
    '  <div class="acciones">' +
    '    <a class="btn verde" id="edWa" target="_blank" rel="noopener">Compartir en WhatsApp</a>' +
    '    <button class="btn" id="edMail" type="button">Mandar por mail</button>' +
    '    <button class="btn sec" id="edCopiar" type="button">Copiar texto</button>' +
    '    <button class="btn sec" id="edEditar" type="button">Editar</button>' +
    '    <button class="btn sec" id="edImprimir" type="button">🖨️ Imprimir anotados</button>' +
    '  </div>' +
    '  <div class="muted" id="edMails" style="margin:-4px 0 10px"></div>' +
    '  <div class="cj-pie"><div><button class="cl-p1" id="anAbrir" type="button">＋ Anotar a alguien</button></div></div>' +
    '  <div class="modal hoja oculto" id="anHoja"><div class="caja"><h3><span>Anotar a alguien</span><button type="button" class="x" id="anCerrar" aria-label="Cerrar">✕</button></h3>' +
    '    <div class="cj-tabs"><button class="on" data-p="socio" type="button">Socio</button><button data-p="externo" type="button">No socio</button></div>' +
    '    <div id="anSocio"><input id="anBuscar" placeholder="Buscar socio por apellido, nombre o Nº" autocomplete="off"><div id="anRes"></div></div>' +
    '    <div id="anExterno" class="oculto"><input id="anNombre" placeholder="Nombre y apellido"><div class="fila2" style="margin-top:6px"><input id="anDni" placeholder="DNI (opcional)" inputmode="numeric"><input id="anTel" placeholder="Teléfono (opcional)" inputmode="tel"></div>' +
    '    <div id="anValB" class="oculto"><label for="anVal">¿Cuánto paga?</label><input id="anVal" type="number" min="0" inputmode="numeric" placeholder="0 si no paga"><div class="muted" style="margin-top:4px">Todavía no hay valor para no socios. El que pongas queda para los próximos.</div></div>' +
    '    <button class="btn" id="anExtOk" type="button">Anotar con precio de no socio</button></div>' +
    '    <div class="error" id="anErr"></div></div></div>' +
    '  <h3 id="edInsTit" style="margin:16px 4px 8px">Anotados</h3><div id="edInsLista"></div>' +
    '  <div class="fila2"><button class="btn sec" id="edBorrador" type="button"></button><button class="btn peligro" id="edCancelar" type="button">Cancelar evento</button></div>' +
    '</section>' +
    '<section id="vEventoForm" class="oculto">' +
    '  <button class="volver" id="efVolver" type="button">‹ Volver</button>' +
    '  <h2 id="efTitulo">Nuevo evento</h2>' +
    '  <div class="card">' +
    '    <label>Título *</label><input id="efTit" placeholder="Ej.: Torneo relámpago de noviembre">' +
    '    <div class="fila2"><div><label>Fecha *</label><input id="efFecha" type="date"></div><div><label>Horario</label><input id="efHora" type="time"></div></div>' +
    '    <label>Lugar</label><input id="efLugar" placeholder="Ej.: Sede del Círculo">' +
    '    <label>Descripción</label><textarea id="efDesc" rows="3" placeholder="Ritmo de juego, rondas, premios, qué llevar…"></textarea>' +
    '    <label for="efCie">La inscripción por la app cierra</label><select id="efCie"><option value="0">Cuando empieza</option><option value="30">30 minutos antes</option><option value="60">1 hora antes</option><option value="120">2 horas antes</option><option value="180">3 horas antes</option><option value="1440">1 día antes</option></select><p class="muted" style="margin:4px 0 0">Después, solo la comisión puede anotar. Sin horario cargado, cierra al terminar el día.</p>' +
    '    <label class="chkfila"><input type="checkbox" id="efOk"> La comisión confirma cada inscripción</label><p class="muted" style="margin:4px 0 0">El lugar queda reservado hasta que la confirmes. Si registrás el pago, se confirma sola.</p>' +
    '    <label class="chkfila"><input type="checkbox" id="efCupoSi"> Tiene cupo</label>' +
    '    <div id="efCupoBox" class="oculto"><label>Cantidad de lugares</label><input id="efCupo" type="number" min="1" step="1"></div>' +
    '    <label class="chkfila"><input type="checkbox" id="efPago"> Es pago</label>' +
    '    <div id="efPagoBox" class="oculto">' +
    '      <div class="fila2"><div><label>Precio socios</label><input id="efPS" type="number" min="0" step="1"></div><div><label>Precio no socios</label><input id="efPE" type="number" min="0" step="1" placeholder="Opcional"></div></div>' +
    '      <p class="muted" style="margin:10px 0 0">Descuentos (elegí los que quieras; si a alguien le tocan varios, se suman):</p>' +
    '      <div class="desc"><label><input type="checkbox" id="dAD"> Socios con la cuota al día</label><div class="cuerpo oculto" id="dADc"><div class="tipoval"><select id="dADt"><option value="%">%</option><option value="$">$</option></select><input id="dADv" type="number" min="0" placeholder="Valor"></div></div></div>' +
    '      <div class="desc"><label><input type="checkbox" id="dAN"> Inscripción anticipada</label><div class="cuerpo oculto" id="dANc"><label>Vale para quien se anote hasta el</label><input id="dANh" type="date"><div class="tipoval" style="margin-top:6px"><select id="dANt"><option value="%">%</option><option value="$">$</option></select><input id="dANv" type="number" min="0" placeholder="Valor"></div></div></div>' +
    '      <div class="desc"><label><input type="checkbox" id="dCA"> Por categoría de socio</label><div class="cuerpo oculto" id="dCAc"><div id="dCAlist" class="muted"></div><div class="tipoval" style="margin-top:6px"><select id="dCAt"><option value="%">%</option><option value="$">$</option></select><input id="dCAv" type="number" min="0" placeholder="Valor"></div></div></div>' +
    '    </div>' +
    '    <label>Estado</label><select id="efEstado"><option value="Publicado">Publicado (lo ven los socios)</option><option value="Borrador">Borrador (todavía no se muestra)</option></select>' +
    '    <button class="btn verde" id="efGuardar" type="button">Guardar evento</button>' +
    '    <div class="error" id="efErr"></div>' +
    '  </div>' +
    '</section>';
  wrap.insertAdjacentHTML('beforeend', html);
  VISTAS.push('vEventos', 'vEvento', 'vEventoForm');
  ['vEventos', 'vEvento'].forEach(function (v) { new MutationObserver(function () { document.body.classList.toggle('en-eventos', !!document.querySelector('#vEventos:not(.oculto),#vEvento:not(.oculto)')); }).observe(document.getElementById(v), { attributes: true, attributeFilter: ['class'] }); });

  var $ = function (id) { return document.getElementById(id); };
  var irOriginal = ir;
  ir = function (nombre) {
    if (nombre === 'eventos') {
      document.querySelectorAll('nav.tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.ir === 'eventos'); });
      mostrar('vEventos'); cargarLista();
    } else irOriginal(nombre);
  };

  /* ---------- lista ---------- */
  function partes(f) {
    var p = String(f).split('/'), m = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    return { d: Number(p[0]) || '', m: m[(Number(p[1]) || 1) - 1] || '' };
  }
  var todos = [], solapa = 'prox';
  var MESES_L = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  function cargarLista() {
    $('evcLista').innerHTML = '<div class="cargando">Cargando…</div>';
    api('adminEventos', token).then(function (l) { todos = l; armarFiltros(); pintarLista(); })
      .catch(function (e) { $('evcLista').innerHTML = '<div class="error">' + esc(msg(e)) + '</div>'; });
  }
  function anioDe(e) { return String(e.fecha).split('/')[2] || ''; }
  function mesDe(e) { return Number(String(e.fecha).split('/')[1]) || 0; }
  function armarFiltros() {
    var anioSel = $('evAnio').value, mesSel = $('evMes').value;
    var anios = [];
    todos.forEach(function (e) { if (e.pasado && anios.indexOf(anioDe(e)) < 0) anios.push(anioDe(e)); });
    anios.sort().reverse();
    $('evAnio').innerHTML = '<option value="">Todos los años</option>' + anios.map(function (a) { return '<option>' + a + '</option>'; }).join('');
    $('evMes').innerHTML = '<option value="">Todos los meses</option>' + MESES_L.map(function (m, i) { return '<option value="' + (i + 1) + '">' + m + '</option>'; }).join('');
    if (anios.indexOf(anioSel) >= 0) $('evAnio').value = anioSel;
    $('evMes').value = mesSel || '';
  }
  function filaEvento(e) {
    var f = partes(e.fecha);
    return '<div class="evc' + (e.pasado ? ' pasado' : '') + '" data-id="' + esc(e.id) + '"><div class="f"><div class="d">' + f.d + '</div><div class="m">' + f.m + '</div></div>' +
      '<div class="i"><div class="t">' + esc(e.titulo) + '<span class="chipest ' + esc(e.estado) + '">' + esc(e.pasado ? (e.estado === 'Cancelado' ? 'Cancelado' : 'Finalizado') : e.estado) + '</span></div>' +
      '<div class="s">' + (e.pasado ? esc(e.fecha) + ' · ' : '') + (e.hora ? esc(e.hora) + ' hs · ' : '') + e.inscriptos + (e.cupo ? '/' + e.cupo : '') + ' anotados' +
      (e.esPago ? ' · ' + esc(e.recaudadoTxt) + ' cobrados' : ' · sin costo') + (e.aConfirmar ? ' · <b style="color:var(--aviso)">' + e.aConfirmar + ' a confirmar</b>' : '') + (e.avisados ? ' · <b style="color:var(--aviso)">' + e.avisados + ' aviso' + (e.avisados === 1 ? '' : 's') + '</b>' : '') + '</div></div></div>';
  }
  function pintarLista() {
    $('evFiltros').classList.toggle('oculto', solapa !== 'past');
    var lista;
    if (solapa === 'prox') {
      lista = todos.filter(function (e) { return !e.pasado; });
      $('evcLista').innerHTML = lista.length ? lista.map(filaEvento).join('') :
        '<div class="card muted" style="text-align:center">No hay eventos próximos. Creá uno con el botón de abajo.</div>';
      return;
    }
    var anio = $('evAnio').value, mes = Number($('evMes').value) || 0, q = sinAcentos($('evBuscar').value).trim();
    lista = todos.filter(function (e) {
      if (!e.pasado) return false;
      if (anio && anioDe(e) !== anio) return false;
      if (mes && mesDe(e) !== mes) return false;
      if (q && !filtrarTexto([e], q, function (x) { return x.titulo; }).length) return false;
      return true;
    });
    var validos = lista.filter(function (e) { return e.estado !== 'Cancelado'; });
    var anotados = validos.reduce(function (a, e) { return a + e.inscriptos; }, 0);
    var cobrado = validos.reduce(function (a, e) { return a + (e.recaudado || 0); }, 0);
    $('evTotales').innerHTML = '<span><b>' + validos.length + '</b> evento' + (validos.length === 1 ? '' : 's') + '</span>' +
      '<span><b>' + anotados + '</b> anotados</span><span><b>' + esc(plata(cobrado)) + '</b> recaudados</span>';
    $('evcLista').innerHTML = lista.length ? lista.map(filaEvento).join('') :
      '<div class="card muted" style="text-align:center">No hay eventos pasados con ese filtro.</div>';
  }
  $('evSolapas').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    solapa = b.dataset.s;
    document.querySelectorAll('#evSolapas button').forEach(function (x) { x.classList.toggle('on', x === b); });
    pintarLista();
  });
  $('evAnio').addEventListener('change', pintarLista);
  $('evMes').addEventListener('change', pintarLista);
  $('evBuscar').addEventListener('input', pintarLista);
  $('evcLista').addEventListener('click', function (ev) { var c = ev.target.closest('.evc'); if (c) abrir(c.dataset.id); });
  $('bNuevoEv').addEventListener('click', function () { abrirForm(null); });

  /* ---------- detalle ---------- */
  function abrir(id) {
    mostrar('vEvento'); $('anHoja').classList.add('oculto');
    $('edTit').textContent = 'Cargando…'; $('edSub').textContent = ''; $('edPrecio').textContent = ''; $('edInsLista').innerHTML = '';
    $('anErr').textContent = ''; $('anRes').innerHTML = ''; $('anBuscar').value = '';
    api('adminEvento', token, id).then(pintar).catch(function (e) { $('edTit').textContent = msg(e); });
  }
  function pintar(e) {
    evActual = e; window.evActual = e; $('anValB').classList.toggle('oculto', !(e.esPago && !e.precioExterno)); $('anVal').value = ''; $('anExtOk').textContent = e.esPago && e.precioExterno ? 'Anotar: paga ' + e.precioExternoTxt : 'Anotar';
    $('edTit').innerHTML = esc(e.titulo) + ' <span class="chipest ' + esc(e.estado) + '">' + esc(e.pasado ? 'Finalizado' : e.estado) + '</span>';
    $('edSub').textContent = e.fechaLarga.charAt(0).toUpperCase() + e.fechaLarga.slice(1) + (e.hora ? ' · ' + e.hora + ' hs' : '') + (e.lugar ? ' · ' + e.lugar : '');
    $('edPrecio').innerHTML = e.esPago ? 'Socios ' + esc(e.precioSocioTxt) + (e.precioExterno ? ' · No socios ' + esc(e.precioExternoTxt) : '') +
      (e.descuentos.length ? '<br>' + e.descuentos.map(esc).join('<br>') : '') : 'Sin costo';
    $('edIns').textContent = e.inscriptos + (e.cupo ? '/' + e.cupo : '');
    $('edPag').textContent = e.esPago ? e.pagados : '—';
    $('edRec').textContent = e.esPago ? e.recaudadoTxt : '—';
    $('edWa').href = 'https://wa.me/?text=' + encodeURIComponent(e.textoWhatsApp);
    $('edMails').textContent = e.mailsEnviados ? 'Ya se mandó por mail a ' + e.mailsEnviados + ' socio' + (e.mailsEnviados === 1 ? '' : 's') + '.' : '';
    $('edBorrador').textContent = e.estado === 'Publicado' ? 'Pasar a borrador' : 'Publicar';
    $('edCancelar').classList.toggle('oculto', e.estado === 'Cancelado');
    $('edInsTit').textContent = 'Anotados (' + e.inscriptos + ')';
    E = null; barraSel(null); pintarInsc();
  }
  var E = null;   // anotados elegidos, o null
  function estadoPago(i) {
    return i.pago === 'Pagado' ? '<span class="estado ok">Pagó ' + esc(i.montoTxt) + '</span>' : i.pago === 'Avisado' ? '<span class="estado pend">Avisó ' + esc(i.montoTxt) + '</span>' :
      i.pago === 'Pendiente' ? '<span class="estado mal">Debe ' + esc(i.montoTxt) + '</span>' : '';
  }
  function listaInscriptos(e) {
    var ac = e.lista.filter(function (i) { return i.aConfirmar; }).length;
    return (ac && !E ? '<div class="aviso" style="display:flex;align-items:center;justify-content:space-between;gap:10px"><span>⏳ <b>' + ac + '</b> por confirmar</span><button type="button" class="btn verde" data-e="conf" style="width:auto;margin:0;padding:10px 14px;font-size:14px">' + (ac === 1 ? 'Confirmar' : 'Confirmar todos') + '</button></div>' : '') + (E ? '' : '<div style="text-align:right;margin:-6px 4px 4px"><button type="button" class="link" data-e="elegir">Elegir varios</button></div>') + e.lista.map(function (i) {
      return '<button type="button" class="cj-mov" data-id="' + esc(i.id) + '">' + (E ? '<span class="tilde' + (E.indexOf(i.id) >= 0 ? ' on' : '') + '"></span>' : '') +
        '<span class="i"><b>' + esc(i.nombre) + '</b><span>' + (i.tipo === 'Socio' ? 'Socio Nº ' + esc(i.nro) : 'No socio') + (i.telefono ? ' · ' + esc(i.telefono) : '') + (i.aConfirmar ? '<br><b style="color:var(--aviso);font-size:12.5px">⏳ A confirmar</b>' : '') + '</span></span>' + estadoPago(i) + (E ? '' : '<span class="f">›</span>') + '</button>';
    }).join('');
  }
  function hoyIso() { var h = new Date(); return h.getFullYear() + '-' + ('0' + (h.getMonth() + 1)).slice(-2) + '-' + ('0' + h.getDate()).slice(-2); }
  function pintarInsc() { $('edInsLista').innerHTML = evActual.lista.length ? listaInscriptos(evActual) : '<div class="cj-vac">Todavía no se anotó nadie.</div>'; if (E) barraInsc(); }
  function salirSel() { if (!E) return; E = null; barraSel(null); pintarInsc(); }
  function mediosHtml(id, m) { return '<select id="' + id + '">' + ['Efectivo', 'Transferencia', 'Mercado Pago'].map(function (x) { return '<option' + (x === m ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select>'; }
  function barraInsc() {
    var sel = evActual.lista.filter(function (i) { return E.indexOf(i.id) >= 0; }), otra = function (r, a, b) { salirSel(); contarLote(r, a, b); abrir(evActual.id); }, mal = function (x) { toast(msg(x)); };
    barraSel({ n: E.length, uno: 'persona elegida', varios: 'personas elegidas', salir: salirSel, todos: function () { E = evActual.lista.map(function (i) { return i.id; }); pintarInsc(); },
      acciones: [{ txt: '💵 Cobrar', clase: 'verde', fn: function () {
        var l = sel.filter(function (i) { return i.pago === 'Pendiente' || i.pago === 'Avisado'; }); if (!l.length) { toast('Los que elegiste no deben nada'); return; }
        modal('<h3 style="margin-top:0">Cobrar a ' + l.length + (l.length === 1 ? ' persona' : ' personas') + '</h3><p>Total: <b>' + plata(l.reduce(function (t, i) { return t + i.monto; }, 0)) + '</b></p><label>¿Cómo pagaron?</label>' + mediosHtml('evM') + '<label>Fecha</label><input type="date" id="evF" value="' + hoyIso() + '">',
          [{ txt: 'Cancelar', clase: 'sec' }, { txt: 'Registrar pagos', clase: 'verde', fn: function () {
            var m = $('evM').value, f = $('evF').value; toast('Registrando…');
            api('adminLote', token, 'adminPagoInscripcion', l.map(function (i) { return [i.id, m, f]; })).then(function (r) { otra(r, 'pago registrado', 'pagos registrados'); }).catch(mal);
          } }]);
      } }, { txt: 'Quitar', clase: 'peligro', fn: function () {
        var pag = sel.filter(function (i) { return i.pago === 'Pagado'; }).length;
        preguntar({ borrar: true, txt: 'Vas a quitar a <b>' + sel.length + (sel.length === 1 ? ' persona' : ' personas') + '</b> del evento.' + (pag ? ' Ojo: ' + pag + ' ya pagaron.' : ''), si: 'Sí, quitar' })
          .then(function () { return api('adminLote', token, 'adminCancelarInscripcion', sel.map(function (i) { return [i.id]; })); }).then(function (r) { otra(r, 'persona quitada', 'personas quitadas'); }).catch(mal);
      } }] });
  }
  function verInsc(i) {
    var dato = function (a, b) { return b ? '<div><span>' + a + '</span><b>' + b + '</b></div>' : ''; }, b = function (a, t, c) { return '<button type="button" class="btn ' + c + '" data-i="' + a + '">' + t + '</button>'; };
    var debe = i.pago === 'Pendiente' || i.pago === 'Avisado', wa = telWhatsApp(i.telefono), borra = !window.tiene || window.tiene('borrar');
    abrirHojaC(esc(i.nombre), '<div class="cj-dat">' + dato('Es', i.tipo === 'Socio' ? 'Socio Nº ' + esc(i.nro) : 'No socio') + dato('Teléfono', i.telefono ? (wa ? '<a target="_blank" rel="noopener" href="https://wa.me/' + wa + '">' + esc(i.telefono) + '</a>' : esc(i.telefono)) : '') +
      dato('Pago', i.pago === 'No corresponde' ? 'Sin costo' : estadoPago(i)) + dato('Medio', i.pago === 'Pagado' || i.pago === 'Avisado' ? esc(i.medio) : '') + dato('Descuentos', esc(i.descuentos)) + dato('Inscripción', i.aConfirmar ? '⏳ A confirmar' : '') + dato('Nota', esc(i.comentario)) + '</div>' + (i.aConfirmar ? b('conf', '✓ Confirmar su lugar', debe ? 'sec' : 'verde') : '') +
      (debe ? '<label>¿Cómo pagó?</label>' + mediosHtml('evM1', i.medio) + b('cobrar', i.pago === 'Avisado' ? 'Confirmar el pago' : 'Cobrar ' + esc(i.montoTxt), 'verde') : '') + (i.pago === 'Avisado' ? b('nollego', 'El dinero no llegó', 'sec') : '') +
      (i.pago === 'Pagado' && borra ? b('deshacer', '↩️ Deshacer el pago', 'sec') : '') + b('quitar', 'Quitar del evento', 'peligro'), function (ev) {
      var a = ev.target.dataset.i; if (!a) return;
      var bien = function (t) { return function () { cerrarHojaC(); toast(t); abrir(evActual.id); }; }, mal = function (x) { ocupado(ev.target, false); toast(msg(x)); };
      if (a === 'cobrar') { var m = $('evM1').value; ocupado(ev.target, true, 'Registrando…'); api('adminPagoInscripcion', token, i.id, m, hoyIso()).then(bien('Pago registrado')).catch(mal); }
      else if (a === 'conf') { ocupado(ev.target, true, 'Confirmando…'); api('adminConfirmarInsc', token, [i.id]).then(bien('Inscripción confirmada')).catch(mal); }
      else if (a === 'nollego') preguntar({ txt: 'La inscripción vuelve a quedar sin pagar y se le avisa al socio.', si: 'Sí, no llegó' }).then(function () { return api('adminRechazarPagoEvento', token, i.id); }).then(bien('Aviso rechazado')).catch(mal);
      else if (a === 'deshacer') preguntar({ borrar: true, txt: 'La inscripción de <b>' + esc(i.nombre) + '</b> vuelve a quedar <b>sin pagar</b> y sale de la caja.', si: 'Sí, deshacer' }).then(function () { return api('adminDeshacerPagoEvento', token, i.id); }).then(bien('Pago deshecho')).catch(mal);
      else if (a === 'quitar') preguntar({ borrar: true, txt: 'Vas a quitar a <b>' + esc(i.nombre) + '</b> del evento.' + (i.pago === 'Pagado' ? ' Ojo: ya pagó.' : ''), si: 'Sí, quitar' }).then(function () { return api('adminCancelarInscripcion', token, i.id); }).then(bien('Inscripción quitada')).catch(mal);
    });
  }
  $('edInsLista').addEventListener('click', function (ev) {
    if (ev.target.dataset.e === 'conf') { var ac = evActual.lista.filter(function (i) { return i.aConfirmar; }), bt = ev.target; preguntar({ txt: (ac.length === 1 ? 'Se confirma a <b>' + esc(ac[0].nombre) + '</b>' : 'Se confirman <b>' + ac.length + ' inscripciones</b>') + ' y les avisamos en la app.', si: 'Sí, confirmar' }).then(function () { ocupado(bt, true, 'Confirmando…'); return api('adminConfirmarInsc', token, ac.map(function (i) { return i.id; })); }).then(function (r) { contarLote(r, 'inscripción confirmada', 'inscripciones confirmadas'); abrir(evActual.id); }).catch(function (x) { ocupado(bt, false); toast(msg(x)); }); return; }
    if (ev.target.dataset.e === 'elegir') { E = []; pintarInsc(); return; }
    var row = ev.target.closest('.cj-mov'); if (!row) return; var id = row.dataset.id;
    if (E) { var k = E.indexOf(id); if (k < 0) E.push(id); else E.splice(k, 1); pintarInsc(); return; }
    verInsc(evActual.lista.filter(function (i) { return i.id === id; })[0]);
  });

  // anotar
  $('anAbrir').addEventListener('click', function () { $('anErr').textContent = ''; $('anHoja').classList.remove('oculto'); if (!$('anSocio').classList.contains('oculto')) $('anBuscar').focus(); });
  $('anCerrar').addEventListener('click', function () { $('anHoja').classList.add('oculto'); });
  document.querySelector('#anHoja .cj-tabs').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    document.querySelectorAll('#anHoja .cj-tabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
    $('anSocio').classList.toggle('oculto', b.dataset.p !== 'socio');
    $('anExterno').classList.toggle('oculto', b.dataset.p !== 'externo');
  });
  var listaSocios = [];
  $('anBuscar').addEventListener('focus', function () {
    if (!listaSocios.length) api('adminSocios', token).then(function (l) { listaSocios = l; buscar(); }).catch(function () {});
  });
  $('anBuscar').addEventListener('input', buscar);
  function buscar() {
    var q = sinAcentos($('anBuscar').value).trim();
    if (!q) { $('anRes').innerHTML = ''; return; }
    var r = listaSocios.filter(function (s) {
      if (s.estado === 'Baja') return false;
      if (/^\d+$/.test(q)) return String(s.nro) === q || s.dni.indexOf(q) === 0;
      return true;
    });
    if (!/^\d+$/.test(q)) r = filtrarTexto(r, q, function (s) { return s.apellido + ' ' + s.nombre + ' ' + s.nombre + ' ' + s.apellido; });
    r = r.slice(0, 6);
    $('anRes').innerHTML = r.map(function (s) { return '<div class="resultado" data-nro="' + esc(s.nro) + '"><b>' + esc(s.apellido) + ', ' + esc(s.nombre) + '</b> · Nº ' + esc(s.nro) + '</div>'; }).join('') ||
      '<div class="muted" style="margin-top:6px">Sin resultados.</div>';
  }
  var anotando = false; // un toque doble no anota dos veces
  $('anRes').addEventListener('click', function (ev) {
    var r = ev.target.closest('.resultado'); if (!r) return;
    if (anotando) return; anotando = true; r.style.opacity = '.5';
    $('anErr').textContent = '';
    api('adminInscribir', token, evActual.id, { nro: r.dataset.nro }).then(function (x) { toast('Anotado' + (evActual.esPago ? ': paga ' + x.monto : '')); abrir(evActual.id); })
      .catch(function (e) { $('anErr').textContent = msg(e); }).then(function () { anotando = false; r.style.opacity = ''; });
  });
  $('anExtOk').addEventListener('click', function () {
    var b = this, pide = !$('anValB').classList.contains('oculto'); if (anotando) return; $('anErr').textContent = '';
    if (!$('anNombre').value.trim()) { $('anErr').textContent = 'Falta el nombre de la persona.'; $('anNombre').focus(); return; }
    if (pide && $('anVal').value.trim() === '') { $('anErr').textContent = 'Poné cuánto paga (0 si no paga).'; $('anVal').focus(); return; }
    anotando = true; ocupado(b, true, 'Anotando…');
    api('adminInscribir', token, evActual.id, { nombre: $('anNombre').value, dni: $('anDni').value, telefono: $('anTel').value, valor: pide ? $('anVal').value : '' })
      .then(function (x) { $('anNombre').value = ''; $('anDni').value = ''; $('anTel').value = ''; toast('Anotado' + (evActual.esPago ? ': paga ' + x.monto : '')); abrir(evActual.id); })
      .catch(function (e) { $('anErr').textContent = msg(e); }).then(function () { anotando = false; ocupado(b, false); });
  });

  // acciones del evento
  $('edCopiar').addEventListener('click', function () {
    var t = evActual.textoWhatsApp;
    var ok = function () { toast('Texto copiado: pegalo donde quieras'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, ok); else ok();
  });
  $('edMail').addEventListener('click', function () {
    if (evActual.estado !== 'Publicado') { toast('Publicá el evento antes de mandarlo'); return; }
    confirmar('¿Mandar el evento por mail a todos los socios activos con mail? A quienes ya lo recibieron no se les repite.', 'Mandar', function () {
      ocupado($('edMail'), true, 'Enviando…');
      api('adminMailEvento', token, evActual.id).then(function (r) {
        modal('<p><b>Mails enviados: ' + r.enviados + '</b></p><p class="muted">' +
          (r.yaTenian ? r.yaTenian + ' ya lo habían recibido. ' : '') + (r.sinEmail ? r.sinEmail + ' socios no tienen mail cargado. ' : '') +
          (r.pendientesPorCupo ? r.pendientesPorCupo + ' quedaron sin mandar por el límite diario de Gmail: volvé a tocar "Mandar por mail" mañana y salen los que faltan.' : '') + '</p>');
        abrir(evActual.id);
      }).catch(function (e) { toast(msg(e)); }).then(function () { ocupado($('edMail'), false); });
    });
  });
  $('edEditar').addEventListener('click', function () { abrirForm(evActual); });
  $('edImprimir').addEventListener('click', function () {
    var ev = evActual, w = window.Torneos.ventana(); if (!w) { toast('El navegador bloqueó la ventana: permití las ventanas emergentes.'); return; }
    w.document.open(); w.document.write(window.Torneos.hoja(ev.titulo, $('edSub').textContent, 'Círculo de Ajedrez de Bahía Blanca', '<table><thead><tr><th>#</th><th>Nombre</th><th>Socio</th><th>Teléfono</th>' + (ev.esPago ? '<th>Pago</th>' : '') + '<th style="width:70px">Presente</th></tr></thead><tbody>' + ev.lista.map(function (i, n) {
      return '<tr style="height:24px"><td>' + (n + 1) + '</td><td class="n">' + esc(i.nombre) + '</td><td>' + (i.nro ? 'Nº ' + esc(i.nro) : 'No') + '</td><td>' + esc(i.telefono) + '</td>' + (ev.esPago ? '<td>' + esc(i.pago === 'Pagado' ? 'Pagó ' + i.montoTxt : i.pago === 'No corresponde' ? 'Sin costo' : i.pago === 'Avisado' ? 'Avisó ' + i.montoTxt : 'Debe ' + i.montoTxt) + '</td>' : '') + '<td></td></tr>';
    }).join('') + '</tbody></table>' + (ev.lista.length ? '' : '<p>Todavía no hay anotados.</p>'), false)); w.document.close();
  });
  $('edBorrador').addEventListener('click', function () {
    var nuevo = evActual.estado === 'Publicado' ? 'Borrador' : 'Publicado';
    api('adminEstadoEvento', token, evActual.id, nuevo).then(function () { toast(nuevo === 'Publicado' ? 'Evento publicado' : 'Evento pasado a borrador'); abrir(evActual.id); })
      .catch(function (e) { toast(msg(e)); });
  });
  $('edCancelar').addEventListener('click', function () {
    confirmar('¿Cancelar el evento? Deja de verse en la app de los socios. Si alguien ya pagó, la devolución la arreglan ustedes.', 'Cancelar evento', function () {
      api('adminEstadoEvento', token, evActual.id, 'Cancelado').then(function () { toast('Evento cancelado'); abrir(evActual.id); }).catch(function (e) { toast(msg(e)); });
    }, 'peligro');
  });

  /* ---------- formulario ---------- */
  var categorias = [];
  function toggle(chk, box) { $(chk).addEventListener('change', function () { $(box).classList.toggle('oculto', !$(chk).checked); }); }
  toggle('efCupoSi', 'efCupoBox'); toggle('efPago', 'efPagoBox'); toggle('dAD', 'dADc'); toggle('dAN', 'dANc'); toggle('dCA', 'dCAc');

  function abrirForm(e) {
    var d = e ? e.editar : null;
    $('efTitulo').textContent = d ? 'Editar evento' : 'Nuevo evento';
    $('efErr').textContent = '';
    var v = function (id, val) { $(id).value = val === undefined || val === null ? '' : val; };
    var c = function (id, val) { $(id).checked = !!val; $(id).dispatchEvent(new Event('change')); };
    v('efTit', d && d.Titulo); v('efFecha', d && d.Fecha); v('efHora', d && d.Hora); v('efLugar', d && d.Lugar); v('efDesc', d && d.Descripcion);
    var ci = String(d && d.CierreMin !== undefined ? d.CierreMin : 60); if (!$('efCie').querySelector('option[value="' + ci + '"]')) $('efCie').add(new Option(ci + ' minutos antes', ci)); $('efCie').value = ci; c('efOk', d ? d.PideOk !== false : true);
    c('efCupoSi', d && d.Cupo); v('efCupo', d && d.Cupo);
    c('efPago', d && d.EsPago); v('efPS', d && d.PrecioSocio); v('efPE', d && d.PrecioExterno);
    c('dAD', d && d.DescAlDia); v('dADt', (d && d.DescAlDiaTipo) || '%'); v('dADv', d && d.DescAlDiaValor);
    c('dAN', d && d.DescAnticipado); v('dANh', d && d.DescAnticipadoHasta); v('dANt', (d && d.DescAnticipadoTipo) || '%'); v('dANv', d && d.DescAnticipadoValor);
    c('dCA', d && d.DescCategoria); v('dCAt', (d && d.DescCategoriaTipo) || '%'); v('dCAv', d && d.DescCategoriaValor);
    v('efEstado', (d && d.Estado !== 'Cancelado' && d.Estado) || 'Publicado');
    var elegidas = d ? String(d.DescCategorias || '').split(',').map(function (x) { return x.trim(); }) : [];
    var pintarCats = function (lista) {
      $('dCAlist').innerHTML = lista.length ? 'Categorías con descuento:' + lista.map(function (k) {
        return '<label class="chkfila" style="font-weight:400;margin-top:6px"><input type="checkbox" class="dCAk" value="' + esc(k) + '"' + (elegidas.indexOf(k) >= 0 ? ' checked' : '') + '> ' + esc(k) + '</label>';
      }).join('') : 'No hay categorías cargadas en la planilla (hoja Categorias).';
    };
    if (e && e.categorias) { categorias = e.categorias; pintarCats(categorias); }
    else if (categorias.length) pintarCats(categorias);
    else {
      $('dCAlist').textContent = 'Cargando categorías…';
      api('adminCategorias', token).then(function (l) { categorias = l; pintarCats(categorias); })
        .catch(function () { $('dCAlist').textContent = 'No pude cargar las categorías.'; });
    }
    $('efGuardar').dataset.id = d ? d.id : '';
    mostrar('vEventoForm');
  }
  $('efVolver').addEventListener('click', function () { if ($('efGuardar').dataset.id) abrir($('efGuardar').dataset.id); else ir('eventos'); });
  $('efGuardar').addEventListener('click', function () {
    var cats = []; document.querySelectorAll('.dCAk:checked').forEach(function (x) { cats.push(x.value); });
    var d = {
      id: $('efGuardar').dataset.id || '', Titulo: $('efTit').value, Fecha: $('efFecha').value, Hora: $('efHora').value,
      Lugar: $('efLugar').value, Descripcion: $('efDesc').value, Estado: $('efEstado').value,
      Cupo: $('efCupoSi').checked ? $('efCupo').value : '', CierreMin: $('efCie').value, PideOk: $('efOk').checked,
      EsPago: $('efPago').checked, PrecioSocio: $('efPS').value, PrecioExterno: $('efPE').value,
      DescAlDia: $('dAD').checked, DescAlDiaTipo: $('dADt').value, DescAlDiaValor: $('dADv').value,
      DescAnticipado: $('dAN').checked, DescAnticipadoHasta: $('dANh').value, DescAnticipadoTipo: $('dANt').value, DescAnticipadoValor: $('dANv').value,
      DescCategoria: $('dCA').checked && cats.length > 0, DescCategorias: cats.join(', '), DescCategoriaTipo: $('dCAt').value, DescCategoriaValor: $('dCAv').value
    };
    if ($('efCupoSi').checked && !(Number(d.Cupo) > 0)) { $('efErr').textContent = 'Indicá la cantidad de lugares.'; return; }
    $('efErr').textContent = '';
    ocupado($('efGuardar'), true, 'Guardando…');
    api('adminGuardarEvento', token, d).then(function (id) { toast('Evento guardado'); abrir(id); })
      .catch(function (e) { $('efErr').textContent = msg(e); })
      .then(function () { ocupado($('efGuardar'), false); });
  });

  window.abrirEvento = abrir;
})();

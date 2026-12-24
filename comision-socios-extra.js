/* Socios CABB — datos ampliados del socio en el panel de la comisión:
 * género, fecha de nacimiento, grupo familiar, grupos (con descuento), descuento individual,
 * motivo de bajas/suspensiones e historial de estados. Las familias y los grupos se manejan en comision-grupos.js.
 * Se apoya en comision.js.
 */
(function () {
  var GENEROS = ['Masculino', 'Femenino', 'Otro', 'Prefiere no decir'];
  var infoGrupos = null; // { grupos, familiar, familiarDesde, familias }

  var estilos = document.createElement('style');
  estilos.textContent =
    '.gchips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }' +
    '.gchip { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--linea); background: #fff; border-radius: 999px; padding: 6px 11px; font-size: 13px; cursor: pointer; user-select: none; }' +
    '.gchip input { width: auto; margin: 0; }' +
    '.gchip.on { background: var(--azul); border-color: var(--azul); color: #fff; }' +
    '.cuota-calc { font-size: 14px; } .cuota-calc .m { font-size: 22px; font-weight: 700; }' +
    '.cuota-calc .d { color: var(--gris); font-size: 13px; margin-top: 2px; }' +
    '.tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }' +
    '.tag { font-size: 12px; background: var(--crema); border-radius: 999px; padding: 3px 9px; }' +
    '.hist { font-size: 13px; border-top: 1px solid var(--linea); padding: 7px 0; } .hist:first-child { border-top: 0; }' +
    '.hist .t { font-weight: 600; } .hist .s { color: var(--gris); font-size: 12px; }' +
    '.grp { display: flex; align-items: center; gap: 8px; border-top: 1px solid var(--linea); padding: 9px 0; font-size: 14px; }' +
    '.grp:first-child { border-top: 0; } .grp .n { flex: 1; } .grp .s { color: var(--gris); font-size: 12px; }' +
    '.grp button { flex: none; }';
  document.head.appendChild(estilos);

  function opciones(lista, vacio) {
    return (vacio !== undefined ? '<option value="">' + esc(vacio) + '</option>' : '') + lista.map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('');
  }
  function chipsGrupos(cont, disponibles, elegidos, onChange) {
    var sel = elegidos.map(function (x) { return x.toLowerCase(); });
    cont.innerHTML = disponibles.length ? disponibles.map(function (g) {
      var on = sel.indexOf(g.toLowerCase()) >= 0;
      return '<label class="gchip' + (on ? ' on' : '') + '"><input type="checkbox" value="' + esc(g) + '"' + (on ? ' checked' : '') + '>' + esc(g) + '</label>';
    }).join('') : '<span class="muted">Todavía no hay grupos. Se crean en Más → Familias y grupos.</span>';
    cont.onchange = function (ev) {
      if (ev.target.type === 'checkbox') ev.target.parentNode.classList.toggle('on', ev.target.checked);
      if (onChange) onChange();
    };
  }
  function gruposElegidos(cont) {
    return Array.prototype.map.call(cont.querySelectorAll('input:checked'), function (i) { return i.value; }).join(', ');
  }
  function cargarInfoGrupos() {
    return api('adminGrupos', token).then(function (g) { infoGrupos = g; pintarFamiliasDatalist(); return g; });
  }
  function pintarFamiliasDatalist() {
    ['eFamilia', 'aFamilia'].forEach(function (id) {
      var x = document.getElementById(id); if (!x || !infoGrupos) return; var v = x.value;
      x.innerHTML = '<option value="">Sin familia</option>' + infoGrupos.familias.map(function (f) { return f.nombre; }).concat(v && !infoGrupos.familias.some(function (f) { return f.nombre === v; }) ? [v] : [])
        .map(function (n) { return '<option value="' + esc(n).replace(/"/g, '&quot;') + '">' + esc(n) + '</option>'; }).join('');
      x.value = v;
    });
  }

  /* ================= Ficha: resumen de cuota, grupos e historial ================= */
  var cardCuota = document.createElement('div');
  cardCuota.className = 'card'; cardCuota.id = 'fCuotaCard';
  var cardPago = document.getElementById('fPendientes').closest('.card');
  cardPago.parentNode.insertBefore(cardCuota, cardPago);

  var cardHist = document.createElement('div');
  cardHist.className = 'card oculto'; cardHist.id = 'fHistEstados';
  var cardEditar = document.getElementById('fEditarDet').closest('.card');
  cardEditar.parentNode.insertBefore(cardHist, cardEditar);

  // Campos nuevos en "Editar datos"
  var obsLabel = document.getElementById('eObs').previousElementSibling;
  var extra = document.createElement('div');
  extra.innerHTML =
    '<div id="eMotivoBox" class="oculto"><label>Motivo del cambio de estado (queda en el historial)</label><input id="eMotivo" placeholder="Ej.: falta de pago, se mudó, sanción…"></div>' +
    '<div class="fila2"><div><label>Fecha de nacimiento</label><input id="eNac" type="date"></div>' +
    '<div><label>Género</label><select id="eGenero">' + opciones(GENEROS, 'Sin dato') + '</select></div></div>' +
    '<label>Grupo familiar</label><select id="eFamilia"></select><p class="muted" style="margin:4px 0 0">Las familias nuevas se arman con el botón "Familia", arriba en esta ficha.</p>' +
    '<label>Grupos</label><div class="gchips" id="eGrupos"></div>' +
    '<div class="fila2"><div><label>Descuento individual</label><input id="eDescInd" placeholder="Ej.: 20% o 1500"></div>' +
    '<div><label>Motivo del descuento</label><input id="eDescMot"></div></div>';
  obsLabel.parentNode.insertBefore(extra, obsLabel);
  var estadoOriginal = '';
  document.getElementById('eEstado').addEventListener('change', function () {
    document.getElementById('eMotivoBox').classList.toggle('oculto', this.value === estadoOriginal);
  });

  var pintarOriginal = window.pintarFicha;
  window.pintarFicha = function (f) {
    pintarOriginal(f);
    // Resumen de la cuota
    var cc = f.cuotaCalc, tags = [];
    if (f.genero) tags.push(f.genero);
    if (f.familia) tags.push('👪 ' + f.familia);
    String(f.grupos || '').split(',').map(function (x) { return x.trim(); }).filter(String).forEach(function (g) { tags.push(g); });
    cardCuota.innerHTML = '<h3>Cuota mensual</h3>' + (cc ?
      '<div class="cuota-calc"><div class="m">' + esc(cc.montoTxt) + '</div>' +
      (cc.descuento ? '<div class="d">Base ' + esc(cc.baseTxt) + ' − ' + esc(cc.descuentoTxt) + ' (' + esc(cc.detalle) + ')</div>' : '<div class="d">Sin descuentos · categoría ' + esc(f.categoria || 'General') + '</div>') +
      (f.descMotivo && f.descIndividual ? '<div class="d">Motivo del descuento individual: ' + esc(f.descMotivo) + '</div>' : '') + '</div>'
      : '<div class="muted">—</div>') +
      (tags.length ? '<div class="tags">' + tags.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + '</div>' : '');
    // Historial de estados
    var h = f.historial || [];
    cardHist.classList.toggle('oculto', !h.length);
    cardHist.innerHTML = '<h3>Historial de estado</h3>' + h.map(function (x) {
      return '<div class="hist"><span class="t">' + esc(x.tipo) + '</span> · ' + esc(x.fecha) + (x.detalle ? '<div>' + esc(x.detalle) + '</div>' : '') +
        (x.usuario ? '<div class="s">por ' + esc(x.usuario) + '</div>' : '') + '</div>';
    }).join('');
    // Descuento en el historial de cuotas
    var filas = document.querySelectorAll('#fHistorial .cuota');
    f.cuotas.forEach(function (c, i) {
      if (c.descuento && filas[i]) {
        var det = filas[i].querySelector('.det');
        if (det) det.insertAdjacentHTML('beforeend', (det.textContent ? ' · ' : '') + '<span title="Descuento">🏷 ' + esc(c.descuento) + '</span>');
      }
    });
    // Formulario de edición
    estadoOriginal = f.estado || 'Activo';
    document.getElementById('eMotivoBox').classList.add('oculto'); document.getElementById('eMotivo').value = '';
    document.getElementById('eNac').value = f.nacimientoIso || '';
    document.getElementById('eGenero').value = f.genero || '';
    var eF = document.getElementById('eFamilia'); eF.innerHTML = ''; eF.appendChild(new Option(f.familia || 'Sin familia', f.familia || '')); eF.value = f.familia || ''; pintarFamiliasDatalist();
    document.getElementById('eDescInd').value = f.descIndividual || '';
    document.getElementById('eDescMot').value = f.descMotivo || '';
    chipsGrupos(document.getElementById('eGrupos'), f.gruposDisponibles || [], String(f.grupos || '').split(',').map(function (x) { return x.trim(); }).filter(String));
    if (!infoGrupos) cargarInfoGrupos().catch(function () {});
  };

  // Reemplazo el botón Guardar para mandar también los campos nuevos
  var bViejo = document.getElementById('bGuardar');
  var bNuevo = bViejo.cloneNode(true);
  bViejo.parentNode.replaceChild(bNuevo, bViejo);
  bNuevo.addEventListener('click', function () {
    var b = bNuevo, err = document.getElementById('eEditar'); err.textContent = '';
    var datos = {
      Apellido: $('eApellido').value, Nombre: $('eNombre').value, Email: $('eEmail').value, Telefono: $('eTelefono').value, Domicilio: $('eDomicilio').value,
      Categoria: $('eCategoria').value, Estado: $('eEstado').value, Observaciones: $('eObs').value,
      FechaNacimiento: $('eNac').value, Genero: $('eGenero').value, GrupoFamiliar: $('eFamilia').value.trim(),
      Grupos: gruposElegidos($('eGrupos')), DescIndividual: $('eDescInd').value.trim(), DescMotivo: $('eDescMot').value.trim(),
      MotivoEstado: $('eMotivo').value.trim()
    };
    var guardar = function () {
      ocupado(b, true, 'Guardando…');
      api('adminEditar', token, ficha.nro, datos).then(function () { toast('Datos guardados'); socios = []; infoGrupos = null; abrirFicha(ficha.nro, vistaAnterior); })
        .catch(function (e) { err.textContent = msg(e); })
        .then(function () { ocupado(b, false); });
    };
    if (datos.Estado !== estadoOriginal && datos.Estado !== 'Activo') {
      confirmar('¿Pasar a ' + ficha.nombre + ' ' + ficha.apellido + ' a "' + datos.Estado + '"? ' +
        (datos.Estado === 'Baja' ? 'Deja de generar cuotas y no puede entrar a la app.' : 'Deja de generar cuotas hasta que se reactive.'), 'Sí, cambiar', guardar, 'peligro');
    } else guardar();
  });

  /* ================= Alta: campos nuevos ================= */
  var fAlta = document.getElementById('fAlta');
  var obsAlta = fAlta.querySelector('[name=Observaciones]').previousElementSibling;
  var extraAlta = document.createElement('div');
  extraAlta.innerHTML =
    '<label>Género</label><select name="Genero">' + opciones(GENEROS, 'Sin dato') + '</select>' +
    '<label>Grupo familiar</label><select name="GrupoFamiliar" id="aFamilia"><option value="">Sin familia</option></select>' +
    '<label>Grupos</label><div class="gchips" id="aGrupos"></div><input type="hidden" name="Grupos" id="aGruposVal">' +
    '<div class="fila2"><div><label>Descuento individual</label><input name="DescIndividual" placeholder="Ej.: 20% o 1500"></div>' +
    '<div><label>Motivo del descuento</label><input name="DescMotivo"></div></div>';
  obsAlta.parentNode.insertBefore(extraAlta, obsAlta);
  function prepararAlta() {
    var c = document.getElementById('aGrupos');
    var pintar = function () { chipsGrupos(c, infoGrupos ? infoGrupos.grupos.map(function (g) { return g.nombre; }) : [], [], function () { document.getElementById('aGruposVal').value = gruposElegidos(c); }); };
    pintar();
    cargarInfoGrupos().then(pintar).catch(function () {});
  }
  fAlta.addEventListener('reset', function () { setTimeout(function () { document.querySelectorAll('#aGrupos .gchip').forEach(function (x) { x.classList.remove('on'); }); document.getElementById('aGruposVal').value = ''; }, 0); });

  // Al entrar a "Nuevo socio", cargar grupos y familias
  var irPrevio = window.ir;
  window.ir = function (nombre) {
    irPrevio.apply(this, arguments);
    if (nombre === 'alta') prepararAlta();
  };
})();

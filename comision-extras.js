/* Socios CABB — extras del panel de la comisión:
 *  - Notificar un evento a los celulares de los socios
 *  - Mandar un aviso libre a la app y/o por mail, y elegir por dónde sale cada aviso automático (en "Más")
 *  - Actividad reciente: quién hizo qué en el panel (en "Más")
 * Se apoya en comision.js y comision-eventos.js.
 */
(function () {
  var estilos = document.createElement('style');
  estilos.textContent =
    '.reg { border-top: 1px solid var(--linea); padding: 9px 0; font-size: 14px; }' +
    '.reg:first-child { border-top: 0; }' +
    '.reg .t { display: flex; justify-content: space-between; gap: 8px; }' +
    '.reg .u { font-weight: 600; }' +
    '.reg .f { color: var(--gris); font-size: 12px; flex: none; }' +
    '.reg .d { color: var(--gris); font-size: 12px; margin-top: 2px; word-break: break-word; }' +
    '.reg.err .a { color: var(--mal); }' +
    '.av-op { display: flex; gap: 10px; align-items: flex-start; color: var(--tinta); font-size: 15px; margin: 10px 0 0; } .av-op input { width: 20px; height: 20px; flex: none; margin: 1px 0 0; } .av-op small { display: block; color: var(--gris); font-size: 12.5px; }' +
    '.av-it { padding: 12px 0; border-top: 1px solid var(--linea); } .av-it b { font-size: 15px; } .av-it small { display: block; color: var(--gris); font-size: 12.5px; }' +
    '.av-it .c { display: flex; gap: 14px; align-items: center; margin-top: 8px; } .av-it .c label { display: flex; gap: 7px; align-items: center; margin: 0; color: var(--tinta); font-size: 14px; } .av-it .c input { width: 20px; height: 20px; } .av-it .c label:last-child { flex: 1; } .av-it .c select { padding: 8px; font-size: 14px; }';
  document.head.appendChild(estilos);

  function resultadoPush(r) {
    if (!r.dispositivos) return '<p><b>Todavía no hay celulares con avisos activados.</b></p><p class="muted">Cada socio los activa desde su app, con el botón "Activar" de "Avisos en este celular".</p>';
    return '<p><b>Notificación enviada a ' + r.enviadas + ' dispositivo' + (r.enviadas === 1 ? '' : 's') + '.</b></p><p class="muted">' +
      (r.borradas ? r.borradas + ' ya no estaban activos y se quitaron de la lista. ' : '') +
      (r.fallidas ? r.fallidas + ' no se pudieron enviar (se reintenta en el próximo aviso).' : '') + '</p>';
  }

  /* ---------- Botón en el detalle del evento ---------- */
  var edMail = document.getElementById('edMail');
  if (edMail) {
    var b = document.createElement('button');
    b.className = 'btn'; b.id = 'edPush'; b.type = 'button'; b.textContent = 'Notificar a los celulares';
    edMail.parentNode.insertBefore(b, edMail.nextSibling);
    b.addEventListener('click', function () {
      var ev = window.evActual;
      if (!ev) return;
      if (ev.estado !== 'Publicado') { toast('Publicá el evento antes de avisar'); return; }
      confirmar('¿Mandar una notificación de "' + ev.titulo + '" a todos los socios que activaron los avisos en el celular?', 'Mandar', function () {
        ocupado(b, true, 'Enviando…');
        api('adminNotificarEvento', token, ev.id).then(function (r) { modal(resultadoPush(r)); })
          .catch(function (e) { toast(msg(e)); }).then(function () { ocupado(b, false); });
      });
    });
  }

  /* ---------- Tarjetas en "Más" ---------- */
  var vMas = document.getElementById('vMas');
  var antes = document.getElementById('bSalir');
  var cardN = document.createElement('div');
  cardN.className = 'card';
  cardN.innerHTML = '<h3>Mandar un aviso a los socios</h3>' +
    '<label class="av-op"><input type="checkbox" id="nApp" checked><span><b>A la app</b><small id="nSubs">…</small></span></label>' +
    '<label class="av-op"><input type="checkbox" id="nMail"><span><b>Por mail</b><small id="nMails">…</small></span></label>' +
    '<label>Título</label><input id="nTitulo" maxlength="60" placeholder="Ej.: Sede cerrada el lunes">' +
    '<label>Mensaje</label><textarea id="nTexto" rows="2" maxlength="200" placeholder="Hasta 200 caracteres"></textarea>' +
    '<button class="btn" id="nEnviar" type="button">Mandar aviso</button>' +
    '<p class="muted" style="margin:10px 0 0">"A la app" es un aviso que aparece en la pantalla del celular, si el socio instaló la app y lo activó. No usa el número de teléfono: no es SMS ni WhatsApp.</p>';
  var cardC = document.createElement('div');
  cardC.className = 'card';
  cardC.innerHTML = '<details id="avDet"><summary style="font-weight:600;cursor:pointer">Avisos automáticos: app y mail</summary><div id="avCuerpo" style="margin-top:10px"><div class="muted">Cargando…</div></div></details>';
  var cardR = document.createElement('div');
  cardR.className = 'card';
  cardR.innerHTML = '<details id="rDet"><summary style="font-weight:600;cursor:pointer">Actividad reciente del panel</summary>' +
    '<p class="muted">Últimas 100 acciones de la comisión, con los ingresos (también los fallidos). El historial completo queda en la hoja "Registro" de la planilla.</p>' +
    '<div id="rLista"></div></details>';
  vMas.insertBefore(cardN, antes);
  vMas.insertBefore(cardC, antes);
  vMas.insertBefore(cardR, antes);

  function plural(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }
  function cargarSubs() {
    api('adminSuscriptos', token).then(function (s) {
      document.getElementById('nSubs').textContent = s.dispositivos ? plural(s.socios, 'socio la tiene', 'socios la tienen') + ' con los avisos activados' : 'Todavía ningún socio activó los avisos';
    }).catch(function () { document.getElementById('nSubs').textContent = ''; });
    return api('adminCanales', token).then(function (r) { K = r; pintarMails(); if (document.getElementById('avDet').open) pintarCanales(); })
      .catch(function (e) { document.getElementById('nMails').textContent = ''; document.getElementById('avCuerpo').innerHTML = '<div class="error">' + esc(msg(e)) + '</div>'; });
  }
  var K = null;
  function pintarMails() {
    document.getElementById('nMails').textContent = K.conMail + ' de ' + K.socios + ' socios tienen mail · hoy se pueden mandar ' + K.cupo + ' mails más' + (K.enCola ? ' · ' + K.enCola + ' en espera' : '');
  }
  function pintarCanales() {
    document.getElementById('avCuerpo').innerHTML = '<div class="muted">Elegí por dónde le llega cada aviso al socio. Gmail deja mandar una cantidad limitada de mails por día (hoy quedan ' + K.cupo + '), así que conviene usar el mail para lo importante.' +
      (K.enCola ? ' Hay ' + plural(K.enCola, 'mail en espera, sale', 'mails en espera, salen') + ' con el próximo envío diario.' : '') + '</div>' +
      K.avisos.map(function (a) {
        return '<div class="av-it" data-av="' + esc(a.id) + '"><b>' + esc(a.nombre) + '</b><small>' + esc(a.detalle) + '</small><div class="c"><label><input type="checkbox"' + (a.app ? ' checked' : '') + '> App</label><label>Mail <select>' +
          [['no', 'No'], ['siempre', 'Sí, siempre'], ['falta', 'Solo si no le llega a la app']].map(function (o) { return '<option value="' + o[0] + '"' + (a.mail === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label></div></div>';
      }).join('') + '<button class="btn" id="avGuardar" type="button">Guardar</button><div class="error" id="avErr" style="min-height:0"></div>';
  }
  document.getElementById('avDet').addEventListener('toggle', function () { if (this.open && K) pintarCanales(); });
  cardC.addEventListener('click', function (ev) {
    var bt = ev.target; if (bt.id !== 'avGuardar') return;
    var d = {}, mudo = [];
    cardC.querySelectorAll('[data-av]').forEach(function (x) {
      var o = { app: x.querySelector('input').checked, mail: x.querySelector('select').value }; d[x.dataset.av] = o;
      if (!o.app && o.mail === 'no') mudo.push(x.querySelector('b').textContent);
    });
    var guardar = function () {
      ocupado(bt, true, 'Guardando…');
      api('adminGuardarCanales', token, d).then(function (r) { K = r; pintarMails(); pintarCanales(); toast('Guardado'); })
        .catch(function (e) { document.getElementById('avErr').textContent = msg(e); ocupado(bt, false); });
    };
    if (mudo.length) confirmar('Sin app ni mail, el socio no se entera de: <b>' + mudo.map(esc).join(', ') + '</b>. ¿Guardar igual?', 'Guardar', guardar); else guardar();
  });
  function cargarRegistro() {
    var l = document.getElementById('rLista');
    l.innerHTML = '<div class="muted">Cargando…</div>';
    api('adminRegistro', token).then(function (rs) {
      l.innerHTML = rs.length ? rs.map(function (r) {
        var err = r.resultado !== 'OK';
        return '<div class="reg' + (err ? ' err' : '') + '"><div class="t"><div><span class="u">' + esc(r.usuario) + '</span> · <span class="a">' + esc(r.accion) + '</span></div>' +
          '<div class="f">' + esc(r.fecha) + '</div></div>' +
          ((r.detalle || err) ? '<div class="d">' + esc(r.detalle) + (err ? (r.detalle ? ' · ' : '') + esc(r.resultado) : '') + '</div>' : '') + '</div>';
      }).join('') : '<div class="muted">Sin actividad registrada todavía.</div>';
    }).catch(function (e) { l.innerHTML = '<div class="error">' + esc(msg(e)) + '</div>'; });
  }
  document.getElementById('rDet').addEventListener('toggle', function () { if (this.open) cargarRegistro(); });

  document.getElementById('nEnviar').addEventListener('click', function () {
    var bt = this, ti = document.getElementById('nTitulo').value.trim(), tx = document.getElementById('nTexto').value.trim();
    var app = document.getElementById('nApp').checked, mail = document.getElementById('nMail').checked;
    if (!ti || !tx) { toast('Completá el título y el mensaje'); return; }
    if (!app && !mail) { toast('Elegí si va a la app, por mail o por los dos'); return; }
    confirmar('¿Mandar "' + esc(ti) + '" ' + (app && mail ? 'a la app y por mail' : app ? 'a la app' : 'por mail') + ' a todos los socios?', 'Mandar', function () {
      ocupado(bt, true, mail ? 'Enviando, puede tardar un par de minutos…' : 'Enviando…');
      api('adminAvisoATodos', token, ti, tx, { app: app, mail: mail }).then(function (r) {
        var m = r.mail, h = r.app ? resultadoPush(r.app) : '';
        if (m) h += '<p><b>' + plural(m.enviados, 'mail enviado', 'mails enviados') + '.</b></p><p class="muted">' + (m.enCola ? plural(m.enCola, 'quedó en espera por el límite diario de Gmail y sale', 'quedaron en espera por el límite diario de Gmail y salen') + ' solo' + (m.enCola === 1 ? '' : 's') + ' en los próximos días. ' : '') +
          (m.sinMail ? plural(m.sinMail, 'socio no tiene', 'socios no tienen') + ' mail cargado. ' : '') + (m.fallidos ? plural(m.fallidos, 'mail falló', 'mails fallaron') + ': revisá esas direcciones.' : '') + '</p>';
        modal(h); document.getElementById('nTitulo').value = ''; document.getElementById('nTexto').value = '';
        cargarSubs();
      }).catch(function (e) { toast(msg(e)); }).then(function () { ocupado(bt, false); });
    });
  });
  document.getElementById('nMail').addEventListener('change', function () {
    var t = document.getElementById('nTexto'); t.maxLength = this.checked ? 2000 : 200; t.rows = this.checked ? 5 : 2;
    t.placeholder = this.checked ? 'Hasta 2000 caracteres. A la app llega el comienzo.' : 'Hasta 200 caracteres'; if (!this.checked) t.value = t.value.slice(0, 200);
  });

  // Al entrar a "Más", actualizar contador (y registro si está abierto)
  var irOriginal = window.ir;
  window.ir = function (nombre) {
    irOriginal.apply(this, arguments);
    if (nombre === 'mas') { cargarSubs(); if (document.getElementById('rDet').open) cargarRegistro(); }
  };
})();

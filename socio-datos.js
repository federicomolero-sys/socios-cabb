/* Socios CABB — "Olvidé mi clave", Mis datos, tamaño de letra y agenda del club. */
(function () {
  function $id(i) { return document.getElementById(i); }
  function e(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML.replace(/"/g, '&quot;'); }
  var css = document.createElement('style');
  css.textContent = '.le-b{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.le-b button{border:1px solid var(--linea);background:#fff;border-radius:10px;min-height:56px;color:var(--tinta);font-weight:600}.le-b button[aria-pressed=true]{border:2px solid var(--verde);background:#eef5ec;color:var(--verde)}' +
    '.ag-c{display:flex;gap:6px;margin-bottom:12px;flex-wrap:wrap}.ag-c button{border:1px solid var(--linea);background:#fff;border-radius:999px;padding:9px 14px;font-size:13px;font-weight:600;color:var(--gris)}.ag-c button[aria-pressed=true]{background:var(--verde);color:#fff;border-color:var(--verde)}' +
    '.ag-m{font-size:13px;font-weight:700;color:var(--gris);margin:14px 0 4px}.ag-m:first-child{margin-top:0}.ag-f{display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px solid var(--linea)}.ag-m + .ag-f{border-top:0}.ag-d{width:46px;flex:none;text-align:center;background:var(--crema);border-radius:10px;padding:5px 0;font-size:11px;color:var(--gris);line-height:1.25}.ag-d b{display:block;font-size:18px;color:var(--verde)}.ag-f.hoy .ag-d{background:var(--verde);color:#fff}.ag-f.hoy .ag-d b{color:#fff}.ag-f .i{flex:1;min-width:0;font-size:14px}.ag-f .i b{display:block}.ag-f .i small{color:var(--gris);font-size:12.5px}.ag-f .cal{border:0;background:none;font-size:20px;min-width:44px;min-height:44px}' +
    '.pend{background:#fdf1d8;border-radius:10px;padding:10px 12px;font-size:13.5px;margin:0 0 12px;color:#6b4700}.cod{letter-spacing:.35em;font-size:22px!important;text-align:center;font-weight:700}';
  document.head.appendChild(css);

  /* ---------- Tamaño de letra: queda guardado en este celular ---------- */
  var TAM = [['1', 'Normal', 15], ['1.15', 'Grande', 18], ['1.3', 'Muy grande', 21]];
  function tam() { try { return localStorage.getItem('cabb_letra') || '1'; } catch (x) { return '1'; } }
  function aplicarTam(v) { document.body.style.zoom = v === '1' ? '' : v; }
  aplicarTam(tam());

  /* ---------- Olvidé mi clave ---------- */
  var fL = $id('fLogin'), ayuda = fL.parentNode.querySelector('p.muted');
  ayuda.innerHTML = '<button type="button" class="link" id="olB">Olvidé mi clave o todavía no tengo</button>';
  var ol = document.createElement('div'); ol.className = 'oculto'; fL.parentNode.appendChild(ol); var hermanos = [].filter.call(fL.parentNode.children, function (x) { return x !== ol; });
  function verOl(si) { hermanos.forEach(function (x) { x.classList.toggle('oculto', si); }); ol.classList.toggle('oculto', !si); if (!si) ol.innerHTML = ''; }
  $id('olB').addEventListener('click', function () {
    verOl(true);
    ol.innerHTML = '<h2>Poner una clave nueva</h2><div class="muted">Te mandamos un código de 6 números al mail que tiene el Círculo.</div><form id="olF"><label for="olD">Tu DNI (sin puntos)</label><input id="olD" inputmode="numeric" autocomplete="username" required value="' + e($id('dni').value) + '"><button class="btn" type="submit">Mandame el código</button><div class="error" id="olE" role="alert"></div></form><button type="button" class="link" id="olV">‹ Volver</button>';
    $id('olV').onclick = function () { verOl(false); }; $id('olD').focus();
    $id('olF').onsubmit = function (ev) {
      ev.preventDefault(); var d = $id('olD').value.replace(/\D/g, ''), b = this.querySelector('.btn'); $id('olE').textContent = ''; b.disabled = true; b.textContent = 'Mandando…';
      api('olvideClave', d).then(function () { paso2(d); }).catch(function (x) { b.disabled = false; b.textContent = 'Mandame el código'; $id('olE').textContent = msgError(x); });
    };
  });
  function paso2(dni) {
    ol.innerHTML = '<h2>Revisá tu mail 📬</h2><div class="muted">Si ese DNI es de un socio con mail cargado, en un minuto te llega el código. Fijate también en Correo no deseado.</div><form id="olG"><label for="olC">Código de 6 números</label><input id="olC" class="cod" inputmode="numeric" autocomplete="one-time-code" maxlength="7" required><label for="olN">Clave nueva</label><input id="olN" type="password" autocomplete="new-password" autocapitalize="characters" required><div class="muted" style="margin-top:6px">Mínimo 8 caracteres, con letras y números. No uses tu DNI.</div><button class="btn" type="submit">Guardar y entrar</button><div class="error" id="olE" role="alert"></div></form>' +
      '<div class="muted">¿No te llegó? Puede que no tengamos tu mail: pedile la clave a la comisión.</div><button type="button" class="link" id="olV" style="margin-top:10px">‹ Volver</button>';
    if (window.ponerOjitos) ponerOjitos(); $id('olV').onclick = function () { verOl(false); }; $id('olC').focus();
    $id('olG').onsubmit = function (ev) {
      ev.preventDefault(); var n = $id('olN').value.trim().toUpperCase(), b = this.querySelector('.btn'), er = $id('olE'); er.textContent = '';
      if (n.length < 8 || !/[A-ZÑ]/.test(n) || !/[0-9]/.test(n)) { er.textContent = 'La clave tiene que tener al menos 8 caracteres, con letras y números.'; return; }
      b.disabled = true; b.textContent = 'Guardando…';
      api('olvideClaveCambiar', dni, $id('olC').value, n).then(function () { return api('login', dni, n); }).then(function (r) { verOl(false); guardarToken(r.token); pintar(r.datos); }).catch(function (x) { b.disabled = false; b.textContent = 'Guardar y entrar'; er.textContent = msgError(x); });
    };
  }

  /* ---------- Perfil: mis datos y letra ---------- */
  var per = $id('sec-perfil'); if (!per) return;
  var cD = document.createElement('div'); cD.className = 'card'; cD.id = 'mdC';
  var cT = document.createElement('div'); cT.className = 'card'; cT.innerHTML = '<h2>🔎 Tamaño de la letra</h2><div class="le-b">' + TAM.map(function (t) { return '<button type="button" data-l="' + t[0] + '" style="font-size:' + t[2] + 'px">' + t[1] + '</button>'; }).join('') + '</div>';
  function marcaT() { cT.querySelectorAll('[data-l]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.l === tam())); }); } marcaT();
  cT.addEventListener('click', function (ev) { var b = ev.target.closest('[data-l]'); if (!b) return; try { localStorage.setItem('cabb_letra', b.dataset.l); } catch (x) {} aplicarTam(b.dataset.l); marcaT(); });
  function ubicar() { var m = $id('bMisDatos'); if (m && m.parentNode === per) { if (m.nextSibling !== cD) per.insertBefore(cD, m.nextSibling); } else if (!cD.parentNode) per.appendChild(cD); if (cD.nextSibling !== cT) per.insertBefore(cT, cD.nextSibling); }
  var M = null, NOM = { Email: 'Mail', Telefono: 'Teléfono', Domicilio: 'Domicilio' };
  function pintarD(edita) {
    var p = M.pendiente;
    if (!edita) {
      cD.innerHTML = '<h2>📇 Mis datos de contacto</h2>' + (p ? '<div class="pend">Le pediste a la comisión este cambio: ' + Object.keys(p).map(function (k) { return '<b>' + NOM[k] + '</b>: ' + e(p[k] || '(vacío)'); }).join(' · ') + '. Falta que lo aprueben.</div>' : '') + '<dl class="perfil-d">' + Object.keys(NOM).map(function (k) { return '<dt>' + NOM[k] + '</dt><dd style="overflow-wrap:anywhere">' + e(M.datos[k] || 'Sin cargar') + '</dd>'; }).join('') + '</dl><button type="button" class="btn sec" id="mdE">Corregir mis datos</button>';
      $id('mdE').onclick = function () { pintarD(true); }; return;
    }
    var v = Object.assign({}, M.datos, p || {});
    cD.innerHTML = '<h2>📇 Corregir mis datos</h2><form><label for="md1">Mail</label><input id="md1" type="email" autocomplete="email" maxlength="120" value="' + e(v.Email) + '"><label for="md2">Teléfono</label><input id="md2" type="tel" autocomplete="tel" maxlength="40" value="' + e(v.Telefono) + '"><label for="md3">Domicilio</label><input id="md3" autocomplete="street-address" maxlength="120" value="' + e(v.Domicilio) + '"><div class="muted" style="margin-top:8px">La comisión lo revisa y lo aprueba.</div><button class="btn" type="submit">Pedir el cambio</button><button class="btn sec" type="button" style="margin-top:8px">Cancelar</button><div class="error" role="alert"></div></form>';
    cD.querySelector('.sec').onclick = function () { pintarD(); };
    cD.querySelector('form').onsubmit = function (ev) {
      ev.preventDefault(); var b = this.querySelector('.btn'), er = this.querySelector('.error'); b.disabled = true; er.textContent = '';
      api('pedirCambioDatos', token, { Email: $id('md1').value, Telefono: $id('md2').value, Domicilio: $id('md3').value }).then(function () { return api('misDatos', token); }).then(function (r) { M = r; pintarD(); }).catch(function (x) { b.disabled = false; if (!sesionVencida(x)) er.textContent = msgError(x); });
    };
  }

  /* ---------- Agenda: arriba de todo en Eventos ---------- */
  var cA = document.createElement('div'); cA.className = 'card'; cA.id = 'agC'; var A = null, filtro = 'mio', todo = false, MES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' '), DIA = 'dom lun mar mié jue vie sáb'.split(' ');
  function fecha(iso) { var p = iso.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
  function gcal(x) { // link para sumarlo al calendario de Google
    var d = x.d.replace(/-/g, ''), f; if (/^\d\d?:\d\d/.test(x.h)) { var h = x.h.split(':'), t = x.f && /^\d\d?:\d\d/.test(x.f) ? x.f.split(':') : [Math.min(23, +h[0] + 2), h[1]], z = function (n) { return ('0' + parseInt(n, 10)).slice(-2); }; f = d + 'T' + z(h[0]) + z(h[1]) + '00/' + d + 'T' + z(t[0]) + z(t[1]) + '00'; } else { var s = fecha(x.d); s.setDate(s.getDate() + 1); f = d + '/' + s.getFullYear() + ('0' + (s.getMonth() + 1)).slice(-2) + ('0' + s.getDate()).slice(-2); }
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(x.n + ' · Círculo de Ajedrez') + '&dates=' + f + '&ctz=America/Argentina/Buenos_Aires&details=' + encodeURIComponent(x.s || '');
  }
  function pintarA() {
    var hayMias = A.lista.some(function (x) { return x.mia; }), l = A.lista.filter(function (x) { return filtro === 'todo' || x.t !== 'clase' || (filtro === 'mio' && x.mia); }), n = todo ? l.length : 6, mes = '';
    cA.innerHTML = '<h2>📅 Agenda del club</h2><div class="ag-c"><button type="button" data-g="mio">' + (hayMias ? 'Lo mío' : 'Torneos y eventos') + '</button><button type="button" data-g="todo">Todo, con clases</button></div>' + (l.length ? l.slice(0, n).map(function (x) {
      var d = fecha(x.d), m = MES[d.getMonth()], c = m !== mes ? '<div class="ag-m">' + m.charAt(0).toUpperCase() + m.slice(1) + '</div>' : ''; mes = m;
      return c + '<div class="ag-f' + (x.d === A.hoy ? ' hoy' : '') + '"><div class="ag-d">' + (x.d === A.hoy ? 'HOY' : DIA[d.getDay()]) + '<b>' + d.getDate() + '</b></div><div class="i"><b>' + { evento: '🏆 ', torneo: '♟️ ', clase: '🎓 ' }[x.t] + e(x.n) + '</b><small>' + e([x.h ? x.h + (x.f ? ' a ' + x.f : '') + ' h' : '', x.s].filter(String).join(' · ')) + '</small></div><a class="cal" target="_blank" rel="noopener" style="text-decoration:none;display:flex;align-items:center;justify-content:center" href="' + e(gcal(x)) + '" aria-label="Sumar ' + e(x.n) + ' a mi calendario" title="Sumar a mi calendario">➕</a></div>';
    }).join('') : '<div class="muted">Por ahora no hay nada agendado.</div>') + (l.length > n ? '<button type="button" class="link" data-g="mas" style="margin-top:8px">Ver ' + (l.length - n) + ' más</button>' : '') + (l.length ? '<div class="muted" style="margin-top:8px">Con ➕ lo sumás al calendario de tu celular.</div>' : '');
    cA.querySelectorAll('.ag-c [data-g]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.g === filtro)); });
  }
  cA.addEventListener('click', function (ev) { var g = ev.target.dataset && ev.target.dataset.g; if (!g) return; if (g === 'mas') todo = true; else { filtro = g; todo = false; } pintarA(); });

  var T = null; function cargar() {
    ubicar(); var ev = $id('sec-eventos'); if (cA.parentNode !== ev) ev.insertBefore(cA, ev.children[1] || null);
    if (!token) return; if (!M) cD.innerHTML = '<div class="muted">Cargando…</div>'; if (!A) cA.innerHTML = '<div class="muted">Cargando…</div>';
    api('misDatos', token).then(function (r) { M = r; if (!cD.querySelector('form')) pintarD(); }).catch(function (x) { if (!M && !sesionVencida(x)) cD.innerHTML = '<div class="error">' + e(msgError(x)) + '</div>'; });
    api('agendaSocio', token).then(function (r) { A = r; pintarA(); }).catch(function (x) { if (!A && !sesionVencida(x)) cA.innerHTML = '<div class="error">' + e(msgError(x)) + '</div>'; });
  }
  var pPrev = window.pintar; window.pintar = pintar = function () { var r = pPrev.apply(this, arguments); if (!T) T = setTimeout(function () { T = null; cargar(); }, 80); return r; };
  var gt = window.guardarToken; window.guardarToken = guardarToken = function (t) { M = A = null; cD.innerHTML = cA.innerHTML = ''; return gt.apply(this, arguments); };
})();

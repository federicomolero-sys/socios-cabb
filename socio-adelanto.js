/* Pagar cuotas por adelantado: el socio elige cuántos meses, ve el total y avisa que pagó. */
(function () {
  var st = document.createElement('style');
  st.textContent = '.ad-n{display:flex;align-items:center;gap:10px;margin:12px 0 4px}.ad-n button{width:52px;height:52px;flex:none;border:1px solid var(--verde);border-radius:12px;background:#fff;color:var(--verde);font-size:24px;line-height:1}.ad-n button:disabled{opacity:.35}.ad-n div{flex:1;text-align:center;font-size:20px;font-weight:700}.ad-n small{display:block;font-weight:400;font-size:13.5px;color:var(--gris)}' +
    '.ad-t{border-top:1px solid var(--linea);margin-top:12px;padding-top:4px}.ad-t div{display:flex;justify-content:space-between;gap:10px;padding:5px 0;font-size:14.5px}.ad-t .to{font-size:19px;font-weight:700}';
  document.head.appendChild(st);
  var c = document.createElement('div'); c.className = 'card oculto'; c.id = 'bAdel';
  var D = null, n = 1, abierto = false, firma = '', T = null, enviando = false;
  function $id(i) { return document.getElementById(i); }
  function pl(x) { return '$ ' + Math.round(x).toLocaleString('es-AR'); }
  function total() { return D.pendTotal + D.meses.slice(0, n).reduce(function (t, x) { return t + x.m; }, 0); }
  function rango() { return n === 1 ? D.meses[0].l : 'De ' + D.meses[0].l.toLowerCase() + ' a ' + D.meses[n - 1].l.toLowerCase(); }
  function pintarA() {
    var si = D && (D.avisado || D.activo); c.classList.toggle('oculto', !si); if (!si) return;
    if (D.avisado) { c.innerHTML = '<h2>📆 Pagar por adelantado</h2><div class="okmsg" style="margin-top:4px">Recibimos tu aviso: ' + esc(D.avisado) + '.</div><div class="muted" style="margin-top:6px">Te llegará el comprobante cuando el pago esté confirmado.</div>'; return; }
    if (!abierto) { c.innerHTML = '<h2>📆 Pagar por adelantado</h2><div class="muted">Pagá juntos los meses que quieras, al valor de hoy.</div><button type="button" class="btn sec" id="adAb" style="margin-top:12px">Elegir los meses</button>'; return; }
    n = Math.min(Math.max(1, n), D.meses.length);
    c.innerHTML = '<h2>📆 Pagar por adelantado</h2><div class="muted">¿Cuántos meses querés pagar?</div><div class="ad-n"><button type="button" id="adMe" aria-label="Un mes menos">−</button><div id="adN" aria-live="polite"></div><button type="button" id="adMa" aria-label="Un mes más">+</button></div><div class="ad-t" id="adT"></div>' +
      '<form id="adF">' + ($id('pDatos') && $id('pDatos').innerHTML ? '<div style="margin-top:10px">' + $id('pDatos').innerHTML + '</div>' : '') +
      '<label for="adM">¿Cómo pagaste?</label><select id="adM">' + (window.datos && datos.medios || ['Transferencia', 'Efectivo']).map(function (m) { return '<option>' + esc(m) + '</option>'; }).join('') + '</select>' +
      '<label for="adC">Comprobante (opcional)</label><input type="file" id="adC" accept="image/*,application/pdf"><label for="adO">Comentario (opcional)</label><input id="adO" maxlength="300"><button class="btn" id="adOk" type="submit"></button><div class="error" id="adE" role="alert"></div></form><button type="button" class="link" id="adCe" style="margin-top:12px;min-height:44px">Ahora no</button>';
    cuenta();
  }
  function cuenta() {
    var t = total(), p = D.meses.slice(0, n), par = p.reduce(function (a, x) { return a + x.m; }, 0);
    $id('adN').innerHTML = n + (n === 1 ? ' mes' : ' meses') + '<small>' + esc(rango()) + '</small>'; $id('adMe').disabled = n <= 1; $id('adMa').disabled = n >= D.meses.length;
    $id('adT').innerHTML = (D.pend ? '<div><span>' + (n === 1 ? '1 mes' : n + ' meses') + '</span><span>' + pl(par) + '</span></div><div><span>Lo que tenés pendiente</span><span>' + pl(D.pendTotal) + '</span></div>' : '') + '<div class="to"><span>Total</span><span>' + pl(t) + '</span></div>';
    $id('adOk').textContent = 'Ya pagué ' + pl(t) + ': avisar';
  }
  c.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b || enviando) return;
    if (b.id === 'adAb') { abierto = true; pintarA(); } else if (b.id === 'adCe') { abierto = false; pintarA(); }
    else if (b.id === 'adMe' && n > 1) { n--; cuenta(); } else if (b.id === 'adMa' && n < D.meses.length) { n++; cuenta(); }
  });
  c.addEventListener('submit', function (ev) {
    ev.preventDefault(); if (enviando) return; var b = $id('adOk'), er = $id('adE'), txt = b.textContent; er.textContent = ''; b.disabled = true; b.textContent = 'Enviando…'; enviando = true;
    leerComprobante($id('adC')).then(function (a) { return api('avisarAdelanto', token, { n: n, total: total(), medio: $id('adM').value, comentario: $id('adO').value, archivo: a }); }).then(function () {
      enviando = false; abierto = false; D.avisado = (n === 1 ? D.meses[0].l : n + ' meses, d' + rango().slice(1)) + ' (' + pl(total()) + ')'; pintarA(); c.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if ($id('dAviso')) $id('dAviso').classList.remove('oculto'); firma = ''; n = 1; cargar();
    }).catch(function (x) { enviando = false; if (sesionVencida(x)) return; b.disabled = false; b.textContent = txt; er.textContent = msgError(x); if (/total cambió/.test(msgError(x))) { abierto = false; firma = ''; setTimeout(cargar, 4000); } });
  });
  function cargar() {
    var a = $id('bAviso'); if (a && c.previousElementSibling !== a) a.parentNode.insertBefore(c, a.nextSibling); if (!token) return;
    api('adelantoSocio', token).then(function (r) { if (enviando) return; var f = JSON.stringify(r); if (f === firma) return; firma = f; D = r; pintarA(); }).catch(function (x) { sesionVencida(x); });
  }
  var pPrev = window.pintar; window.pintar = pintar = function () { var r = pPrev.apply(this, arguments); if (!T) T = setTimeout(function () { T = null; cargar(); }, 90); return r; };
  var gt = window.guardarToken; window.guardarToken = guardarToken = function () { D = null; firma = ''; n = 1; abierto = false; c.classList.add('oculto'); c.innerHTML = ''; return gt.apply(this, arguments); };
})();

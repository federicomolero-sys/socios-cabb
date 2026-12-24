/* Torneos CABB — piezas que comparten la app de la comisión y la de los socios:
 * tabla acumulativa, posiciones y rondas de un torneo, y el podio (en pantalla y como imagen).
 */
(function () {
  function e(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML.replace(/"/g, '&quot;'); }
  function num(n) { return n === null || n === undefined ? '' : String(Math.round(n * 100) / 100).replace('.', ','); }
  function clave(n) { return String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, ''); }
  function nombreLargo(n) { var p = String(n || '').split(','); return p.length > 1 ? p[1].trim() + ' ' + p[0].trim() : p[0].trim(); }
  var css = document.createElement('style');
  css.textContent =
    '.tq-w{overflow-x:auto;background:#fff;border:1px solid var(--linea);border-radius:12px}.tq{width:100%;border-collapse:separate;border-spacing:0;font-size:14px}.tq th{font-size:11px;color:var(--gris);font-weight:600;padding:9px 6px;text-align:center;border-bottom:1px solid var(--linea);white-space:nowrap}.tq td{padding:10px 6px;border-bottom:1px solid var(--linea);text-align:center;white-space:nowrap}.tq tr:last-child td{border-bottom:0}' +
    '.tq .n{text-align:left;font-weight:600;min-width:118px;white-space:normal;line-height:1.2}.tq th.n{font-weight:600}.tq .p{width:34px;color:var(--gris);font-weight:700}.tq .t{font-weight:800;font-size:15px}.tq .fj{position:sticky;left:0;background:#fff;z-index:1}.tq .fj2{position:sticky;left:34px;background:#fff;z-index:1;box-shadow:1px 0 0 var(--linea)}' +
    '.tq tr.yo td{background:#fff6dc}.tq tr.cl td.p{box-shadow:inset 3px 0 0 var(--ok)}.tq tr[data-j]{cursor:pointer}.tq .co{color:#a86b00;font-weight:700}.tq .no{color:#c9c5ba}.tq .m1,.tq .m2,.tq .m3{display:inline-flex;width:24px;height:24px;border-radius:50%;align-items:center;justify-content:center;color:#3b2f0b;font-size:13px}.tq .m1{background:linear-gradient(160deg,#f7e3a1,#cfa740)}.tq .m2{background:linear-gradient(160deg,#eef1f4,#aab4bd)}.tq .m3{background:linear-gradient(160deg,#eec9a3,#b97a43)}' +
    '.tq-ms{background:#fff;border:1px solid var(--linea);border-radius:12px;overflow:hidden}.tq-m{display:grid;grid-template-columns:30px 1fr 54px 1fr;gap:6px;align-items:center;padding:10px;border-top:1px solid var(--linea);font-size:14px}.tq-m:first-child{border-top:0}.tq-m .x{color:var(--gris);font-size:12px;text-align:center}.tq-m .r{text-align:center;font-weight:700;background:var(--crema);border-radius:8px;padding:5px 2px;font-size:13px}.tq-m .b{text-align:right}.tq-m .g{font-weight:700}.tq-m.yo{background:#fff6dc}' +
    '.tq-pod{border-radius:16px;overflow:hidden;margin-bottom:12px;box-shadow:0 6px 20px rgba(15,31,23,.18)}.tq-pod svg{display:block;width:100%;height:auto}.tq-nota{font-size:12.5px;color:var(--gris);margin:8px 4px}';
  document.head.appendChild(css);

  function medalla(p) { return p >= 1 && p <= 3 ? '<span class="m' + p + '">' + p + '</span>' : p; }
  css.textContent += '.tq-up,.tq-dn{display:inline-block;font-size:11px;font-weight:700;border-radius:999px;padding:1px 7px;margin-left:6px;white-space:nowrap}.tq-up{background:#dcefe3;color:#2e7d4f}.tq-dn{background:#fbe0de;color:#b3261e}.tq-in{background:#fff;border:1px solid var(--linea);border-radius:12px;padding:10px 12px;margin:10px 0;font-size:14px}.tq-in div{padding:3px 0}.tq-in summary{cursor:pointer;font-weight:600;color:var(--azul2)}.tq-in p{margin:8px 0 2px;white-space:pre-line;line-height:1.5}';
  function esta(l, k) { return (l || []).some(function (j) { return j.k === k; }); }
  function marca(t, k) { return esta(t.asc, k) ? '<span class="tq-up">▲ asciende</span>' : esta(t.desc, k) ? '<span class="tq-dn">▼ desciende</span>' : ''; }
  function ptsTxt(n) { return num(n) + (n === 1 ? ' punto' : ' puntos'); }
  // Ritmo, reglas y qué hace falta para mantener la categoría
  function info(t) {
    return '<div class="tq-in"><div>⏱️ <b>Ritmo:</b> ' + (t.ritmo ? e(t.ritmo) : '<span style="color:var(--aviso);font-weight:600">a confirmar</span>') + (t.arbitro ? ' · Árbitro: ' + e(t.arbitro) : '') + '</div>' + (t.mantiene !== null && t.mantiene !== undefined ? '<div>🛡️ <b>Mantiene la categoría</b> con ' + ptsTxt(t.mantiene) + ' o más</div>' : '') +
      ((t.asc || []).length ? '<div>▲ <b>Asciende' + (t.asc.length > 1 ? 'n' : '') + (t.subeA ? ' a ' + e(t.subeA) : '') + ':</b> ' + t.asc.map(function (j) { return e(nombreLargo(j.n)); }).join(', ') + '</div>' : '') + ((t.desc || []).length ? '<div>▼ <b>Desciende' + (t.desc.length > 1 ? 'n' : '') + (t.bajaA ? ' a ' + e(t.bajaA) : '') + ':</b> ' + t.desc.map(function (j) { return e(nombreLargo(j.n)); }).join(', ') + '</div>' : '') +
      (t.reglas ? '<details style="margin-top:4px"><summary>📜 Reglas del torneo</summary><p>' + e(t.reglas) + '</p></details>' : '') + '</div>';
  }

  // Tabla acumulativa. o: { yo, tocar } — tocar: las filas se pueden abrir
  function tablaCircuito(c, o) {
    o = o || {}; var f = c.fechas.filter(function (x) { return x.jugadores; }), cl = c.cfg.clasifican;
    return '<div class="tq-w"><table class="tq"><tr><th class="p fj">#</th><th class="n fj2">Jugador</th><th>Total</th>' + f.map(function (x, i) { return '<th title="' + e(x.nombre) + '">' + (i + 1) + 'ª</th>'; }).join('') + '<th title="Fechas jugadas">Jug.</th></tr>' +
      c.tabla.map(function (j) {
        return '<tr' + (o.tocar ? ' data-j="' + e(j.k) + '"' : '') + ' class="' + (j.k === o.yo ? 'yo ' : '') + (cl && j.pos <= cl ? 'cl' : '') + '"><td class="p fj">' + medalla(j.pos) + '</td><td class="n fj2">' + e(j.n) + '</td><td class="t">' + num(j.t) + (j.bono && o.tocar ? '<span class="co">*</span>' : '') + '</td>' +
          f.map(function (x) { var y = j.f[x.id]; return '<td' + (y ? (y.o !== undefined && o.tocar ? ' class="co"' : '') : ' class="no"') + '>' + (y ? num(y.p) : '–') + '</td>'; }).join('') + '<td>' + j.jug + '</td></tr>';
      }).join('') + '</table></div>' + (cl ? '<div class="tq-nota"><span style="display:inline-block;width:3px;height:12px;background:var(--ok);vertical-align:-1px;margin-right:6px"></span>Clasifican los primeros ' + cl + '</div>' : '');
  }
  function posiciones(t, yo) {
    var d = t.datos; if (!d || !d.filas.length) return '<div class="tq-nota">Todavía no hay posiciones.</div>';
    var ds = [0, 1, 2].filter(function (i) { return d.filas.some(function (f) { return f[4 + i]; }); });
    return '<div class="tq-w"><table class="tq"><tr><th class="p">#</th><th class="n">Jugador</th><th>Puntos</th>' + ds.map(function (i) { return '<th title="' + e(d.des[i] || '') + '">Des ' + (i + 1) + '</th>'; }).join('') + '</tr>' +
      d.filas.map(function (f) { return '<tr class="' + (clave(f[1]) === yo ? 'yo' : '') + '"><td class="p">' + medalla(f[0]) + '</td><td class="n">' + e(f[1]) + (f[2] ? ' <span style="font-weight:400;color:var(--gris);font-size:12px">' + f[2] + '</span>' : '') + marca(t, clave(f[1])) + '</td><td class="t">' + num(f[3]) + '</td>' + ds.map(function (i) { return '<td>' + num(f[4 + i]) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>' +
      (ds.length && d.des.some(String) ? '<div class="tq-nota">' + ds.map(function (i) { return 'Des ' + (i + 1) + ': ' + e(String(d.des[i]).replace(/\s*\(.*/, '')); }).join(' · ') + '</div>' : '');
  }
  function mesas(t, yo) {
    var d = t.datos; if (!d || !d.mesas || !d.mesas.length) return '';
    return '<div class="tq-ms">' + d.mesas.map(function (m) {
      var r = String(m[3] || ''), g = /^1\s*-\s*0/.test(r) ? 1 : /^0\s*-\s*1/.test(r) ? 2 : 0;
      return '<div class="tq-m' + (yo && (clave(m[1]) === yo || clave(m[2]) === yo) ? ' yo' : '') + '"><span class="x">' + e(m[0]) + '</span><span class="' + (g === 1 ? 'g' : '') + '">' + e(m[1]) + '</span><span class="r">' + (e(r) || '–') + '</span><span class="b ' + (g === 2 ? 'g' : '') + '">' + e(m[2] || 'libre') + '</span></div>';
    }).join('') + '</div><div class="tq-nota">Mesa · blancas a la izquierda · negras a la derecha</div>';
  }

  /* ---------- Auspiciantes ---------- */
  css.textContent += '.au-l{background:#fff;border:1px solid var(--linea);border-radius:10px;display:flex;align-items:center;justify-content:center;overflow:hidden;padding:4px;color:var(--gris);font-weight:700;text-align:center}.au-l img{max-width:100%;max-height:100%;object-fit:contain}.au-t{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;margin:6px 0 12px}.au-t .au-l{height:62px;font-size:12px;width:100%;cursor:pointer}' +
    '.au-b{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:#fff;border:1px solid var(--linea);border-radius:14px;padding:10px 12px;margin:10px 0;color:var(--tinta);font-size:12.5px}.au-b .au-l{width:92px;height:54px;flex:none;border:0;padding:0}.au-b .x{flex:1;color:var(--gris)}.au-b .x b{display:block;font-size:15.5px;color:var(--tinta)}.au-red{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.au-red a{border:1px solid var(--azul2);color:var(--azul2);border-radius:999px;padding:9px 14px;font-size:14px;font-weight:600;text-decoration:none}';
  function logo(a) { return '<span class="au-l">' + (a.logo ? '<img src="' + e(a.logo) + '" alt="' + e(a.nombre) + '">' : e(a.nombre)) + '</span>'; }
  function ausLista(x) { var v = {}; return (x.fechas || [x]).map(function (t) { return (x.aus || {})[t.idAus]; }).filter(function (a) { if (!a || a.oculto || v[a.id]) return false; v[a.id] = 1; return true; }); }
  function banner(x) { var a = (x.aus || {})[x.idAus]; return a ? '<button type="button" class="au-b" data-au="' + e(a.id) + '">' + (a.logo ? logo(a) : '') + '<span class="x">Auspicia' + (a.oculto ? ' (oculto para los socios)' : '') + '<b>' + e(a.nombre) + '</b>' + (tieneMas(a) ? 'Ver su información y redes' : '') + '</span>' + (tieneMas(a) ? '<span>›</span>' : '') + '</button>' : ''; }
  function tira(x) { var l = ausLista(x); return l.length ? '<div class="cj-dia" style="font-size:12.5px;font-weight:700;color:var(--gris);margin:16px 4px 6px">Nos acompañan</div><div class="au-t">' + l.map(function (a) { return '<span data-au="' + e(a.id) + '">' + logo(a) + '</span>'; }).join('') + '</div>' : ''; }
  function tieneMas(a) { return !!(a.info || a.direccion || a.telefono || a.whatsapp || a.instagram || a.facebook || a.web); }
  function tel(t, wa) { var d = String(t || '').replace(/\D/g, ''); if (!wa) return d; if (d.indexOf('54') === 0) return d; return '549' + d.replace(/^0/, '').replace(/^(\d{2,4})15(?=\d{6,7}$)/, '$1'); }
  function web(u) { return /^https?:\/\//i.test(u) ? u : 'https://' + u; }
  function fichaAus(a) {
    var l = function (h, t) { return '<a href="' + e(h) + '" target="_blank" rel="noopener">' + t + '</a>'; };
    return (a.logo ? '<div class="au-l" style="height:120px;margin-bottom:10px">' + '<img src="' + e(a.logo) + '" alt=""></div>' : '') + (a.info ? '<p style="font-size:15px;line-height:1.45;margin:0 0 6px;white-space:pre-wrap">' + e(a.info) + '</p>' : '') + (a.direccion ? '<p style="font-size:14px;margin:0;color:var(--gris)">📍 ' + e(a.direccion) + '</p>' : '') +
      '<div class="au-red">' + (a.whatsapp ? l('https://wa.me/' + tel(a.whatsapp, true), 'WhatsApp') : '') + (a.instagram ? l('https://instagram.com/' + encodeURIComponent(a.instagram), 'Instagram') : '') + (a.facebook ? l('https://facebook.com/' + encodeURIComponent(a.facebook), 'Facebook') : '') + (a.web ? l(web(a.web), 'Página web') : '') + (a.telefono ? l('tel:' + tel(a.telefono), 'Llamar') : '') + (a.direccion ? l('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(a.nombre + ', ' + a.direccion + ', Bahía Blanca'), 'Cómo llegar') : '') + '</div>';
  }

  /* ---------- Podio ---------- */
  function partir(n, max) { // en dos renglones si no entra
    if (n.length <= max) return [n]; var p = n.split(' '), a = p.shift(); while (p.length && (a + ' ' + p[0]).length <= max) a += ' ' + p.shift();
    var b = p.join(' '); return b ? [a, b.length > max + 2 ? b.slice(0, max + 1) + '…' : b] : [a];
  }
  // o: { titulo, sub, club, puestos: [{n, pts}], premios: [{t, n}], unidad }
  function podioSvg(o) {
    var W = 1080, pr = (o.premios || []).filter(function (p) { return p.n; }), filas = Math.ceil(pr.length / 2), au = (o.aus || []).filter(function (a) { return a.logo || o.aus.length < 9; }).slice(0, 12), y1 = 1010 + (pr.length ? 90 + filas * 104 : 0), porFila = au.length === 1 ? 1 : Math.min(4, au.length), H = y1 + (au.length ? 66 + Math.ceil(au.length / porFila) * 134 : 0) + 70;
    var F = 'font-family="Georgia, \'Times New Roman\', serif"', S = 'font-family="Segoe UI, Roboto, Arial, sans-serif"', T = function (x, y, t, a) { return '<text x="' + x + '" y="' + y + '" ' + a + '>' + e(t) + '</text>'; };
    var h = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '"><defs><radialGradient id="tqf" cx="50%" cy="0%" r="120%"><stop offset="0" stop-color="#2c5a3f"/><stop offset=".55" stop-color="#16291e"/><stop offset="1" stop-color="#0b1610"/></radialGradient>' +
      [['1', '#f9e9b4', '#c9a13a'], ['2', '#f3f5f7', '#9aa6b0'], ['3', '#f0cda9', '#ab6c37']].map(function (g) { return '<linearGradient id="tq' + g[0] + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + g[1] + '"/><stop offset="1" stop-color="' + g[2] + '"/></linearGradient>'; }).join('') +
      '<pattern id="tqa" width="120" height="120" patternUnits="userSpaceOnUse"><path d="M0 0h60v60H0zM60 60h60v60H60z" fill="#fff" opacity=".022"/></pattern></defs><rect width="100%" height="100%" fill="url(#tqf)"/><rect width="100%" height="100%" fill="url(#tqa)"/><rect x="26" y="26" width="' + (W - 52) + '" height="' + (H - 52) + '" rx="22" fill="none" stroke="#c9a85a" stroke-opacity=".55" stroke-width="2"/>';
    h += T(W / 2, 104, (o.club || 'Círculo de Ajedrez de Bahía Blanca').toUpperCase(), 'text-anchor="middle" fill="#dcbc6c" font-size="25" letter-spacing="5" font-weight="600" ' + S);
    var tit = partir(o.titulo, 26), y0 = tit.length > 1 ? 180 : 202;
    tit.forEach(function (t, i) { h += T(W / 2, y0 + i * 66, t, 'text-anchor="middle" fill="#fbf4de" font-size="' + (tit.length > 1 ? 58 : 66) + '" ' + F); });
    if (o.sub) h += T(W / 2, y0 + (tit.length - 1) * 66 + 52, o.sub, 'text-anchor="middle" fill="#bfb79f" font-size="29" ' + S);
    // escalones: 2º, 1º y 3º
    [[1, 96, 700, 'II'], [0, 392, 610, 'I'], [2, 688, 760, 'III']].forEach(function (c) {
      var i = c[0], x = c[1], y = c[2], p = o.puestos[i], w = 296, b = 960, cx = x + w / 2;
      h += '<path d="M' + x + ' ' + b + 'V' + (y + 14) + 'q0-14 14-14h' + (w - 28) + 'q14 0 14 14V' + b + 'z" fill="' + ['#24513a', '#1e4330', '#1a3a2a'][i] + '"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="7" rx="3" fill="url(#tq' + (i + 1) + ')"/>';
      if (!p) return;
      var l = partir(p.n, 16), alto = l.length > 1 ? 40 : 0;
      h += '<circle cx="' + cx + '" cy="' + (y - 142 - alto) + '" r="' + (i ? 54 : 66) + '" fill="url(#tq' + (i + 1) + ')"/><circle cx="' + cx + '" cy="' + (y - 142 - alto) + '" r="' + (i ? 45 : 56) + '" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>' +
        T(cx, y - 142 - alto + (i ? 20 : 25), String(p.pos || i + 1), 'text-anchor="middle" fill="#3b2f0b" font-weight="700" font-size="' + (i ? 58 : 72) + '" ' + F);
      l.forEach(function (t, k) { h += T(cx, y - 32 - (l.length - 1 - k) * 40, t, 'text-anchor="middle" fill="#fff" font-weight="600" font-size="34" ' + S); });
      h += T(cx, y + 76, num(p.pts), 'text-anchor="middle" fill="#f6ecc9" font-weight="700" font-size="56" ' + F) + T(cx, y + 112, o.unidad || (p.pts === 1 ? 'punto' : 'puntos'), 'text-anchor="middle" fill="#bfb79f" font-size="25" ' + S);
    });
    h += '<rect x="66" y="958" width="' + (W - 132) + '" height="5" rx="2" fill="#c9a85a"/>';
    if (pr.length) {
      h += T(W / 2, 1042, 'PREMIOS ESPECIALES', 'text-anchor="middle" fill="#dcbc6c" font-size="25" letter-spacing="5" font-weight="600" ' + S);
      pr.forEach(function (p, i) {
        var solo = i === pr.length - 1 && pr.length % 2, x = solo ? 306 : i % 2 ? 550 : 62, y = 1070 + Math.floor(i / 2) * 104;
        h += '<rect x="' + x + '" y="' + y + '" width="468" height="90" rx="16" fill="#fff" fill-opacity=".07"/>' + T(x + 26, y + 36, p.t, 'fill="#dcbc6c" font-size="24" font-weight="600" ' + S) + T(x + 26, y + 70, p.n.length > 27 ? p.n.slice(0, 26) + '…' : p.n, 'fill="#fff" font-size="30" font-weight="600" ' + S);
      });
    }
    if (au.length) {
      h += T(W / 2, y1 + 32, au.length === 1 ? 'AUSPICIA' : 'NOS ACOMPAÑAN', 'text-anchor="middle" fill="#dcbc6c" font-size="25" letter-spacing="5" font-weight="600" ' + S);
      var aw = au.length === 1 ? 440 : 222; au.forEach(function (a, i) {
        var f = Math.floor(i / porFila), en = Math.min(porFila, au.length - f * porFila), x = W / 2 - (en * aw + (en - 1) * 18) / 2 + (i % porFila) * (aw + 18), y = y1 + 58 + f * 134;
        h += '<rect x="' + x + '" y="' + y + '" width="' + aw + '" height="116" rx="14" fill="#fff"/>';
        if (a.logo) h += '<image href="' + e(a.logo) + '" x="' + (x + 12) + '" y="' + (y + 10) + '" width="' + (aw - 24) + '" height="96" preserveAspectRatio="xMidYMid meet"/>';
        else { var q = partir(a.nombre, au.length === 1 ? 24 : 14); q.forEach(function (t, k) { h += T(x + aw / 2, y + 68 - (q.length - 1) * 15 + k * 32, t, 'text-anchor="middle" fill="#1f3d2b" font-size="' + (au.length === 1 ? 34 : 25) + '" font-weight="700" ' + S); }); }
      });
    }
    return h + '</svg>';
  }
  function podioDe(x, extra) { // x: circuito o torneo tal como viene del servidor
    var esC = !!x.tabla, l = esC ? x.tabla.slice(0, 3).map(function (j) { return { n: nombreLargo(j.n), pts: j.t, pos: j.pos }; }) : ((x.datos && x.datos.filas) || []).slice(0, 3).map(function (f) { return { n: nombreLargo(f[1]), pts: f[3], pos: f[0] }; });
    var faltan = esC ? x.fechas.filter(function (t) { return !t.jugadores; }).length : 0;
    return Object.assign({ titulo: esC ? x.nombre + ' ' + x.anio : x.nombre, sub: esC ? (faltan ? 'Después de ' + (x.fechas.length - faltan) + ' de ' + x.fechas.length + ' fechas' : 'Clasificación final · ' + x.fechas.length + (x.fechas.length === 1 ? ' fecha' : ' fechas')) : (x.fin ? '' : 'Después de ' + x.ronda + ' rondas · ') + (x.fecha || ''),
      club: x.club, aus: ausLista(x), puestos: l, premios: (esC ? [] : (x.asc || []).map(function (j) { return { t: 'Asciende' + (x.subeA ? ' a ' + x.subeA : ''), n: j.n }; })).concat((esC ? x.cfg.premios : x.premios) || []).map(function (p) { return { t: p.t, n: nombreLargo(p.n) }; }) }, extra || {});
  }
  function podioHtml(x) { var o = podioDe(x); return o.puestos.length ? '<div class="tq-pod">' + podioSvg(o) + '</div>' : ''; }
  function podioPng(x) {
    return new Promise(function (si, no) {
      var svg = podioSvg(podioDe(x)), im = new Image(), u = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
      im.onload = function () { var c = document.createElement('canvas'); c.width = im.naturalWidth || 1080; c.height = im.naturalHeight || 1080; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(function (b) { if (b) si(b); else no(new Error('No se pudo armar la imagen.')); }, 'image/png'); };
      im.onerror = function () { no(new Error('No se pudo armar la imagen.')); }; im.src = u;
    });
  }
  function compartirPodio(x) {
    return podioPng(x).then(function (b) {
      var n = ('Podio ' + podioDe(x).titulo).replace(/[^\wáéíóúñÁÉÍÓÚÑ ]/g, '').trim() + '.png', f = new File([b], n, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) return navigator.share({ files: [f] }).catch(function (er) { if (er.name !== 'AbortError') throw er; });
      var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = n; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
    });
  }
  function hoja(titulo, sub, club, cuerpo, ancha) {
    return '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + e(titulo) + '</title><style>@page{size:A4 ' + (ancha ? 'landscape' : 'portrait') + ';margin:11mm}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-family:Arial,sans-serif;color:#1d1d1b;margin:16px;font-size:11px}header{display:flex;align-items:center;gap:14px;border-bottom:3px double #1f3d2b;padding-bottom:8px;margin-bottom:10px}header img{height:54px}h1{font:22px Georgia,serif;margin:0;color:#1f3d2b}header p{margin:3px 0 0;color:#555;font-size:12px}' +
      'table{width:100%;border-collapse:collapse}th,td{border:1px solid #c9c5ba;padding:3.5px 5px;text-align:center}th{background:#1f3d2b;color:#fff;font-size:10px;font-weight:600}td.n{text-align:left;font-weight:600}tr:nth-child(even) td{background:#f6f3ec}tr{page-break-inside:avoid}thead{display:table-header-group}.t{font-weight:700;font-size:12px}.pr{margin-top:12px}.pr b{color:#1f3d2b}.b{text-align:center;margin:0 0 12px}.b button{background:#1f3d2b;color:#fff;border:0;border-radius:8px;padding:10px 18px;font-size:15px}@media print{.b{display:none}body{margin:0}}</style></head><body><div class="b"><button onclick="print()">Imprimir o guardar en PDF</button></div><header><img src="' + new URL('escudo.svg', location.href).href + '" alt=""><div><h1>' + e(titulo) + '</h1><p>' + e(club) + (sub ? ' · ' + e(sub) : '') + '</p></div></header>' + cuerpo + '</body></html>';
  }
  // Encabezado de una fecha: logo del auspiciante, fecha, ritmo
  function subT(t) { return [t.fecha, t.fin ? 'Clasificación final' : t.ronda ? 'Después de ' + t.ronda + (t.ronda === 1 ? ' ronda' : ' rondas') : '', t.ritmo ? 'Ritmo ' + t.ritmo : '', t.arbitro ? 'Árbitro: ' + t.arbitro : ''].filter(String).join(' · '); }
  function logoImp(a) { return a && a.logo && !a.oculto ? '<img src="' + e(a.logo) + '" style="height:44px;max-width:150px;object-fit:contain;float:right">' : ''; }
  function impTorneo(t) {
    var ds = [0, 1, 2].filter(function (i) { return t.datos.filas.some(function (f) { return f[4 + i]; }); });
    return '<table><thead><tr><th>#</th><th>Jugador</th><th>Elo</th><th>Puntos</th>' + ds.map(function (i) { return '<th>Des ' + (i + 1) + '</th>'; }).join('') + '</tr></thead><tbody>' + t.datos.filas.map(function (r) { var k = clave(r[1]); return '<tr><td>' + r[0] + '</td><td class="n">' + e(r[1]) + (esta(t.asc, k) ? ' <span style="color:#2e7d4f">▲ asciende</span>' : esta(t.desc, k) ? ' <span style="color:#b3261e">▼ desciende</span>' : '') + '</td><td>' + (r[2] || '') + '</td><td class="t">' + num(r[3]) + '</td>' + ds.map(function (i) { return '<td>' + num(r[4 + i]) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' +
      (ds.length && t.datos.des.some(String) ? '<div class="pr" style="color:#555">' + ds.map(function (i) { return 'Des ' + (i + 1) + ': ' + e(String(t.datos.des[i]).replace(/\s*\(.*/, '')); }).join(' · ') + '</div>' : '') +
      (t.mantiene !== null && t.mantiene !== undefined ? '<div class="pr"><b>Mantiene la categoría</b> con ' + ptsTxt(t.mantiene) + ' o más.</div>' : '') + listaImp('Asciende' + ((t.asc || []).length > 1 ? 'n' : '') + (t.subeA ? ' a ' + t.subeA : ''), t.asc) + listaImp('Desciende' + ((t.desc || []).length > 1 ? 'n' : '') + (t.bajaA ? ' a ' + t.bajaA : ''), t.desc) + premImp(t.premios);
  }
  function listaImp(tit, l) { return l && l.length ? '<div class="pr"><b>' + e(tit) + ':</b> ' + l.map(function (j) { return e(nombreLargo(j.n)); }).join(', ') + '</div>' : ''; }
  function premImp(l) { l = (l || []).filter(function (p) { return p.n; }); return l.length ? '<div class="pr"><b>Premios especiales:</b> ' + l.map(function (p) { return e(p.t) + ': <strong>' + e(nombreLargo(p.n)) + '</strong>'; }).join(' · ') + '</div>' : ''; }
  function impReglas(t) { return t.reglas ? '<div class="pr"><b>Reglas</b><div style="white-space:pre-line;line-height:1.5;margin-top:3px">' + e(t.reglas) + '</div></div>' : ''; }
  function impAcum(x) {
    var f = x.fechas.filter(function (t) { return t.jugadores; }), prev = premImp(x.cfg.premios);
    return '<table><thead><tr><th>#</th><th>Jugador</th><th>Total</th>' + f.map(function (t, i) { var a = (x.aus || {})[t.idAus]; return '<th>' + (a && a.logo && !a.oculto ? '<div style="background:#fff;border-radius:4px;height:30px;margin-bottom:3px;display:flex;align-items:center;justify-content:center"><img src="' + e(a.logo) + '" style="max-height:26px;max-width:78px"></div>' : '') + (i + 1) + 'ª<br>' + e((t.fecha || '').slice(0, 5)) + '<br>' + e(t.nombre.length > 24 ? t.nombre.slice(0, 23) + '…' : t.nombre) + '</th>'; }).join('') + '<th>Fechas</th></tr></thead><tbody>' +
      x.tabla.map(function (j) { return '<tr><td>' + j.pos + '</td><td class="n">' + e(j.n) + '</td><td class="t">' + num(j.t) + '</td>' + f.map(function (t) { return '<td>' + (j.f[t.id] ? num(j.f[t.id].p) : '') + '</td>'; }).join('') + '<td>' + j.jug + '</td></tr>'; }).join('') + '</tbody></table>' + (x.cfg.presencia ? '<div class="pr" style="color:#555">El total incluye ' + ptsTxt(x.cfg.presencia) + ' por cada fecha jugada.</div>' : '') + prev;
  }
  function impMesas(t) {
    return '<table><thead><tr><th>Mesa</th><th>Blancas</th><th>Resultado</th><th>Negras</th></tr></thead><tbody>' + t.datos.mesas.map(function (m) { return '<tr style="height:26px"><td>' + e(m[0]) + '</td><td class="n">' + e(m[1]) + '</td><td class="t" style="width:90px">' + e(m[3]) + '</td><td class="n">' + e(m[2]) + '</td></tr>'; }).join('') + '</tbody></table>';
  }
  /* que: torneo → 'pos' | 'mesas' | 'reglas'; circuito → 'acum' | 'todo' (acumulada y cada fecha) | 'fechas'.
     w: ventana ya abierta (hay que abrirla con el toque; si se abre después, el navegador la bloquea). */
  function ventana() { var w = window.open('', '_blank'); if (w) w.document.write('<p style="font-family:sans-serif;padding:20px">Preparando la impresión…</p>'); return w; }
  function imprimir(x, que, w) {
    w = w || ventana(); if (!w) return false; var esC = !!x.tabla, tit, sub, c, ancha = false, corte = '<div style="page-break-before:always"></div>';
    if (esC) {
      tit = x.nombre + ' ' + x.anio; var f = x.fechas.filter(function (t) { return t.datos && t.datos.filas.length; }), una = function (t, i) { return '<h2 style="font:18px Georgia,serif;color:#1f3d2b;margin:0 0 2px">' + logoImp((x.aus || {})[t.idAus]) + (x.cfg.modo === 'grupo' ? '' : (i + 1) + 'ª fecha: ') + e(t.nombre) + '</h2><p style="margin:0 0 8px;color:#555;font-size:12px">' + e(subT(t)) + '</p><div style="clear:both"></div>' + impTorneo(t); };
      var o = podioDe(x); sub = x.cfg.modo === 'grupo' ? f.length + (f.length === 1 ? ' torneo' : ' torneos') : o.sub; ancha = que !== 'fechas' && x.cfg.modo !== 'grupo' && x.fechas.length > 5;
      c = que === 'acum' ? impAcum(x) : (que === 'todo' ? impAcum(x) + corte : '') + f.map(una).join(corte);
    } else { tit = x.nombre; sub = subT(x) ; c = logoImp((x.aus || {})[x.idAus]) + '<div style="clear:both"></div>' + (que === 'mesas' ? '<h2 style="font-size:16px;margin:6px 0">Ronda ' + x.datos.rMesas + '</h2>' + impMesas(x) : que === 'reglas' ? '<div style="font-size:24px;line-height:1.6"><p>⏱️ <b>Ritmo de juego:</b> ' + e(x.ritmo || 'a confirmar') + '</p>' + (x.mantiene !== null && x.mantiene !== undefined ? '<p>🛡️ <b>Mantiene la categoría</b> con ' + ptsTxt(x.mantiene) + ' o más.</p>' : '') + '<p style="white-space:pre-line">' + e(x.reglas) + '</p></div>' : impTorneo(x) + impReglas(x)); }
    w.document.open(); w.document.write(hoja(tit, sub, x.club, c, ancha)); w.document.close(); return true;
  }
  window.Torneos = { tablaCircuito: tablaCircuito, posiciones: posiciones, mesas: mesas, podioHtml: podioHtml, logo: logo, banner: banner, tira: tira, fichaAus: fichaAus, podioSvg: podioSvg, podioDe: podioDe, compartirPodio: compartirPodio, imprimir: imprimir, ventana: ventana, hoja: hoja, info: info, num: num, clave: clave, nombreLargo: nombreLargo };
})();

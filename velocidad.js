/* Pantallas al instante: muestra lo último que se vio y, por detrás, trae lo nuevo.
 * - Lo guardado vive solo en este aparato y se borra al cerrar sesión.
 * - Después de guardar cualquier cosa se descarta todo: nunca se ve un dato anterior al propio cambio.
 * - Donde se cobra (ficha, evento, alumnos) los botones se activan recién con el dato confirmado por el servidor.
 */
(function () {
  var COM = typeof VISTAS !== 'undefined', PRE = COM ? 'cabbC1|' : 'cabbS1|', DIAS = 3 * 864e5, FRESCO = 15000;
  var GUARDA = {}, LEE = {}, FIRME = { adminFicha: 1, adminEvento: 1, adminAlumnosClases: 1 };
  (COM ? 'adminTablero adminInicio adminSocios adminFicha adminAvisos adminAvisosEventos adminAvisosClases adminInscPendientes adminEventos adminEvento adminClases adminAlumnosClases adminBeneficios adminTorneos adminTorneo adminCircuito adminAuspiciantes adminFamilias adminGrupos adminCaja adminCategorias adminCategoriasDet adminRecibos adminEstadisticas adminCambiosDatos adminAjedrez adminCierre'
    : 'datos eventos torneosSocio torneoSocio circuitoSocio clubSocio socioDocumentos misEventosPasados ajedrezSocio agendaSocio misDatos adelantoSocio').split(' ').forEach(function (a) { GUARDA[a] = LEE[a] = 1; });
  // Otras consultas: no se guardan, pero tampoco obligan a descartar lo guardado
  'adminMisPermisos adminUsuarios adminSociosDeGrupo adminCanales adminComprobante adminOpcionesGestion adminPlanes adminAdelanto adminSanciones adminCajaCategorias adminMorosidad adminPadron adminCopias adminRecibosConfig adminRecargos adminCumple adminCumpleSocio adminDocumentos adminEstatutoSocio adminLicencias adminCadetes adminVitalicios adminIngreso adminTextosFicha adminFichaImprimir adminSuscriptos adminRegistro adminReporte adminRecibo adminPorQR adminCuenta adminCobro adminSinApp adminCarnets cumpleSocio recibo desafiosSocio guardarSuscripcion borrarSuscripcion'
    .split(' ').forEach(function (a) { LEE[a] = 1; });

  var MEM = {}, vuelo = {}, version = 0, red = api;
  function compartido() { try { return localStorage.getItem('cabb_compartido') === '1'; } catch (e) { return false; } }
  function claves() { var l = []; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf(PRE) === 0) l.push(k); } } catch (e) {} return l; }
  function vaciar() { if (window.adelantar) { clearTimeout(vaciar.t); vaciar.t = setTimeout(window.adelantar, 5000); } version++; MEM = {}; vuelo = {}; claves().forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} }); }
  function clave(a, args) { return PRE + a + '|' + JSON.stringify(args.slice(1).filter(function (x) { return x !== undefined; })); }
  function traerG(k) {
    if (MEM[k]) return MEM[k]; if (compartido()) return null; var x = null;
    try { x = JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { x = null; }
    if (!x || !x.d || Date.now() - x.t > DIAS) return null; return (MEM[k] = x);
  }
  function guardar(k, d) {
    MEM[k] = { t: Date.now(), d: d }; if (compartido() || d.length > 6e5) return;
    try { localStorage.setItem(k, JSON.stringify(MEM[k])); } catch (e) { // sin lugar: se borra lo más viejo y sigue solo en memoria
      claves().slice(0, 5).forEach(function (x) { try { localStorage.removeItem(x); } catch (y) {} });
    }
  }

  /* Promesa que puede contestar dos veces: primero con lo guardado y después con lo nuevo. */
  function Vivo() { this.h = []; this.v = null; }
  Vivo.prototype.emitir = function (ok, x) { this.v = { ok: ok, x: x }; this.h.slice().forEach(function (f) { f(ok, x); }); };
  Vivo.prototype.then = function (si, no) {
    var n = new Vivo(), f = function (ok, x) {
      var g = ok ? si : no, r; if (typeof g !== 'function') { n.emitir(ok, x); return; }
      try { r = g(x); } catch (e) { n.emitir(false, e); return; }
      if (r && typeof r.then === 'function') r.then(function (y) { n.emitir(true, y); }, function (e) { n.emitir(false, e); }); else n.emitir(true, r);
    };
    this.h.push(f); if (this.v) { var v = this.v; Promise.resolve().then(function () { f(v.ok, v.x); }); } return n;
  };
  Vivo.prototype.catch = function (no) { return this.then(null, no); };
  Vivo.prototype.finally = function (f) { return this.then(function (x) { f(); return x; }, function (e) { f(); throw e; }); };
  // Como Promise.all, pero vuelve a avisar cuando alguno trae datos nuevos
  window.vivoTodos = function (l) {
    var n = new Vivo(), r = [], hay = 0, t = null;
    l.forEach(function (p, i) { var ya = false; p.then(function (x) { r[i] = x; if (!ya) { ya = true; hay++; } if (hay < l.length) return; clearTimeout(t); t = setTimeout(function () { n.emitir(true, r.slice()); }, 0); }, function (e) { if (!ya) n.emitir(false, e); }); });
    return n;
  };

  /* ---------- Cartelito ---------- */
  var css = document.createElement('style');
  css.textContent = '#velo{position:fixed;left:50%;top:calc(6px + env(safe-area-inset-top));transform:translate(-50%,-60px);background:rgba(26,34,48,.92);color:#fff;font-size:12.5px;padding:6px 13px;border-radius:999px;z-index:70;transition:transform .2s;pointer-events:none;white-space:nowrap}#velo.si{transform:translate(-50%,0)}' +
    '#velin{position:fixed;left:0;top:0;height:3px;width:100%;z-index:71;pointer-events:none;overflow:hidden;opacity:0;transition:opacity .2s}#velin.si{opacity:1}#velin:before{content:"";position:absolute;top:0;bottom:0;width:35%;background:var(--ok,#2e7d4f);border-radius:3px;animation:velin 1.1s ease-in-out infinite}@keyframes velin{0%{left:-35%}100%{left:100%}}@media (prefers-reduced-motion:reduce){#velin:before{animation:none;width:100%}}' +
    '#vFicha>*,#vEvento>*,#vClasesCuerpo>*{transition:opacity .15s}.espera>*:not(.volver):not(.cj-tabs){opacity:.55;pointer-events:none}@media (prefers-reduced-motion:reduce){#velo{transition:none}}';
  document.head.appendChild(css);
  var velo = document.createElement('div'); velo.id = 'velo'; velo.setAttribute('role', 'status'); document.body.appendChild(velo);
  var linea = document.createElement('div'); linea.id = 'velin'; document.body.appendChild(linea);
  var tV = null, tE = null;
  function cartel(t, dura) { clearTimeout(tV); linea.classList.remove('si'); velo.textContent = t; velo.classList.add('si'); if (dura) tV = setTimeout(function () { velo.classList.remove('si'); }, dura); }
  function sacarCartel() { clearTimeout(tV); linea.classList.remove('si'); velo.classList.remove('si'); }
  function hace(t) { var m = Math.round((Date.now() - t) / 60000); return m < 2 ? 'recién' : m < 60 ? 'hace ' + m + ' min' : m < 1440 ? 'hace ' + Math.round(m / 60) + ' h' : 'hace ' + Math.round(m / 1440) + (m < 2160 ? ' día' : ' días'); }

  /* ---------- ¿Se puede redibujar sin molestar? ---------- */
  function visibles() { return [].filter.call(document.querySelectorAll('section'), function (s) { return s.offsetParent !== null || s.getClientRects().length; }); }
  function firma() { return visibles().map(function (s) { return s.id; }).join(','); }
  function libre() {
    var a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'checkbox' && a.type !== 'radio' && a.type !== 'search' && a.id !== 'sBuscar') return false;
    if ([].some.call(document.querySelectorAll('.modal,#barraSel'), function (x) { return x.getClientRects().length > 0; })) return false;
    return !visibles().some(function (s) { return [].some.call(s.querySelectorAll('input[type=checkbox]'), function (c) { return c.checked !== c.defaultChecked && c.getClientRects().length; }); });
  }
  function pendiente(fn, donde) { // espera el momento oportuno; en la comisión, si cambió de pantalla ya no hace falta
    var n = 0; (function prueba() { if ((COM && firma() !== donde) || n++ > 400) return; if (libre()) fn(); else setTimeout(prueba, 1500); })();
  }

  function pedir(a, args, k) {
    if (vuelo[k]) return vuelo[k]; var v = version;
    return (vuelo[k] = red.apply(null, [a].concat(args)).then(function (d) { delete vuelo[k]; var s = JSON.stringify(d); if (v === version) guardar(k, s); return s; }, function (e) { delete vuelo[k]; throw e; }));
  }
  window.api = api = function (a) {
    var args = [].slice.call(arguments, 1);
    if (!GUARDA[a] || !args[0]) return red.apply(null, arguments).then(function (d) { if (!LEE[a]) vaciar(); return d; }, function (e) { if (!LEE[a]) vaciar(); throw e; });
    var k = clave(a, args), g = traerG(k), v = version, n = new Vivo();
    if (!g) { pedir(a, args, k).then(function (s) { n.emitir(true, s === undefined ? s : JSON.parse(s)); }, function (e) { n.emitir(false, e); }); return n; }
    Promise.resolve().then(function () { n.emitir(true, JSON.parse(g.d)); });
    if (Date.now() - g.t < FRESCO && !FIRME[a]) return n;
    setTimeout(function () {
      var donde = firma(), zona = FIRME[a] ? ['vFicha', 'vEvento', 'vClasesCuerpo'].map($).filter(function (s) { return s && s.getClientRects().length; }) : [];
      zona.forEach(function (s) { s.classList.add('espera'); }); var suelta = function () { zona.forEach(function (s) { s.classList.remove('espera'); }); };
      clearTimeout(tE); tE = setTimeout(function () { linea.classList.add('si'); }, 350);
      pedir(a, args, k).then(function (s) {
        clearTimeout(tE); sacarCartel(); suelta(); if (v !== version || s === g.d) return;
        pendiente(function () { var y = window.scrollY; n.emitir(true, JSON.parse(s)); setTimeout(function () { if (firma() === donde) window.scrollTo(0, y); }, 0); }, donde);
      }, function (e) {
        clearTimeout(tE); if (/SESION|sesión venció/.test(String(e && e.message))) { sacarCartel(); suelta(); if (!COM) n.emitir(false, e); return; }
        cartel('Sin conexión · datos de ' + hace(g.t), 6000); // en ficha, evento y alumnos los botones siguen frenados
      });
    }, 30);
    return n;
  };
  window.vaciarGuardado = vaciar;

  /* ---------- Cierre de sesión ---------- */
  if (COM) {
    var lsPrev = ls, esLlave = function (k) { return k === LS_TOKEN || k === LS_NOMBRE; };
    window.ls = ls = function (k, v) { // equipo compartido: la sesión termina al cerrar el navegador
      if (!esLlave(k) || !compartido()) return lsPrev.apply(null, arguments);
      try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) { sessionStorage.removeItem(k); lsPrev(k, null); } else sessionStorage.setItem(k, v); } catch (e) { return null; }
    };
    if (compartido()) { vaciar(); lsPrev(LS_TOKEN, null); token = ls(LS_TOKEN); }
    var sal = salir; window.salir = salir = function (s) { var r = sal(s); vaciar(); sacarCartel(); return r; };
    var l = document.createElement('label'); l.className = 'compartido'; l.style.cssText = 'display:flex;gap:9px;align-items:flex-start;margin:12px 0 4px;font-size:14px;font-weight:400;cursor:pointer';
    l.innerHTML = '<input type="checkbox" id="lComp" style="width:19px;height:19px;margin:0;flex:none"><span>Es una computadora compartida<br><span class="muted">No guarda datos y pide la clave cada vez que se abre</span></span>';
    $('bLogin').parentNode.insertBefore(l, $('bLogin')); $('lComp').checked = compartido(); $('lComp').defaultChecked = compartido();
    $('lComp').addEventListener('change', function () { try { this.checked ? localStorage.setItem('cabb_compartido', '1') : localStorage.removeItem('cabb_compartido'); } catch (e) {} vaciar(); });
    // Con el inicio a la vista, adelanta lo que más se abre
    var ent = entrar; window.adelantar = function () {
      var t = window.tiene || function () { return true; }, q = []; if (t('ver')) q.push(['adminSocios']); q.push(['adminEventos']); if (t('clases')) q.push(['adminClases']); if (t('eventos')) q.push(['adminTorneos']);
      (function sigue() { var x = q.shift(); if (!x || !token) return; var k = clave(x[0], [token]), g = traerG(k); if (g && Date.now() - g.t < 120000) { sigue(); return; } pedir(x[0], [token], k).then(sigue, sigue); })();
    };
    window.entrar = entrar = function (n) { var r = ent(n); setTimeout(window.adelantar, 2500); return r; };
  } else {
    var gt = guardarToken; window.guardarToken = guardarToken = function (t) { vaciar(); return gt(t); };
  }
})();

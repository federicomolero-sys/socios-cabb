/* Comisión CABB — piezas comunes a todas las pantallas:
 *  - Antes de guardar un cambio sobre algo que ya existe, o de borrar, pregunta "¿Estás seguro?".
 *  - Barra para trabajar con varias cosas a la vez (window.barraSel).
 * Se carga justo después de comision.js.
 */
(function () {
  function e(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  var css = document.createElement('style');
  css.textContent =
    '#cfModal{z-index:40}#cfModal .caja{text-align:center}#cfModal .ic{font-size:34px;line-height:1}#cfModal h3{font-size:18px;margin:8px 0 6px}#cfModal p{color:var(--gris);font-size:14.5px;line-height:1.45}' +
    '.hoja .caja{max-height:92vh;overflow-y:auto}.hoja .caja>h3{display:flex;justify-content:space-between;align-items:center;font-size:18px;margin:0 0 8px}.hoja .x{border:0;background:var(--crema);border-radius:50%;width:36px;height:36px;font-size:17px;color:var(--gris);flex:none}' +
    '#barraSel{position:fixed;left:0;right:0;bottom:0;z-index:12;background:#fff;border-top:1px solid var(--linea);box-shadow:0 -4px 16px rgba(0,0,0,.12);padding:10px 14px calc(10px + env(safe-area-inset-bottom))}#barraSel>div{max-width:612px;margin:0 auto}' +
    '#barraSel .t{display:flex;justify-content:space-between;align-items:center;font-size:15px;font-weight:700;margin-bottom:8px}#barraSel .t button{border:0;background:none;color:var(--azul2);text-decoration:underline;font-size:14px;padding:4px 0}' +
    '#barraSel .a{display:flex;gap:8px}#barraSel .a .btn{margin:0;padding:12px 6px;font-size:14.5px}' +
    '.tilde{width:24px;height:24px;border-radius:50%;border:2px solid #c9c5ba;flex:none;display:inline-flex;align-items:center;justify-content:center;font-size:14px;color:#fff;background:#fff}.tilde.on{background:var(--ok);border-color:var(--ok)}.tilde.on::after{content:"✓"}';
  css.textContent += 'body:has(#barraSel:not(.oculto)) .toast,body:has(#vGrupos:not(.oculto)) .toast{bottom:calc(150px + env(safe-area-inset-bottom))}';
  css.textContent += 'body:has(#barraSel:not(.oculto)) .cj-pie{display:none}.cj-dat a{color:var(--azul2)}';
  document.head.appendChild(css);

  /* ---------- ¿Estás seguro? ---------- */
  var caja = document.createElement('div'); caja.id = 'cfModal'; caja.className = 'modal oculto'; caja.innerHTML = '<div class="caja" role="alertdialog" aria-modal="true"></div>';
  document.body.appendChild(caja);
  var cerrar = null;
  window.preguntar = function (o) {
    return new Promise(function (si, no) {
      if (cerrar) cerrar(false);
      caja.firstChild.innerHTML = '<div class="ic">' + (o.borrar ? '🗑️' : '✏️') + '</div><h3>¿Estás seguro?</h3><p>' + o.txt + '</p><div class="fila2"><button type="button" class="btn sec" data-cf="no">Cancelar</button><button type="button" class="btn' + (o.borrar ? ' cf-b' : ' verde') + '" data-cf="si">' + e(o.si || (o.borrar ? 'Sí, borrar' : 'Sí, guardar')) + '</button></div>';
      var b = caja.querySelector('.cf-b'); if (b) b.style.background = 'var(--mal)';
      caja.classList.remove('oculto');
      cerrar = function (ok) { cerrar = null; caja.classList.add('oculto'); if (ok) si(); else no(new Error('No se cambió nada.')); };
    });
  };
  caja.addEventListener('click', function (ev) { var d = ev.target.dataset && ev.target.dataset.cf; if (cerrar && (d || ev.target === caja)) cerrar(d === 'si'); });

  // Lo que se confirma en una ventana (con sus propios botones) no se vuelve a preguntar
  var confirmado = 0, modalPrev = window.modal;
  window.modal = function (html, botones) {
    return modalPrev(html, botones && botones.map(function (b) {
      return b.fn ? Object.assign({}, b, { fn: function () { confirmado++; try { return b.fn.apply(this, arguments); } finally { confirmado--; } } }) : b;
    }));
  };

  var cfg = function (que) { return function () { return 'Vas a cambiar ' + que + '. Se aplica desde ahora.'; }; };
  var siEdita = function (que) { return function (x) { return x && x.id ? 'Vas a guardar los cambios de ' + que + '.' : null; }; };
  var siAnterior = function (que) { return function (x, anterior) { return anterior ? 'Vas a guardar los cambios de ' + (que ? que + ' ' : '') + '<b>' + e(anterior) + '</b>.' : null; }; };
  // Cada función recibe los datos del pedido (sin la sesión) y devuelve la pregunta, o null si es algo nuevo
  var PREGUNTAS = {
    adminEditar: function () { var f = window.ficha; return 'Vas a guardar los cambios en los datos de <b>' + e(f ? f.nombre + ' ' + f.apellido : 'este socio') + '</b>.'; },
    adminGuardarCategoria: siAnterior('la categoría'), adminGuardarGrupo: siAnterior('el grupo'), adminGuardarFamilia: siAnterior(''),
    adminGuardarCurso: siEdita('este curso'), adminGuardarProfesor: siEdita('este profesor'), adminGuardarBeneficio: siEdita('este beneficio'), adminGuardarPlan: siEdita('este plan'), adminGuardarEvento: siEdita('este evento'),
    adminEstadoEvento: function (id, n) { return n === 'Publicado' ? 'El evento pasa a verse en la app de los socios.' : 'El evento deja de verse en la app de los socios.'; },
    adminOfrecerCurso: function (id, on) { return on ? 'Los socios van a ver el curso en su app.' : 'El curso deja de verse en la app de los socios.'; },
    adminCajaEditar: function (id, m) { return 'Vas a corregir el movimiento: <b>' + e(m.concepto) + '</b>, $ ' + e(Number(m.monto).toLocaleString('es-AR')) + '.'; },
    adminCajaInicial: cfg('el saldo inicial de la caja'), adminDescuentoFamiliar: cfg('el descuento por familia'), adminGuardarRecargos: cfg('el vencimiento y los recargos de las cuotas'),
    adminGuardarMorosidad: cfg('los avisos de morosidad'), adminGuardarCopias: cfg('las copias de seguridad'), adminGuardarRecibos: cfg('el envío de comprobantes'),
    adminGuardarCadetes: cfg('el paso de cadetes a activos'), adminGuardarIngreso: cfg('la cuota de ingreso'), adminGuardarVitalicios: cfg('las reglas de socios vitalicios'),
    adminGuardarCanales: cfg('por dónde salen los avisos a los socios'), adminGuardarTextosFicha: cfg('los textos de la ficha de inscripción'), adminCumpleGuardar: cfg('el saludo de cumpleaños'),
    adminCumpleSocioGuardar: function (n, on) { return on ? 'Se lo va a saludar en su cumpleaños.' : 'No se lo va a saludar en su cumpleaños.'; },
    adminSinRecargo: function (n, on) { return on ? 'A este socio no se le van a cobrar recargos.' : 'A este socio se le van a volver a cobrar recargos.'; },
    adminResolverAviso: function (f, est) { return est === 'Rechazado' ? 'Vas a rechazar este aviso de pago. Al socio le llega que lo revise.' : null; },
    adminCambiarClave: function () { return 'Vas a cambiar tu clave para entrar a esta app.'; }
  };
  var apiPrev = window.api;
  window.api = function (accion) {
    var args = arguments, p = !confirmado && Object.prototype.hasOwnProperty.call(PREGUNTAS, accion) ? PREGUNTAS[accion].apply(null, Array.prototype.slice.call(args, 2)) : null;
    if (!p) return apiPrev.apply(null, args);
    return window.preguntar({ txt: p, si: accion === 'adminResolverAviso' ? 'Sí, rechazar' : '' }).then(function () { return apiPrev.apply(null, args); });
  };

  /* ---------- Hoja que sube desde abajo, para ver o editar una cosa ---------- */
  var hoja = document.createElement('div'); hoja.id = 'hcHoja'; hoja.className = 'modal hoja oculto'; hoja.innerHTML = '<div class="caja"></div>';
  document.body.insertBefore(hoja, document.getElementById('modal'));
  var enHoja = null;
  window.abrirHojaC = function (tit, html, alTocar) {
    var c = hoja.firstChild; enHoja = alTocar || null;
    c.innerHTML = '<h3><span>' + tit + '</span><button type="button" class="x" data-hc="cerrar" aria-label="Cerrar">✕</button></h3>' + html;
    hoja.classList.remove('oculto'); c.scrollTop = 0; return c;
  };
  window.cerrarHojaC = function () { hoja.classList.add('oculto'); enHoja = null; };
  hoja.addEventListener('click', function (ev) {
    // tocar afuera cierra, salvo que haya un formulario
    if (ev.target === hoja) { if (!hoja.querySelector('input:not([type=checkbox]):not([type=radio]),textarea')) cerrarHojaC(); return; }
    if (ev.target.dataset.hc === 'cerrar') cerrarHojaC(); else if (enHoja) enHoja(ev);
  });

  /* ---------- Barra para varios a la vez ---------- */
  var barra = document.createElement('div'); barra.id = 'barraSel'; barra.className = 'oculto'; barra.innerHTML = '<div></div>'; document.body.appendChild(barra);
  var acc = [], fin = null;
  // o: { n, uno, varios, acciones: [{txt, clase, fn}], salir: fn, todos: fn }   ·   null la esconde
  window.barraSel = function (o) {
    barra.classList.toggle('oculto', !o); if (!o) { fin = null; return; }
    acc = o.acciones; fin = o.salir;
    barra.firstChild.innerHTML = '<div class="t"><span>' + (o.n ? o.n + ' ' + (o.n === 1 ? o.uno : o.varios) : 'Tocá los que quieras elegir') + '</span><span>' + (o.todos ? '<button type="button" data-bs="todos" style="margin-right:14px">Elegir todos</button>' : '') + '<button type="button" data-bs="salir">Cancelar</button></span></div>' +
      '<div class="a">' + acc.map(function (a, i) { return '<button type="button" class="btn ' + (a.clase || '') + '" data-bs="' + i + '"' + (o.n ? '' : ' disabled') + '>' + a.txt + '</button>'; }).join('') + '</div>';
    barra._todos = o.todos;
  };
  barra.addEventListener('click', function (ev) {
    var d = ev.target.dataset && ev.target.dataset.bs; if (d === undefined) return;
    if (d === 'salir') { if (fin) fin(); } else if (d === 'todos') barra._todos(); else acc[Number(d)].fn(ev.target);
  });
  // Al cambiar de pantalla se sale de la selección
  var mostrarPrev = window.mostrar;
  window.mostrar = function (v) { if (fin) fin(); cerrarHojaC(); return mostrarPrev.apply(this, arguments); };
  window.contarLote = function (r, uno, varios) {
    toast(r.hechos + ' ' + (r.hechos === 1 ? uno : varios) + (r.errores.length ? ' · ' + r.errores.length + ' no se pudieron: ' + r.errores[0] : ''));
  };
})();

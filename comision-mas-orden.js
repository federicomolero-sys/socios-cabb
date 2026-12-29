/* Comisión CABB — Ordena la pestaña "Más" en grupos coherentes.
 * Se carga al final: toma las tarjetas que agregaron los demás archivos y las acomoda bajo títulos.
 * Cada tarjeta se reconoce por su id o por el título (primer h3 o summary).
 */
(function () {
  var mas = document.getElementById('vMas'); if (!mas) return;

  var GRUPOS = [
    { t: '💳 Cuotas y cobranza', d: 'Valores, vencimientos, generación de cuotas y deudas', r: [/^Cuotas$/, /Categorías y cuotas/, /Vencimiento, recargos/, /Cuota de ingreso/, /Recordatorios/, /Morosidad/, /Comprobantes de pago/] },
    { t: '👥 Socios', d: 'Grupos, descuentos, sanciones y reglas del Estatuto', r: [/Familias y grupos/, /Cambios de datos/, /Descuentos y sanciones/, /Estatuto: licencias/] },
    { t: '♟️ Actividades', d: 'Clases, profesores y beneficios', r: [/^Clases$/, /Problema del día/, /Beneficios en locales/] },
    { t: '💰 Tesorería y reportes', d: 'Recibos, ingresos, gastos y balances', r: [/Cierre de mes/, /Caja de tesorería/, /^Recibos$/, /^Reportes$/, /^Estadísticas$/] },
    { t: '🗳️ Asamblea y documentos', d: 'Padrón, estatuto y ficha de inscripción', r: [/Padrón de socios/, /Documentos del Círculo/, /Ficha de inscripción/] },
    { t: '📣 Comunicación', d: 'Avisos a la app y por mail, y saludos', r: [/Mandar un aviso a los socios/, /Socios sin app/, /Avisos automáticos/, /Saludo de cumpleaños/] },
    { t: '🔐 Cuenta y seguridad', d: 'Usuarios, tu clave, actividad del panel y copias', r: [/Usuarios y permisos/, /Cambiar mi clave/, /Actividad reciente/, /Copias de seguridad/] }
  ];

  // Ícono y una línea de ayuda para cada renglón
  var FILAS = [
    [/^Cuotas$/, '🗓️', 'Generar cuotas de un mes', 'Si ya existen, no se duplican'], [/Categorías y cuotas/, '📂', '', 'Cuánto paga cada categoría'], [/Vencimiento, recargos/, '⏰', 'Vencimiento y recargos', 'Fechas, recargos y altas a mitad de mes'],
    [/Cuota de ingreso/, '🚪', '', 'Lo que paga un socio nuevo'], [/Recordatorios/, '🔔', 'Mandar recordatorios', 'A los que deben o están por vencer'], [/Morosidad/, '🚨', '', 'Quiénes deben y avisos de deuda'], [/Comprobantes de pago/, '🧾', '', 'Si salen solos al registrar un pago'],
    [/Familias y grupos/, '👪', '', 'Quién paga por quién, y descuentos'], [/Descuentos y sanciones/, '⚖️', '', 'Bonificaciones, multas, suspensiones y planes'], [/Estatuto: licencias/, '📜', 'Reglas del Estatuto', 'Licencias, cadetes y vitalicios'],
    [/Cambios de datos/, '📇', '', 'Lo que los socios corrigieron desde su app'], [/Problema del día/, '🧩', '', 'Lo que ven en Mi ajedrez'], [/Cierre de mes/, '✅', '', 'Paso a paso, para no olvidarse nada'],
    [/^Clases$/, '♟️', '', 'Cursos, alumnos, profesores y pagos'], [/Beneficios en locales/, '🎁', '', 'Cupones en comercios adheridos'],
    [/Caja de tesorería/, '💰', 'Caja', 'Gastos, ingresos, planilla y saldo'], [/^Recibos$/, '✍️', '', 'Hacer, imprimir y buscar recibos'], [/^Reportes$/, '📊', '', 'Bajar a Excel o PDF'],
    [/^Estadísticas$/, '📈', '', 'Socios, cobros, clases y eventos en gráficos'], [/Usuarios y permisos/, '👑', '', 'Quién entra y qué puede hacer cada uno'],
    [/Padrón de socios/, '🗳️', 'Padrón para votar', 'Socios habilitados para la asamblea'], [/Documentos del Círculo/, '📚', 'Documentos', 'Estatuto y otros, para los socios'], [/Ficha de inscripción/, '📄', 'Ficha de inscripción', 'Textos, normas e impresión'],
    [/Mandar un aviso/, '📣', 'Mandar un aviso', 'A la app, por mail o los dos'], [/Socios sin app/, '📵', '', 'Avisarles por WhatsApp o llamarlos'], [/Avisos automáticos/, '⚙️', 'Avisos automáticos', 'Por dónde le llega cada uno al socio'], [/Saludo de cumpleaños/, '🎂', '', 'El mensaje que sale ese día'],
    [/Cambiar mi clave/, '🔑', '', 'Para entrar a esta app'], [/Actividad reciente/, '🕘', 'Actividad del panel', 'Quién hizo qué y cuándo'], [/Copias de seguridad/, '💾', '', 'De toda la planilla, en tu Drive']
  ];

  var css = document.createElement('style');
  css.textContent = '.mg-tit{margin:22px 4px 8px;font-size:15px;font-weight:700;color:var(--verde,#1f3d2b);letter-spacing:.2px}' +
    '.mg-tit small{display:block;font-weight:400;color:var(--gris);font-size:12.5px;letter-spacing:0;margin-top:1px}' +
    '#vMas > h2 + .mg-tit{margin-top:6px}' +
    '#vMas > .mg-fila{margin:0;border-radius:0;padding:0;border-bottom-width:0}#vMas > .mg-fila.mg-1{border-radius:14px 14px 0 0}#vMas > .mg-fila.mg-u{border-bottom-width:1px;border-bottom-left-radius:14px;border-bottom-right-radius:14px}' +
    '.mg-cab{display:flex;align-items:center;gap:12px;padding:12px 14px;cursor:pointer;list-style:none;width:100%;background:none;border:0;text-align:left;color:var(--tinta);font-weight:400!important}.mg-cab::-webkit-details-marker{display:none}' +
    '.mg-ic{width:38px;height:38px;border-radius:10px;background:var(--crema);display:flex;align-items:center;justify-content:center;font-size:19px;flex:none}.mg-tx{flex:1;min-width:0;font-size:15.5px;font-weight:600}.mg-tx small{display:block;font-weight:400;font-size:12.5px;color:var(--gris);margin-top:1px}' +
    '.mg-fl{color:var(--gris);font-size:20px;line-height:1;transition:transform .15s}details[open] > .mg-cab .mg-fl{transform:rotate(90deg)}.mg-cu{padding:0 14px 16px}.mg-cu > *:first-child{margin-top:0!important}#vMas > #bSalir{margin-top:24px}';
  document.head.appendChild(css);

  function titulo(card) {
    if (card.dataset.mgt) return card.dataset.mgt;
    var h = card.querySelector('summary, h3');
    return h ? h.textContent.replace(/^[^A-Za-zÁÉÍÓÚÑáéíóúñ¿¡]+/, '').trim() : '';
  }

  // Todas las tarjetas pasan a ser renglones iguales: unos se despliegan y otros abren su pantalla
  function envolver(d) { var w = document.createElement('div'); w.className = 'mg-cu'; while (d.children[1]) w.appendChild(d.children[1]); d.appendChild(w); }
  function emparejar(c) {
    if (c.classList.contains('mg-fila')) return;
    var t = titulo(c), f = FILAS.filter(function (x) { return x[0].test(t); })[0] || [null, '•', '', ''];
    var dentro = '<span class="mg-ic">' + f[1] + '</span><span class="mg-tx">' + (f[2] || t) + (f[3] ? '<small>' + f[3] + '</small>' : '') + '</span><span class="mg-fl">›</span>';
    var det = c.querySelector(':scope > details'), bot = c.querySelectorAll('button');
    c.dataset.mgt = t; c.classList.add('mg-fila');
    if (det) { var su = det.querySelector('summary'); su.className = 'mg-cab'; su.removeAttribute('style'); su.innerHTML = dentro; envolver(det); return; }
    if (bot.length === 1 && /^(Abrir|Ver reportes)$/.test(bot[0].textContent.trim()) && !c.querySelector('input,select,textarea')) {
      Array.prototype.forEach.call(c.children, function (x) { x.style.display = 'none'; });
      var b = document.createElement('button'); b.type = 'button'; b.className = 'mg-cab'; b.innerHTML = dentro; c.style.cursor = '';
      b.addEventListener('click', function (ev) { ev.stopPropagation(); bot[0].click(); }); c.appendChild(b); return;
    }
    var d = document.createElement('details'), s = document.createElement('summary'), h = c.querySelector('h3'); s.className = 'mg-cab'; s.innerHTML = dentro; if (h) h.remove();
    while (c.firstChild) d.appendChild(c.firstChild); d.insertBefore(s, d.firstChild); envolver(d); c.appendChild(d);
  }

  function ordenar() {
    var cards = Array.prototype.filter.call(mas.children, function (x) { return x.classList && x.classList.contains('card'); });
    if (!cards.length) return;
    mas.querySelectorAll('.mg-tit').forEach(function (x) { x.remove(); });
    var frag = document.createDocumentFragment();
    var asignadas = [], salir = document.getElementById('bSalir');
    var cajas = GRUPOS.map(function () { return []; }), otros = [];
    cards.forEach(function (c) {
      var t = titulo(c), gi = -1, ri = 0;
      GRUPOS.some(function (g, i) { return g.r.some(function (re, j) { if (re.test(t)) { gi = i; ri = j; return true; } return false; }); });
      var va = !window.puedeFila || window.puedeFila(t); c.classList.toggle('oculto', !va);
      if (!va) { if (gi >= 0) emparejar(c); frag.appendChild(c); return; }
      if (gi < 0) otros.push(c); else cajas[gi].push({ c: c, o: ri });
      asignadas.push(c);
    });
    function cabecera(t, d) { var h = document.createElement('div'); h.className = 'mg-tit'; h.innerHTML = t + (d ? '<small>' + d + '</small>' : ''); frag.appendChild(h); }
    GRUPOS.forEach(function (g, i) {
      if (!cajas[i].length) return;
      cabecera(g.t, g.d);
      cajas[i].sort(function (a, b) { return a.o - b.o; }).forEach(function (x, k, l) { emparejar(x.c); x.c.classList.toggle('mg-1', !k); x.c.classList.toggle('mg-u', k === l.length - 1); frag.appendChild(x.c); });
    });
    if (otros.length) { cabecera('Otros', ''); otros.forEach(function (c) { frag.appendChild(c); }); }
    if (salir && salir.parentNode === mas) mas.insertBefore(frag, salir); else mas.appendChild(frag);
  }

  // Los demás archivos ya agregaron sus tarjetas; se ordena una vez cargada la página
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ordenar); else ordenar();
  window.ordenarMas = ordenar;
})();

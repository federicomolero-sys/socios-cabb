/* Comisión CABB — Usuarios y permisos.
 *  - window.tiene('cobros'): ¿la persona que entró puede? (lo decide el servidor; acá solo se esconde lo que no va)
 *  - Pantalla "Usuarios y permisos": solo la ve el superusuario.
 * Se carga justo después de comision-comun.js.
 */
(function () {
  function $id(id) { return document.getElementById(id); }
  function e(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML.replace(/"/g, '&quot;'); }
  var LS_P = 'comision_permisos', P = null, YO = '';
  var PERM = [
    ['ver', '👁️', 'Ver a los socios', 'Lista, ficha, cuotas y quién debe'], ['socios', '👥', 'Cambiar datos de socios', 'Altas, bajas, familias, grupos y sanciones'], ['cobros', '💵', 'Cobrar cuotas', 'Registrar pagos, avisos de pago y morosidad'],
    ['caja', '💰', 'Caja y recibos', 'Gastos, ingresos y recibos'], ['clases', '♟️', 'Todas las clases', 'Cursos, profesores, alumnos y pagos'], ['misclases', '🧑‍🏫', 'Solo sus clases', 'Sus alumnos, pedidos y pagos, sin ver el resto'],
    ['eventos', '🏆', 'Eventos', 'Crear eventos, anotar y cobrar'], ['avisos', '📣', 'Mandar avisos', 'Mensajes a la app o al mail de los socios'], ['reportes', '📊', 'Reportes y estadísticas', 'Balances, padrón y actividad del panel'],
    ['config', '⚙️', 'Configuración', 'Valor de las cuotas, recargos, reglas y copias'], ['borrar', '🗑️', 'Borrar, anular y perdonar', 'Se suma a lo de arriba: sin esto trabaja, pero no borra ni deshace pagos']
  ];
  var PERFILES = [['Todo', null], ['Tesorería', ['ver', 'cobros', 'caja', 'reportes']], ['Secretaría', ['ver', 'socios', 'eventos', 'avisos', 'reportes']], ['Profesor', ['misclases']], ['Solo mirar', ['ver', 'reportes']]];

  window.tiene = function (p) { return !P || P.super || P.permisos.indexOf(p) >= 0; };
  function alguno(l) { return !l || l.split(' ').some(window.tiene); }
  // Renglones de "Más" (por su título) y qué permiso piden
  var FILAS = [[/Usuarios y permisos/, 'super'], [/^Cuotas$|Recordatorios|Morosidad/, 'cobros'], [/Categorías y cuotas|Vencimiento, recargos|Cuota de ingreso|Comprobantes de pago|Beneficios en|Documentos del|Ficha de inscripción|Avisos automáticos|Copias de/, 'config'],
    [/Familias y grupos|Descuentos y sanciones|Cambios de datos/, 'socios'], [/Problema del día/, 'eventos avisos'], [/Cierre de mes/, 'caja cobros'], [/Estatuto: licencias/, 'config socios'], [/^Clases$/, 'clases misclases'], [/Caja de|^Recibos$/, 'caja'], [/^Reportes$|^Estadísticas$|Padrón de|Actividad reciente/, 'reportes'], [/Mandar un aviso/, 'avisos'], [/Saludo de/, 'config avisos']];
  window.puedeFila = function (t) {
    var f = FILAS.filter(function (x) { return x[0].test(t); })[0]; if (!f) return true;
    return f[1] === 'super' ? !!(P && P.super) : alguno(f[1]);
  };

  var css = document.createElement('style');
  css.textContent = PERM.map(function (x) { return '.sin-' + x[0] + ' .px-' + x[0] + '{display:none!important}'; }).join('') +
    '.sin-cobros [data-anular],.sin-borrar [data-anular],.sin-cobros [data-condonar],.sin-borrar [data-condonar],.sin-cobros [data-reenviar],.sin-socios .ficha-gs,.sin-socios #fCuotaCard,.sin-socios #cuFicha,.sin-socios #esFicha,.sin-cobros #rcFicha,.sin-borrar #rcFicha,.sin-reportes #inEst,.sin-eventos nav [data-ir=eventos],.sin-ver nav [data-ir=socios],.sin-clases #clSol [data-s=profes]{display:none!important}' +
    '.us-p{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--linea);margin:0;color:var(--tinta);font-size:15px;cursor:pointer}.us-p .ux{flex:1;font-weight:600}.us-p .ux small{display:block;font-weight:400;color:var(--gris);font-size:12.5px}.us-p.off{opacity:.45}.us-per{margin:4px 0 12px}';
  document.head.appendChild(css);
  function marcar(el, p) { if (el) el.classList.add('px-' + p); }
  marcar($id('bPagar').closest('.card'), 'cobros'); marcar($id('fEditarDet').closest('.card'), 'socios'); marcar($id('bNuevaClave'), 'socios'); marcar($id('bNuevo'), 'socios');

  function aplicar(r) {
    P = r; window.permisosYo = r;
    PERM.forEach(function (x) { document.body.classList.toggle('sin-' + x[0], !window.tiene(x[0])); });
    var av = document.querySelector('nav [data-ir=avisos]'), cl = $id('navClases'), hayCl = window.tiene('clases') || (P && P.permisos.indexOf('misclases') >= 0);
    if (av) av.classList.toggle('oculto', !(window.tiene('cobros') || window.tiene('eventos') || hayCl));
    if (cl) cl.classList.toggle('oculto', !hayCl || window.tiene('ver'));
    if (window.ordenarMas) window.ordenarMas();
  }
  function pedir() {
    return api('adminMisPermisos', token).catch(function (x) { if (!token) throw x; return { super: false, todo: true, permisos: PERM.map(function (y) { return y[0]; }).filter(function (y) { return y !== 'misclases'; }), viejo: true }; })
      .then(function (r) { if (!r.viejo) ls(LS_P, JSON.stringify(r)); return r; });
  }
  var entrarPrev = window.entrar, salirPrev = window.salir;
  window.entrar = entrar = function (nombre) {
    var c = null; try { c = JSON.parse(ls(LS_P) || 'null'); } catch (x) { c = null; }
    if (c) {
      aplicar(c); entrarPrev(nombre);
      pedir().then(function (r) { if (JSON.stringify(r) !== JSON.stringify(c) && !r.viejo) { aplicar(r); ir('inicio'); } }).catch(function () {});
    } else { mostrar('vCargando'); pedir().then(function (r) { aplicar(r); entrarPrev(nombre); }).catch(function (x) { toast(msg(x)); }); }
  };
  window.salir = salir = function (s) { ls(LS_P, null); window.socios = socios = []; if (window.reiniciarInicio) reiniciarInicio(); return salirPrev(s); };

  /* ================= Pantalla de usuarios ================= */
  var mas = $id('vMas'), vista = document.createElement('section'); vista.id = 'vUsuarios'; vista.className = 'oculto'; mas.parentNode.insertBefore(vista, mas.nextSibling); VISTAS.push('vUsuarios');
  vista.innerHTML = '<button class="volver" data-ir="mas" type="button">‹ Volver</button><h2>Usuarios y permisos</h2><p class="muted">Elegí qué puede hacer cada persona de la comisión. Esta pantalla la ves solo vos, y a tu usuario nadie le puede cambiar nada.</p><div id="usL"></div><div class="cj-pie"><div><button type="button" class="cl-p1" id="usN">＋ Nuevo usuario</button></div></div>';
  vista.style.paddingBottom = '84px';
  var card = document.createElement('div'); card.className = 'card'; card.innerHTML = '<h3>Usuarios y permisos</h3><button class="btn" type="button">Abrir</button>'; mas.appendChild(card);
  card.querySelector('button').addEventListener('click', function () { mostrar('vUsuarios'); cargar(); });
  var U = null;
  function cargar() {
    if (!U) $id('usL').innerHTML = '<div class="cargando">Cargando…</div>';
    return api('adminUsuarios', token).then(function (r) { U = r; pintar(); }).catch(function (x) { $id('usL').innerHTML = '<div class="error">' + e(msg(x)) + '</div>'; });
  }
  function resumen(u) {
    if (u.super) return 'Superusuario: puede todo y maneja los permisos'; if (u.todo) return 'Puede todo, menos manejar usuarios';
    var pf = U.profes.filter(function (x) { return x.id === u.profesor; })[0];
    return PERM.filter(function (x) { return u.permisos.indexOf(x[0]) >= 0; }).map(function (x) { return x[2] + (x[0] === 'misclases' && pf ? ' (' + pf.nombre + ')' : ''); }).join(' · ');
  }
  function pintar() {
    $id('usL').innerHTML = U.usuarios.map(function (u, i) {
      return '<button type="button" class="cj-mov" data-u="' + i + '"' + (u.activo ? '' : ' style="opacity:.55"') + '><span class="mg-ic">' + (u.super ? '👑' : '👤') + '</span><span class="i"><b>' + e(u.nombre) + (u.activo ? '' : ' (desactivado)') + '</b><span>' + e(resumen(u)) + '<br>Usuario: ' + e(u.usuario) + (u.ultimo ? ' · entró el ' + e(u.ultimo) : ' · todavía no entró') + '</span></span>' + (u.super ? '' : '<span class="f">›</span>') + '</button>';
    }).join('');
  }
  $id('usL').addEventListener('click', function (ev) { var b = ev.target.closest('[data-u]'); if (!b) return; var u = U.usuarios[Number(b.dataset.u)]; if (u.super) toast('Tu usuario siempre puede todo'); else editar(u); });
  $id('usN').addEventListener('click', function () { if (U) editar({ nuevo: true, activo: true, todo: false, permisos: ['ver'], profesor: '' }); });

  function editar(u) {
    var S = { todo: u.todo, permisos: u.permisos.slice(), profesor: u.profesor };
    var c = abrirHojaC(u.nuevo ? 'Nuevo usuario' : e(u.nombre), (u.nuevo ? '<div class="fila2"><div><label>Nombre</label><input id="usNom" maxlength="60"></div><div><label>Usuario para entrar</label><input id="usUs" autocapitalize="none" maxlength="60" placeholder="ej.: guillermo"></div></div>' : '<label>Nombre</label><input id="usNom" maxlength="60" value="' + e(u.nombre) + '">') +
      '<label>Arrancá con un perfil y ajustalo</label><div class="cj-ch us-per">' + PERFILES.map(function (x, i) { return '<button type="button" data-pf="' + i + '">' + x[0] + '</button>'; }).join('') + '</div><div id="usPs"></div>' +
      '<div class="error" id="usErr"></div><button type="button" class="btn verde" data-us="ok">' + (u.nuevo ? 'Crear usuario' : 'Guardar permisos') + '</button>' +
      (u.nuevo ? '' : '<div class="fila2"><button type="button" class="btn sec" data-us="clave">🔑 Clave nueva</button><button type="button" class="btn ' + (u.activo ? 'peligro' : 'sec') + '" data-us="act">' + (u.activo ? 'Desactivar' : 'Volver a activar') + '</button></div>'), tocar);
    function lista() {
      c.querySelector('#usPs').innerHTML = PERM.map(function (x) {
        var fijo = x[0] === 'ver' && (S.permisos.indexOf('socios') >= 0 || S.permisos.indexOf('cobros') >= 0) && !S.todo, on = S.todo ? x[0] !== 'misclases' : fijo || S.permisos.indexOf(x[0]) >= 0;
        return '<label class="us-p"><span style="font-size:20px">' + x[1] + '</span><span class="ux">' + x[2] + '<small>' + (fijo ? 'Hace falta para lo que ya marcaste' : x[3]) + '</small></span><span class="sw"><input type="checkbox" data-per="' + x[0] + '"' + (on ? ' checked' : '') + (fijo ? ' disabled' : '') + '><i></i></span></label>' +
          (x[0] === 'misclases' && on ? '<select id="usProf" style="margin-bottom:10px"><option value="">¿Qué profesor es?</option>' + U.profes.map(function (y) { return '<option value="' + e(y.id) + '"' + (y.id === S.profesor ? ' selected' : '') + '>' + e(y.nombre) + '</option>'; }).join('') + '</select>' : '');
      }).join('');
      var k = S.permisos.slice().sort().join();
      c.querySelectorAll('[data-pf]').forEach(function (b) { var l = PERFILES[Number(b.dataset.pf)][1]; b.classList.toggle('on', l ? !S.todo && l.slice().sort().join() === k : S.todo); });
    }
    c.querySelector('#usPs').onchange = function (ev) {
      var p = ev.target.dataset.per; if (ev.target.id === 'usProf') { S.profesor = ev.target.value; return; } if (!p) return;
      if (S.todo) { S.todo = false; S.permisos = PERM.map(function (x) { return x[0]; }).filter(function (x) { return x !== 'misclases'; }); }
      S.permisos = S.permisos.filter(function (x) { return x !== p; }); if (ev.target.checked) S.permisos.push(p);
      if (ev.target.checked && (p === 'clases' || p === 'misclases')) S.permisos = S.permisos.filter(function (x) { return x !== (p === 'clases' ? 'misclases' : 'clases'); });
      if (ev.target.checked && (p === 'socios' || p === 'cobros') && S.permisos.indexOf('ver') < 0) S.permisos.push('ver');
      lista();
    };
    function guardar(b, activo) {
      var d = { usuario: u.nuevo ? $id('usUs').value : u.usuario, nombre: $id('usNom').value, nuevo: !!u.nuevo, activo: activo, todo: S.todo, permisos: S.permisos, profesor: S.profesor };
      $id('usErr').textContent = ''; ocupado(b, true, 'Guardando…');
      return api('adminUsuarioGuardar', token, d).then(function (r) { cerrarHojaC(); if (r.clave) verClave(d.nombre, r, true); else toast(activo ? 'Permisos guardados' : 'Usuario desactivado'); return cargar(); })
        .catch(function (x) { ocupado(b, false); if ($id('usErr')) { $id('usErr').textContent = msg(x); $id('usErr').scrollIntoView({ block: 'center' }); } });
    }
    function tocar(ev) {
      var b = ev.target, d = b.dataset;
      if (d.pf) { var l = PERFILES[Number(d.pf)][1]; S.todo = !l; S.permisos = l ? l.slice() : []; lista(); }
      else if (d.us === 'ok') (u.nuevo ? Promise.resolve() : preguntar({ txt: 'Vas a cambiar lo que puede hacer <b>' + e(u.nombre) + '</b>. Se aplica al instante.' })).then(function () { guardar(b, u.activo); }).catch(function (x) { toast(msg(x)); });
      else if (d.us === 'act') preguntar({ borrar: u.activo, txt: u.activo ? '<b>' + e(u.nombre) + '</b> no va a poder entrar más, desde ahora. Lo podés volver a activar cuando quieras.' : '<b>' + e(u.nombre) + '</b> va a poder entrar con la clave que tenía.', si: u.activo ? 'Sí, desactivar' : 'Sí, activar' }).then(function () { S.todo = u.todo; S.permisos = u.permisos.slice(); S.profesor = u.profesor; guardar(b, !u.activo); }).catch(function (x) { toast(msg(x)); });
      else if (d.us === 'clave') preguntar({ txt: 'Se genera una clave nueva para <b>' + e(u.nombre) + '</b>. La anterior deja de andar y se cierra su sesión.', si: 'Sí, generar' }).then(function () { return api('adminUsuarioClave', token, u.usuario); }).then(function (r) { cerrarHojaC(); verClave(u.nombre, r); }).catch(function (x) { toast(msg(x)); });
    }
    lista();
  }
  function verClave(nombre, r, nuevo) {
    var t = 'Hola ' + nombre + ', ' + (nuevo ? 'ya podés entrar' : 'tu clave nueva') + ' a la app de la comisión del Círculo:\nhttps://federicomolero-sys.github.io/socios-cabb/comision.html\nUsuario: ' + r.usuario + '\nClave: ' + r.clave + '\nCambiala apenas entres, en Más → Cambiar mi clave.';
    modal('<h3 style="margin-top:0">' + (nuevo ? 'Usuario creado' : 'Clave nueva') + '</h3><p>Usuario: <b>' + e(r.usuario) + '</b></p><div class="clave">' + e(r.clave) + '</div><p class="muted">Anotala o pasásela ahora: no se guarda en ningún lado.</p><a class="btn verde" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(t) + '">Mandar por WhatsApp</a>');
  }
})();

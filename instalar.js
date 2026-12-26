/* Socios y Comisión CABB — ofrecer la instalación en el celular.
 * Si el navegador avisa que puede instalar, lo hace con un toque. Si no avisa, muestra los pasos a mano.
 */
(function () {
  var COM = /comision/.test(location.pathname), UA = navigator.userAgent, ev = null, LS = COM ? 'comision_instalar_despues' : 'socios_instalar_despues';
  var ios = /iphone|ipad|ipod/i.test(UA) || (/macintosh/i.test(UA) && navigator.maxTouchPoints > 1), android = /android/i.test(UA), samsung = /SamsungBrowser/i.test(UA), firefox = /firefox|fxios/i.test(UA);
  var adentro = /FBAN|FBAV|Instagram|; wv\)|WhatsApp/i.test(UA); // navegador de adentro de otra app: ahí no se puede instalar
  function instalada() { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; }
  function despues() { try { return Number(localStorage.getItem(LS) || 0) > Date.now(); } catch (e) { return false; } }
  var css = document.createElement('style');
  css.textContent = '.ins{display:flex;align-items:center;gap:12px;background:#fffdf8;border:1px solid var(--linea);border-radius:14px;padding:12px 14px;margin-bottom:14px;font-size:14px;color:var(--tinta)}.ins.oculto{display:none}.ins img{width:42px;height:42px;border-radius:9px;flex:none}.ins .t{flex:1;min-width:0}.ins .t b{display:block}.ins .t span{color:var(--gris);font-size:13px}.ins button{border:0;border-radius:9px;min-height:44px;padding:8px 14px;font-weight:600;background:var(--verde,#1f3d2b);color:#fff}.ins button.no{background:none;color:var(--gris);padding:8px;min-width:44px}' +
    '#insM{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:90;display:flex;align-items:flex-end;justify-content:center}#insM.oculto{display:none}#insM>div{background:#fffdf8;color:var(--tinta);width:100%;max-width:460px;border-radius:18px 18px 0 0;padding:20px 20px calc(22px + env(safe-area-inset-bottom))}#insM h2{margin:0 0 12px;font-size:18px}#insM ol{margin:0;padding-left:22px;font-size:16px;line-height:1.5}#insM li{margin-bottom:9px}#insM .k{display:inline-block;background:#eee7d8;border-radius:6px;padding:0 8px;font-weight:700}#insM p{font-size:13.5px;color:var(--gris);margin:12px 0 0;line-height:1.45}#insM button{width:100%;margin-top:16px;min-height:48px;border:0;border-radius:10px;background:var(--verde,#1f3d2b);color:#fff;font-weight:600;font-size:15px}';
  document.head.appendChild(css);
  var b = document.createElement('div'); b.className = 'ins oculto'; b.id = 'bInstalar';
  b.innerHTML = '<img src="' + (COM ? 'comision-192.png' : 'icon-192.png') + '" alt=""><div class="t"><b>Instalá la app</b><span>' + (COM ? 'Queda en tu pantalla, como cualquier otra' : 'Y tené el carnet siempre a mano') + '</span></div><button type="button" id="bInstalarOk">Instalar</button><button type="button" class="no" id="bInstalarNo" aria-label="Ahora no">✕</button>';
  var top = document.querySelector('header.top'); top.parentNode.insertBefore(b, top.nextSibling);
  var m = document.createElement('div'); m.id = 'insM'; m.className = 'oculto'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Cómo instalar la app'); document.body.appendChild(m);
  m.addEventListener('click', function (e) { if (e.target === m || e.target.tagName === 'BUTTON') m.classList.add('oculto'); });
  function pasos() {
    var l, nota = 'Si ya aparece en tu pantalla de inicio, no hace falta: abrila desde ahí.';
    if (adentro) { l = ['Tocá los tres puntitos <span class="k">⋮</span>', 'Elegí <b>Abrir en ' + (ios ? 'Safari' : 'Chrome') + '</b>', 'Ahí volvé a tocar <b>Instalar</b>']; nota = 'Desde adentro de otra aplicación no se puede instalar.'; }
    else if (ios) l = ['Tocá <b>Compartir</b> <span class="k">⬆︎</span>', 'Bajá y elegí <b>Agregar a inicio</b>', 'Tocá <b>Agregar</b>'];
    else if (samsung) l = ['Tocá el menú <span class="k">☰</span>, abajo a la derecha', 'Elegí <b>Agregar página a</b>', 'Tocá <b>Pantalla de inicio</b> o <b>Aplicaciones</b>'];
    else if (android) { l = ['Tocá los tres puntitos <span class="k">⋮</span> del navegador', 'Elegí <b>' + (firefox ? 'Instalar</b> o <b>Agregar a la pantalla de inicio' : 'Agregar a la pantalla principal</b> o <b>Instalar app') + '</b>', 'Confirmá con <b>Instalar</b>']; }
    else l = ['Buscá el ícono de instalar <span class="k">⊕</span> al final de la barra de direcciones', 'Si no está, abrí el menú <span class="k">⋮</span> y buscá <b>Instalar</b>'];
    m.innerHTML = '<div><h2>Instalar la app</h2><ol>' + l.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol><p>' + nota + '</p><button type="button">Entendido</button></div>'; m.classList.remove('oculto'); m.querySelector('button').focus();
  }
  function instalar() {
    if (!ev) { pasos(); return; }
    var x = ev; ev = null; x.prompt(); x.userChoice.then(function (r) { if (r && r.outcome === 'accepted') { b.classList.add('oculto'); perfil(); } });
  }
  function ver() { b.classList.toggle('oculto', instalada() || despues() || !(ev || ios || android)); perfil(); }
  // Siempre queda un acceso fijo: en Perfil (socios) o en la pantalla de ingreso (comisión)
  var cP = null;
  function perfil() {
    var s = document.getElementById(COM ? 'vLogin' : 'sec-perfil'); if (!s) return;
    if (!cP) { cP = document.createElement('div'); cP.style.cssText = 'text-align:center;margin:4px 0 14px'; cP.innerHTML = '<button type="button" class="link" style="background:none;border:0;color:var(--verde2,#2c5a3f);text-decoration:underline;min-height:44px;font-size:15px">📲 Instalar la app en este equipo</button>'; cP.firstChild.addEventListener('click', instalar); }
    if (cP.parentNode !== s) { var f = COM ? null : s.querySelector('footer'); s.insertBefore(cP, f && f.parentNode === s ? f : null); }
    cP.style.display = instalada() || !b.classList.contains('oculto') ? 'none' : '';
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ev = e; ver(); });
  window.addEventListener('appinstalled', function () { ev = null; b.classList.add('oculto'); if (cP) cP.style.display = 'none'; });
  document.getElementById('bInstalarOk').addEventListener('click', instalar);
  document.getElementById('bInstalarNo').addEventListener('click', function () { try { localStorage.setItem(LS, String(Date.now() + 3 * 864e5)); } catch (e) {} ver(); });
  document.addEventListener('DOMContentLoaded', function () { ver(); setTimeout(perfil, 1500); });
})();

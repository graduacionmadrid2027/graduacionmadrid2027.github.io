// Pinta los totales. Solo hay recuentos: nunca nombres, correos ni teléfonos.
var COLORES = ['#F9C433', '#7CC4E8', '#F0559F', '#EF7D22', '#8FD694', '#A995F5'];
var GRIS = '#8790AD';
var calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
var $ = function (id) { return document.getElementById(id); };

function crear(etiqueta, texto, clase) {
  var e = document.createElement(etiqueta);
  if (texto !== undefined) e.textContent = texto;
  if (clase) e.className = clase;
  return e;
}

function pintar(d) {
  document.querySelector('[data-dato=personas]').textContent = d.personas;

  // Un color por grado (los 6 mayores) y blanco para los demás: todos salen con su nombre. Los invitados, al final
  var grupos = d.grados.slice().sort(function (a, b) { return b.personas - a.personas; }).map(function (g, i) {
    return { n: g.personas, titulo: g.grado, sub: g.universidad, color: COLORES[i] || '#FFFFFF' };
  });
  if (d.invitados) grupos.push({ n: d.invitados, titulo: 'Invitados', sub: 'Amigos y familia', color: GRIS });

  var puntos = $('puntos'), n = 0, primera = !puntos.firstChild;
  ['puntos', 'grados', 'votos'].forEach(function (id) { $(id).textContent = ''; });
  grupos.forEach(function (g) {
    for (var i = 0; i < g.n; i++) {
      var p = crear('i');
      p.style.setProperty('--c', g.color);
      p.style.setProperty('--n', n++);
      puntos.appendChild(p);
    }
    var li = crear('li'), texto = crear('span', g.titulo);
    li.style.setProperty('--c', g.color);
    texto.appendChild(crear('small', g.sub));
    li.append(crear('b', g.n), texto);
    $('grados').appendChild(li);
  });
  puntos.appendChild(crear('i', undefined, 'tu'));

  document.querySelector('.gente').hidden = false;
  document.querySelector('.fecha').hidden = false;

  if (primera && !calma && 'IntersectionObserver' in window) {
    puntos.classList.add('espera');
    new IntersectionObserver(function (v, o) {
      if (v[0].isIntersecting) { puntos.classList.remove('espera'); o.disconnect(); }
    }, { threshold: 0.1 }).observe(puntos);
  }

  var max = Math.max.apply(null, d.fechas.map(function (f) { return f.porcentaje; }));
  d.fechas.forEach(function (f) {
    var gana = f.porcentaje === max;
    var v = crear('div', undefined, gana ? 'gana' : ''), cab = crear('div', undefined, 'voto-cab');
    var nombre = crear('span', f.finde);
    if (gana) nombre.appendChild(crear('small', 'Va ganando'));
    cab.append(nombre, crear('b', f.porcentaje + ' %'));
    var barra = crear('div', undefined, 'barra'), relleno = crear('i');
    relleno.style.setProperty('--p', f.porcentaje + '%');
    barra.appendChild(relleno);
    v.append(cab, barra);
    $('votos').appendChild(v);
  });

  $('actualizado').textContent = 'Actualizado el ' + new Date(d.actualizado).toLocaleString('es-ES', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) + '.';
}

// Solo datos en directo: hasta que llegan, el hueco del número está vacío. Si la hoja falla, se reintenta una vez;
// si vuelve a fallar, la web se queda sin recuentos antes que enseñar unos viejos.
totales.catch(pedirTotales)
  .then(function (d) { pintar(d); document.querySelector('.cuenta').classList.remove('cargando'); })
  .catch(function (e) { document.querySelector('.cuenta').hidden = true; console.warn('Sin datos en directo', e); });

var TEXTO = '¿Vamos con la clase? Fiesta de graduación en junio, en una finca cerca de Madrid, con barra libre y autobús. Apuntarse es gratis y no es una reserva:';
document.querySelectorAll('.compartir').forEach(function (b) {
  b.addEventListener('click', function () {
    var url = location.origin + location.pathname;
    if (navigator.share) { navigator.share({ text: TEXTO, url: url }).catch(function () {}); return; }
    navigator.clipboard.writeText(TEXTO + ' ' + url).then(
      function () { b.textContent = 'Copiado, pégalo en el grupo'; },
      function () { prompt('Copia este enlace:', url); });
  });
});

// En el móvil, el botón fijo sale al pasar la portada y se quita en el bloque final, que ya tiene el suyo
if ('IntersectionObserver' in window) {
  var tapan = new Set();
  var ojo = new IntersectionObserver(function (v) {
    v.forEach(function (x) { tapan[x.isIntersecting ? 'add' : 'delete'](x.target); });
    $('fijo').classList.toggle('visible', !tapan.size);
  });
  ojo.observe(document.querySelector('.portada .boton'));
  ojo.observe(document.querySelector('.final'));
}

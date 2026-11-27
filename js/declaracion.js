// Enlace a la autodeclaración (MCC, en servidor propio) con horario de atención.
// El servicio atiende todos los días de 8:00 a. m. a 10:00 p. m., hora de Colombia.
// Fuera de ese horario el enlace no navega: explica por qué y cuándo vuelve a abrir.
// Sin JavaScript el enlace funciona igual (lleva directo al formulario).
//
// Ojo: esta comprobación es una ayuda para quien visita. Quien cierra de verdad el
// formulario por la noche es el servidor de MCC, que está apagado en ese horario.
(function () {
  'use strict';

  // ---- Horario del servicio (hora de Colombia) ----
  var APERTURA = 8;  // 8:00 a. m.
  var CIERRE = 22;   // 10:00 p. m.: desde esa hora ya no atiende
  var WHATSAPP = 'https://wa.me/573143329279';

  // Colombia es UTC-5 todo el año (no tiene horario de verano): no depende de la zona
  // horaria configurada en el celular de quien visita.
  function horaColombia() {
    var d = new Date(Date.now() - 5 * 3600 * 1000);
    return d.getUTCHours() + d.getUTCMinutes() / 60;
  }
  function abierto() {
    var h = horaColombia();
    return h >= APERTURA && h < CIERRE;
  }

  // ---- Estado visual de los enlaces (pie de página y botón flotante) ----
  function actualizar() {
    var enlaces = document.querySelectorAll('.js-declaracion');
    var ok = abierto();
    for (var i = 0; i < enlaces.length; i++) {
      var el = enlaces[i];
      el.classList.toggle('cerrado', !ok);
      var t = el.querySelector('.fd-texto');
      if (t) t.textContent = t.getAttribute(ok ? 'data-abierto' : 'data-cerrado');
    }
  }

  // ---- Aviso fuera de horario ----
  var fondo = null;
  var quienAbrio = null;

  function construirAviso() {
    fondo = document.createElement('div');
    fondo.className = 'aviso-fondo';
    fondo.hidden = true;

    var caja = document.createElement('div');
    caja.className = 'aviso-caja';
    caja.setAttribute('role', 'alertdialog');
    caja.setAttribute('aria-modal', 'true');
    caja.setAttribute('aria-labelledby', 'aviso-titulo');
    caja.setAttribute('aria-describedby', 'aviso-texto');

    var titulo = document.createElement('h2');
    titulo.id = 'aviso-titulo';
    titulo.textContent = 'La declaración está cerrada por ahora';

    var texto = document.createElement('p');
    texto.id = 'aviso-texto';

    var acciones = document.createElement('div');
    acciones.className = 'aviso-acciones';

    var entendido = document.createElement('button');
    entendido.type = 'button';
    entendido.className = 'button primary';
    entendido.id = 'aviso-cerrar';
    entendido.textContent = 'Entendido';
    entendido.addEventListener('click', cerrarAviso);

    var ayuda = document.createElement('a');
    ayuda.className = 'button light';
    ayuda.id = 'aviso-ayuda';
    ayuda.href = WHATSAPP;
    ayuda.target = '_blank';
    ayuda.rel = 'noopener noreferrer';
    ayuda.textContent = 'Escribir por WhatsApp';

    acciones.appendChild(entendido);
    acciones.appendChild(ayuda);
    caja.appendChild(titulo);
    caja.appendChild(texto);
    caja.appendChild(acciones);
    fondo.appendChild(caja);
    document.body.appendChild(fondo);

    // Clic en el fondo oscuro cierra; Escape cierra; Tab no se sale del aviso.
    fondo.addEventListener('click', function (e) {
      if (e.target === fondo) cerrarAviso();
    });
    document.addEventListener('keydown', function (e) {
      if (fondo.hidden) return;
      if (e.key === 'Escape') {
        cerrarAviso();
      } else if (e.key === 'Tab') {
        var primero = entendido;
        var ultimo = ayuda;
        if (e.shiftKey && document.activeElement === primero) {
          e.preventDefault();
          ultimo.focus();
        } else if (!e.shiftKey && document.activeElement === ultimo) {
          e.preventDefault();
          primero.focus();
        }
      }
    });
  }

  function mostrarAviso(desde) {
    if (!fondo) construirAviso();
    var cuando = horaColombia() < APERTURA ? 'Vuelve hoy' : 'Vuelve mañana';
    document.getElementById('aviso-texto').textContent =
      'Nuestro servicio de declaración atiende todos los días de 8:00 a. m. a 10:00 p. m. ' +
      '(hora de Colombia). A esta hora no podemos procesar tu declaración. ' +
      cuando + ' desde las 8:00 a. m. y la haces con calma.';
    quienAbrio = desde;
    fondo.hidden = false;
    document.getElementById('aviso-cerrar').focus();
  }

  function cerrarAviso() {
    if (!fondo) return;
    fondo.hidden = true;
    if (quienAbrio) quienAbrio.focus();
  }

  // La hora se vuelve a comprobar en cada clic: si la página quedó abierta desde el día,
  // a las 10:00 p. m. el enlace deja de navegar sin tener que recargar.
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('.js-declaracion') : null;
    if (!el || abierto()) return;
    e.preventDefault();
    mostrarAviso(el);
  });

  actualizar();
  setInterval(actualizar, 60000);
})();

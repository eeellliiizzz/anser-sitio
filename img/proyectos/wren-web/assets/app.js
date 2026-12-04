// Anser Cleaning: limpieza en directo del hero, pestañas de «qué incluye» y formulario de presupuesto.

// 1. Limpieza del cristal: la foto aparece velada y la rasqueta la deja nítida; se repite cada 9 s (animación CSS).
//    Aquí solo se pausa: con el botón (WCAG 2.2.2), cuando el hero no se ve o la pestaña está oculta.
//    Si el usuario prefiere menos movimiento, el CSS no muestra la animación ni el botón.
(() => {
  const hero = document.querySelector('.hero');
  const pausa = hero && hero.querySelector('.limpieza-pausa');
  if (!pausa || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let pausado = false, visible = true;
  const aplica = () => hero.classList.toggle('quieto', pausado || !visible || document.hidden);
  pausa.hidden = false;
  pausa.addEventListener('click', () => {
    pausado = !pausado;
    pausa.setAttribute('aria-pressed', String(pausado));
    pausa.setAttribute('aria-label', pausado ? pausa.dataset.seguir : pausa.dataset.pausar);
    pausa.classList.toggle('en-pausa', pausado);
    aplica();
  });
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; aplica(); }).observe(hero);
  document.addEventListener('visibilitychange', aplica);
})();

// 2. Pestañas de «qué incluye cada limpieza» (patrón de pestañas accesible: flechas, Inicio y Fin).
document.querySelectorAll('.tabla').forEach((tabla) => {
  const tabs = [...tabla.querySelectorAll('[role="tab"]')];
  const elige = (tab, foco) => {
    tabs.forEach((t) => {
      const si = t === tab;
      t.setAttribute('aria-selected', String(si));
      t.tabIndex = si ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !si;
    });
    if (foco) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => elige(t));
    t.addEventListener('keydown', (ev) => {
      const ir = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[ev.key];
      if (ir === undefined) return;
      ev.preventDefault();
      elige(tabs[(ir + tabs.length) % tabs.length], true);
    });
  });
});

// 3. Presupuesto: prepara el mensaje y deja enviarlo por SMS, por correo o copiarlo.
document.querySelectorAll('.form').forEach((form) => {
  const listo = form.querySelector('.form-listo');
  const texto = form.querySelector('.form-texto');
  const es = document.documentElement.lang === 'es';
  const obligatorio = es ? 'Obligatorio' : 'Required';
  const cpMal = es ? 'Escribe un código postal de 5 cifras' : 'Enter a 5-digit ZIP code';

  const valida = () => {
    let ok = true;
    form.querySelectorAll('.error').forEach((x) => x.remove());
    form.querySelectorAll('input[required]').forEach((input) => {
      const vacio = !input.value.trim();
      const malCp = input.pattern && !vacio && !new RegExp('^' + input.pattern + '$').test(input.value.trim());
      input.setAttribute('aria-invalid', String(vacio || malCp));
      if (vacio || malCp) {
        ok = false;
        const msg = document.createElement('span');
        msg.className = 'error';
        msg.id = 'err-' + Math.random().toString(36).slice(2);
        msg.textContent = malCp ? cpMal : obligatorio;
        input.after(msg);
        input.setAttribute('aria-describedby', msg.id);
      } else input.removeAttribute('aria-describedby');
    });
    if (!ok) form.querySelector('[aria-invalid="true"]').focus();
    return ok;
  };

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (!valida()) return;
    const lineas = [form.dataset.mensaje, ''];
    new FormData(form).forEach((v, k) => { if (String(v).trim()) lineas.push(`${k}: ${String(v).trim()}`); });
    const msg = lineas.join('\n');
    texto.textContent = msg;
    form.querySelector('.form-wa').removeAttribute('href');
    form.querySelector('.form-sms').removeAttribute('href');
    form.querySelector('.form-correo').removeAttribute('href');
    listo.hidden = false;
    const p = listo.querySelector('p');
    p.setAttribute('tabindex', '-1');
    p.focus();
  });

  const copiar = form.querySelector('.form-copiar');
  copiar.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(texto.textContent); copiar.textContent = copiar.dataset.hecho; }
    catch { const r = document.createRange(); r.selectNodeContents(texto); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
  });
});

// 4. Para no perderse: al llegar a una sección (por un enlace o al abrir la página con #), se ilumina un instante.
(() => {
  const marca = (id) => {
    const el = id && document.getElementById(decodeURIComponent(id));
    if (!el || id === 'contenido') return;
    el.classList.remove('llegada');
    void el.offsetWidth;
    el.classList.add('llegada');
    el.addEventListener('animationend', () => el.classList.remove('llegada'), { once: true });
  };
  document.addEventListener('click', (ev) => {
    const a = ev.target.closest('a[href^="#"]');
    if (a && a.getAttribute('href').length > 1) setTimeout(() => marca(a.getAttribute('href').slice(1)), 350);
  });
  if (location.hash) setTimeout(() => marca(location.hash.slice(1)), 450);
})();

// 5. Vista previa: botón para resaltar los datos pendientes.
(() => {
  const b = document.querySelector('.ver-tbd');
  if (!b) return;
  const n = document.querySelectorAll('mark.tbd').length;
  b.textContent += ` (${n})`;
  b.addEventListener('click', () => {
    const on = document.documentElement.classList.toggle('ver-tbd-on');
    b.setAttribute('aria-pressed', String(on));
  });
})();

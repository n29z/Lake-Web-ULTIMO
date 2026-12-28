/* Lake Miembros · pestaña del huésped. */
(function () {
    'use strict';
    const LM = window.LakeMiembros;
    const { esc, fecha, tarjetaBeneficio, verBeneficio } = window.LakeMiembrosUI;
    const area = document.getElementById('area-miembro');
    const zonaBeneficios = document.getElementById('beneficios-miembro');

    // Google no permite el ingreso desde el navegador interno de Instagram o Facebook.
    const navegadorInterno = /Instagram|FBAN|FBAV|FB_IAB/i.test(navigator.userAgent);

    const btnGoogle = `
        <button data-accion="entrar" class="inline-flex items-center gap-3 bg-white border border-neutral-300 hover:border-lakeDeep hover:shadow-lg rounded-full pl-5 pr-7 py-3.5 text-sm font-medium text-ink transition-all duration-300">
            <iconify-icon icon="logos:google-icon" class="text-xl"></iconify-icon> Entrar con Google
        </button>`;

    function vistaEntrar() {
        const ok = (t) => `<li class="inline-flex items-center gap-1.5"><iconify-icon icon="solar:check-circle-linear" class="text-base text-lakeDeep"></iconify-icon>${t}</li>`;
        return `
          <div class="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_15.5rem] gap-9 md:gap-10 items-center">
            <div class="text-center md:text-left">
              <span class="text-terracotaDark text-[10px] font-semibold uppercase tracking-[0.25em] mb-4 block">Tu cuenta de miembro</span>
              <h2 class="font-serif text-[2rem] leading-[1.1] md:text-[2.6rem] text-ink mb-4">Entrá y mirá<br class="hidden md:block"> <span class="italic">tu voucher</span></h2>
              <p class="text-sm text-neutral-600 leading-relaxed mb-7 max-w-sm mx-auto md:mx-0">Tu descuento y los beneficios en Carlos Paz, en un solo lugar. Si es tu primera vez, te registrás en un minuto.</p>
              <div class="flex justify-center md:justify-start">${btnGoogle}</div>
              ${navegadorInterno ? '<p class="mt-4 text-xs text-terracotaDark leading-relaxed max-w-sm mx-auto md:mx-0">Estás dentro de otra app y Google puede no dejarte entrar. Abrí esta página en Chrome o Safari desde el menú de la app.</p>' : ''}
              <ul class="mt-6 flex flex-wrap justify-center md:justify-start gap-x-5 gap-y-2 text-[11px] font-medium text-neutral-600">
                ${ok('Gratis')}${ok('Sin contraseñas')}${ok('Tu código al instante')}
              </ul>
            </div>
            <div class="relative mx-auto w-full max-w-[16rem]" aria-hidden="true">
              <div class="absolute inset-0 translate-x-3 translate-y-3 rounded-[1.75rem] bg-[#F3E5D6]"></div>
              <div class="relative overflow-hidden rounded-[1.75rem] bg-lakeDeep text-white p-6 shadow-xl md:-rotate-2 transition-transform duration-500 hover:rotate-0">
                <div class="absolute -right-12 -top-12 w-40 h-40 rounded-full bg-accentPrimary/25 blur-2xl"></div>
                <div class="relative flex items-center justify-between mb-6">
                  <span class="text-[9px] font-semibold uppercase tracking-[0.25em] text-accentPrimary">Welcome</span>
                  <img src="https://res.cloudinary.com/dgtu1lv4q/image/upload/w_80/v1779547631/Sello_de_agua_ld5alu.png" alt="" class="w-7 h-7 object-contain opacity-80">
                </div>
                <span class="relative block font-serif text-6xl leading-none text-accentSecondary">5<span class="text-2xl align-top ml-0.5">%</span></span>
                <span class="relative block text-[11px] text-white/70 mt-2">para tu primera reserva</span>
                <div class="relative mt-6 pt-4 border-t border-white/15">
                  <span class="block text-[9px] font-semibold uppercase tracking-[0.2em] text-white/50 mb-2">Tu código</span>
                  <span class="flex items-center gap-2"><span class="h-3 w-32 rounded-full bg-white/20"></span><iconify-icon icon="solar:lock-keyhole-minimalistic-linear" class="text-sm text-white/60"></iconify-icon></span>
                </div>
              </div>
            </div>
          </div>`;
    }

    function vistaRegistro(s, ficha) {
        const cargado = ficha && ficha.origen === 'anfitrion';
        const nombre = (ficha && ficha.nombre) || s.nombre || '';
        return `
          <form data-form="registro" class="flex flex-col gap-6" novalidate>
            <div>
              <span class="text-terracotaDark text-[10px] font-semibold uppercase tracking-[0.25em] mb-3 block">${cargado ? `Te esperábamos · ${ficha.pct} %` : 'Primera vez · 5 %'}</span>
              <h2 class="font-serif text-3xl md:text-4xl text-ink mb-2">Completá tus datos</h2>
              <p class="text-sm text-neutral-600 leading-relaxed">${cargado
                ? 'Ya te cargamos como huésped de Lake. Nos faltan estos datos para activar tu descuento.'
                : 'Con esto quedás registrado como miembro nuevo, con un 5 % para tu primera reserva.'}</p>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              ${campo('nombre', 'Nombre y apellido', 'text', nombre, true, 'name')}
              ${campo('email', 'Gmail', 'email', s.email, false, 'email', true)}
              ${campo('whatsapp', 'WhatsApp', 'tel', (ficha && ficha.whatsapp) || '', true, 'tel', false, '+54 9 351 …')}
              ${campo('ciudad', 'Ciudad', 'text', (ficha && ficha.ciudad) || '', true, 'address-level2')}
              ${campo('grupo', 'Tamaño del grupo (opcional)', 'number', (ficha && ficha.grupo) || '', false, 'off', false, 'Ej. 12')}
            </div>
            <label class="flex gap-3 items-start bg-cardBg rounded-2xl p-5 cursor-pointer">
              <input type="checkbox" name="consentimiento" class="mt-1 w-4 h-4 accent-[#22505D] shrink-0">
              <span class="text-xs text-neutral-700 leading-relaxed">Acepto que Lake Villa guarde estos datos para reconocerme como miembro, mostrarme mi descuento y responderme cuando lo pida, según la Ley 25.326. También acepto que se guarden en servidores de Brasil. Puedo pedir que los borren cuando quiera por WhatsApp o a lakevillaluxu@gmail.com. Leí la <a href="privacidad.html" target="_blank" rel="noopener" class="text-lakeDeep font-medium underline underline-offset-2">política de privacidad</a>.</span>
            </label>
            <p data-error class="hidden text-sm text-terracotaDark"></p>
            <div class="flex flex-wrap items-center gap-4">
              <button class="bg-lakeDeep hover:bg-ink text-white px-8 py-4 rounded-full text-[11px] font-semibold uppercase tracking-widest transition-colors">Hacerme miembro</button>
              <button type="button" data-accion="salir" class="text-[11px] font-semibold uppercase tracking-widest text-neutral-500 hover:text-ink">Salir</button>
            </div>
          </form>`;
    }

    function campo(name, label, type, value, required, autocomplete, readonly, placeholder) {
        return `
          <label class="flex flex-col gap-2 ${name === 'grupo' ? 'md:col-span-2 md:max-w-[50%]' : ''}">
            <span class="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500">${label}</span>
            <input name="${name}" type="${type}" value="${esc(value)}" ${required ? 'required' : ''} ${readonly ? 'readonly' : ''}
                   autocomplete="${autocomplete}" ${placeholder ? `placeholder="${esc(placeholder)}"` : ''} ${type === 'number' ? 'min="1" max="60"' : ''}
                   class="rounded-2xl border border-neutral-300 px-4 py-3 text-base md:text-sm ${readonly ? 'bg-neutral-100 text-neutral-500' : 'bg-white'} focus:outline-none focus:border-lakeDeep">
          </label>`;
    }

    function vistaFicha(f, recienCreado) {
        const activo = f.estadoActual === 'activo';
        const nota = {
            usado: `Ya usaste este descuento el ${fecha(f.usadoEl)}. ¡Gracias por volver!`,
            vencido: `Este descuento venció el ${fecha(f.vence)}. Escribinos y vemos cómo seguir.`,
        }[f.estadoActual];
        return `
          <div class="flex flex-col gap-8">
            <div class="flex items-start justify-between gap-4">
              <div>
                <span class="text-terracotaDark text-[10px] font-semibold uppercase tracking-[0.25em] mb-3 block">${recienCreado ? 'Te damos la bienvenida' : `Hola, ${esc(f.nombre.split(' ')[0])}`}</span>
                <h2 class="font-serif text-3xl md:text-5xl text-ink leading-tight">Ya sos miembro <span class="italic">de Lake</span></h2>
              </div>
              <button data-accion="salir" class="text-[10px] font-semibold uppercase tracking-widest text-neutral-500 hover:text-ink shrink-0 mt-1">Salir</button>
            </div>

            <div class="relative overflow-hidden rounded-[2rem] bg-lakeDeep text-white p-8 md:p-10 ${activo ? '' : 'opacity-80'}">
              <div class="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-accentPrimary/20 blur-2xl"></div>
              <div class="relative grid grid-cols-1 md:grid-cols-[auto_1fr] gap-6 md:gap-12 items-end">
                <div>
                  <span class="block text-[10px] font-semibold uppercase tracking-[0.25em] text-accentPrimary mb-2">${esc(f.nivelNombre)}</span>
                  <span class="font-serif text-7xl md:text-8xl leading-none text-accentSecondary">${f.pct}<span class="text-4xl align-top ml-1">%</span></span>
                </div>
                <dl class="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
                  <div class="col-span-2">
                    <dt class="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50 mb-1">Tu código</dt>
                    <dd class="font-mono text-xl md:text-2xl tracking-wide select-all break-all ${activo ? '' : 'line-through decoration-white/40'}">${esc(f.codigo)}</dd>
                  </div>
                  <div><dt class="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50 mb-1">Vence</dt><dd>${fecha(f.vence)}</dd></div>
                  <div><dt class="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50 mb-1">Estado</dt><dd><span class="inline-block px-3 py-1 rounded-full text-[9px] font-semibold uppercase tracking-widest ${activo ? 'bg-accentPrimary text-ink' : 'bg-white/15 text-white'}">${{ activo: 'Activo', usado: 'Usado', vencido: 'Vencido' }[f.estadoActual]}</span></dd></div>
                </dl>
              </div>
            </div>

            ${activo ? `
              <div class="flex flex-col sm:flex-row sm:items-center gap-4">
                <button data-accion="copiar" data-codigo="${esc(f.codigo)}" class="inline-flex justify-center items-center gap-3 whitespace-nowrap shrink-0 bg-accentPrimary hover:bg-lakeDeep text-ink hover:text-white px-8 py-4 rounded-full text-[11px] font-semibold uppercase tracking-widest transition-colors shadow-md">
                  <iconify-icon icon="solar:copy-linear" class="text-lg"></iconify-icon> <span data-copiar-texto>Copiar código</span>
                </button>
                <p class="text-base md:text-[17px] text-neutral-700 leading-relaxed text-center sm:text-left">Cuando reserves por Airbnb, pegá este código en el chat de Airbnb y te aplicamos el descuento.</p>
              </div>` : `<p class="text-sm text-neutral-600">${nota}</p>`}
          </div>`;
    }

    function seccionBeneficios() {
        const pubs = LM.beneficios();
        const cats = [['todos', 'Todos'], ...Object.entries(LM.CATEGORIAS)];
        return `
            <div class="flex flex-col gap-6">
              <div class="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                  <span class="text-terracotaDark text-[10px] font-semibold uppercase tracking-[0.25em] mb-2 block">Solo para miembros</span>
                  <h2 class="font-serif text-3xl md:text-4xl text-ink">Beneficios en <span class="italic">Carlos Paz</span></h2>
                </div>
                ${pubs.length ? `<span class="text-xs font-semibold text-neutral-500">${pubs.length} ${pubs.length === 1 ? 'promoción' : 'promociones'}</span>` : ''}
              </div>
              ${pubs.length ? `
              <div class="flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoría">
                ${cats.map(([k, v], i) => `<button data-accion="filtrar" data-cat="${k}" aria-pressed="${i === 0}" class="rounded-full px-4 py-2 text-[10px] font-semibold uppercase tracking-widest border transition-colors aria-pressed:bg-lakeDeep aria-pressed:text-white aria-pressed:border-lakeDeep border-neutral-300 text-ink hover:border-lakeDeep">${v}</button>`).join('')}
              </div>
              <div data-beneficios class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">${pubs.map((p) => tarjetaBeneficio(p)).join('')}</div>
              <p data-sin-resultados class="hidden text-sm text-neutral-500">No hay beneficios en esta categoría por ahora.</p>
              <div class="flex justify-center"><button data-accion="ver-mas" class="hidden rounded-full border border-neutral-400/70 hover:border-lakeDeep px-8 py-3 text-[11px] font-semibold uppercase tracking-widest text-ink transition-colors">Ver más</button></div>`
              : `<div class="rounded-[2rem] border-2 border-dashed border-neutral-400/40 bg-white/40 px-6 py-10 md:py-12 flex flex-col items-center text-center gap-3">
                  <span class="w-12 h-12 rounded-2xl bg-white flex items-center justify-center"><iconify-icon icon="solar:map-point-wave-linear" class="text-xl text-terracotaDark"></iconify-icon></span>
                  <p class="text-sm text-neutral-600 max-w-sm leading-relaxed">Pronto vas a ver acá promos de lugares turísticos, gastronómicos y de entretenimiento de Carlos Paz.</p>
                </div>`}
            </div>`;
    }

    const vistaCargando = (texto = 'Buscando tu cuenta…') => `
          <div class="flex flex-col items-center justify-center min-h-[14rem] gap-4 text-neutral-500" role="status">
            <iconify-icon icon="svg-spinners:ring-resize" class="text-3xl text-lakeDeep"></iconify-icon>
            <span class="text-sm">${texto}</span>
          </div>`;

    const vistaError = (mensaje) => `
          <div class="text-center flex flex-col items-center justify-center min-h-[14rem] gap-5" role="alert">
            <p class="text-base text-neutral-700 max-w-sm leading-relaxed">${esc(mensaje)}</p>
            <button data-accion="reintentar" class="bg-lakeDeep hover:bg-ink text-white px-8 py-4 rounded-full text-[11px] font-semibold uppercase tracking-widest transition-colors">Probar de nuevo</button>
          </div>`;

    function marcarNivel(nivel) {
        document.querySelectorAll('[data-nivel-card]').forEach((c) => {
            const es = c.dataset.nivelCard === nivel;
            c.toggleAttribute('data-actual', es);
            c.querySelector('[data-tu-nivel]').classList.toggle('hidden', !es);
        });
    }

    function render(recienCreado) {
        marcarNivel(null);
        zonaBeneficios.innerHTML = '';
        zonaBeneficios.classList.add('hidden');
        const s = LM.sesion();
        if (!s) { area.innerHTML = vistaEntrar(); return; }
        if (LM.esDueno()) { area.innerHTML = vistaCargando('Abriendo…'); location.replace(area.dataset.panel); return; }
        const f = LM.miFicha();
        if (!f || !f.consentimiento) { area.innerHTML = vistaRegistro(s, f); return; }
        area.innerHTML = vistaFicha(f, recienCreado);
        marcarNivel(f.nivel);
        zonaBeneficios.innerHTML = seccionBeneficios();
        zonaBeneficios.classList.remove('hidden');
        vista = { cat: 'todos', limite: POR_PAGINA };
        mostrarBeneficios();
    }

    zonaBeneficios.addEventListener('click', (e) => {
        const b = e.target.closest('[data-accion]');
        if (!b) return;
        if (b.dataset.accion === 'ver-beneficio') {
            const p = LM.beneficioPorId(b.dataset.id);
            if (p) verBeneficio(p);
        } else if (b.dataset.accion === 'filtrar') {
            zonaBeneficios.querySelectorAll('[data-accion="filtrar"]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
            vista = { cat: b.dataset.cat, limite: POR_PAGINA };
            mostrarBeneficios();
        } else if (b.dataset.accion === 'ver-mas') {
            vista.limite += POR_PAGINA;
            mostrarBeneficios();
        }
    });

    // Muestra de a 12 promos para que la página cargue rápido.
    const POR_PAGINA = 12;
    let vista = { cat: 'todos', limite: POR_PAGINA };
    function mostrarBeneficios() {
        const tarjetas = [...zonaBeneficios.querySelectorAll('[data-beneficios] > article')];
        if (!tarjetas.length) return;
        const coinciden = tarjetas.filter((a) => vista.cat === 'todos' || a.dataset.cat === vista.cat);
        tarjetas.forEach((a) => { a.hidden = true; });
        coinciden.slice(0, vista.limite).forEach((a) => { a.hidden = false; });
        zonaBeneficios.querySelector('[data-sin-resultados]').classList.toggle('hidden', coinciden.length > 0);
        zonaBeneficios.querySelector('[data-accion="ver-mas"]').classList.toggle('hidden', coinciden.length <= vista.limite);
    }

    area.addEventListener('click', async (e) => {
        const b = e.target.closest('[data-accion]');
        if (!b) return;
        if (b.dataset.accion === 'entrar') {
            b.disabled = true;
            try { await LM.conectar(); render(); } catch (err) { area.innerHTML = vistaError(err.message); }
        } else if (b.dataset.accion === 'reintentar') {
            location.reload();
        } else if (b.dataset.accion === 'salir') {
            await LM.salir(); render();
        } else if (b.dataset.accion === 'copiar') {
            const txt = b.querySelector('[data-copiar-texto]');
            let ok = false;
            try { await navigator.clipboard.writeText(b.dataset.codigo); ok = true; } catch (err) { /* se prueba el método clásico */ }
            if (!ok) {
                const t = Object.assign(document.createElement('textarea'), { value: b.dataset.codigo });
                t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0';
                document.body.appendChild(t); t.select();
                try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
                t.remove();
            }
            txt.textContent = ok ? '¡Copiado!' : 'Seleccioná el código y copialo';
            setTimeout(() => { txt.textContent = 'Copiar código'; }, 2500);
        }
    });

    area.addEventListener('submit', async (e) => {
        const form = e.target.closest('[data-form="registro"]');
        if (!form) return;
        e.preventDefault();
        const err = form.querySelector('[data-error]');
        const v = (n) => form.elements[n].value.trim();
        const falta = [];
        if (!v('nombre')) falta.push('tu nombre');
        if (v('whatsapp').replace(/\D/g, '').length < 8) falta.push('un WhatsApp válido');
        if (!v('ciudad')) falta.push('tu ciudad');
        let msg = falta.length ? `Nos falta ${falta.join(', ')}.` : '';
        if (!msg && !form.elements.consentimiento.checked) msg = 'Para hacerte miembro tenés que aceptar el uso de tus datos.';
        if (msg) { err.textContent = msg; err.classList.remove('hidden'); return; }
        const boton = form.querySelector('button:not([type="button"])');
        const texto = boton.textContent;
        err.classList.add('hidden');
        boton.disabled = true; boton.textContent = 'Guardando…';
        try {
            await LM.registrar({ nombre: v('nombre'), whatsapp: v('whatsapp'), ciudad: v('ciudad'), grupo: v('grupo'), acepta: true });
        } catch (fallo) {
            err.textContent = fallo.message; err.classList.remove('hidden');
            boton.disabled = false; boton.textContent = texto;
            return;
        }
        render(true);
        area.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    // Portada: las fotos de Lake van cambiando con un fundido suave.
    (function rotarPortada() {
        const fotos = [...document.querySelectorAll('[data-portada]')];
        if (fotos.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        let i = 0;
        setInterval(() => {
            fotos[i].classList.replace('opacity-100', 'opacity-0');
            i = (i + 1) % fotos.length;
            fotos[i].classList.replace('opacity-0', 'opacity-100');
        }, 6000);
    })();

    async function arrancar() {
        area.innerHTML = vistaCargando();
        try {
            const volviendo = await LM.iniciar();
            render();
            if (volviendo && LM.sesion()) area.scrollIntoView({ block: 'center' });
        } catch (err) { area.innerHTML = vistaError(err.message); }
    }
    // Si la persona vuelve atrás desde Google, la página se rearma.
    window.addEventListener('pageshow', (e) => { if (e.persisted) arrancar(); });
    arrancar();
})();

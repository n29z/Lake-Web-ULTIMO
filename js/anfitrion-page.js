/* Lake Miembros · panel del anfitrión. */
(function () {
    'use strict';
    const LM = window.LakeMiembros;
    const { esc, fecha, chipEstado, tarjetaBeneficio, verBeneficio } = window.LakeMiembrosUI;
    const panel = document.getElementById('panel');
    let filtro = '';
    let aviso = null; // {tipo, html}

    const boton = (accion, texto, extra = '', clase = '') =>
        `<button data-accion="${accion}" ${extra} class="text-[10px] font-semibold uppercase tracking-widest rounded-full px-4 py-2 transition-colors ${clase}">${texto}</button>`;

    function tarjetaMiembro(m) {
        return `
          <div class="bg-white rounded-2xl p-5 flex flex-col md:flex-row md:items-center gap-4 justify-between">
            <div>
              <div class="flex items-center gap-3 mb-1"><span class="font-mono text-lg tracking-wide">${esc(m.codigo)}</span>${chipEstado(m.estadoActual)}</div>
              <p class="text-sm text-neutral-700">${esc(m.nombre || '(sin nombre)')} · ${m.pct} % · vence ${fecha(m.vence)}</p>
              <p class="text-xs text-neutral-500">${esc(m.email)}${m.whatsapp ? ' · ' + esc(m.whatsapp) : ''}</p>
            </div>
            ${m.estadoActual === 'activo' ? boton('usado', 'Marcar como usado', `data-email="${esc(m.email)}"`, 'bg-lakeDeep text-white hover:bg-ink') : ''}
          </div>`;
    }

    const detalleNivel = (m) => `${esc(m.nivelNombre)} · ${m.estadias === 0 ? 'registro web' : m.estadias === 1 ? '1 estadía' : m.estadias + ' estadías'}`;
    const detalleEstado = (m) => `${m.usadoEl ? `<span class="block text-[11px] text-neutral-500 mt-1">${fecha(m.usadoEl)}</span>` : ''}${!m.consentimiento ? '<span class="block text-[11px] text-terracotaDark mt-1">Falta que entre</span>' : ''}`;
    const acciones = (m) => `
              ${boton('estadia', '+1 estadía', `data-email="${esc(m.email)}"`, 'border border-neutral-300 hover:border-lakeDeep text-ink')}
              ${m.estadoActual === 'activo' ? boton('usado', 'Usado', `data-email="${esc(m.email)}"`, 'border border-neutral-300 hover:border-lakeDeep text-ink') : ''}
              ${boton('borrar', 'Borrar', `data-email="${esc(m.email)}" aria-label="Borrar a ${esc(m.nombre || m.email)}"`, '!px-2 text-terracotaDark hover:bg-accentSecondary/15')}`;

    // Compu: una fila de la tabla. Celular y tablet: una ficha, para no tener que correr la pantalla al costado.
    function fila(m) {
        return `
          <tr class="border-b border-neutral-100 last:border-0 align-top">
            <td class="py-4 pr-4"><span class="font-medium text-ink">${esc(m.nombre || '—')}</span><span class="block text-xs text-neutral-500 break-all">${esc(m.email)}</span></td>
            <td class="py-4 pr-4"><span class="whitespace-nowrap">${esc(m.whatsapp || '—')}</span><span class="block text-xs text-neutral-500">${esc(m.ciudad)}</span></td>
            <td class="py-4 pr-4"><span class="block font-serif text-xl text-lakeDeep">${m.pct} %</span><span class="whitespace-nowrap text-xs text-neutral-500">${detalleNivel(m)}</span></td>
            <td class="py-4 pr-4 whitespace-nowrap"><span class="font-mono text-[11px]">${esc(m.codigo)}</span><span class="block text-xs text-neutral-500 mt-1">vence ${fecha(m.vence)}</span></td>
            <td class="py-4 pr-4 whitespace-nowrap">${chipEstado(m.estadoActual)}${detalleEstado(m)}</td>
            <td class="py-4 pr-4 whitespace-nowrap">${fecha(m.alta)}</td>
            <td class="py-4 text-right whitespace-nowrap">${acciones(m)}</td>
          </tr>`;
    }
    function ficha(m) {
        return `
          <li class="rounded-2xl bg-cardBg p-5 flex flex-col gap-4 min-w-0">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0"><span class="block font-medium text-ink">${esc(m.nombre || '—')}</span><span class="block text-xs text-neutral-600 break-all">${esc(m.email)}</span>
                <span class="block text-xs text-neutral-600">${[m.whatsapp, m.ciudad].filter(Boolean).map(esc).join(' · ')}</span></div>
              <div class="text-right shrink-0">${chipEstado(m.estadoActual)}${detalleEstado(m)}</div>
            </div>
            <div class="flex items-center gap-4">
              <span class="font-serif text-3xl text-lakeDeep whitespace-nowrap">${m.pct} %</span>
              <div class="min-w-0 text-xs text-neutral-600"><span class="block font-mono text-sm text-ink">${esc(m.codigo)}</span>vence ${fecha(m.vence)}<span class="block">${detalleNivel(m)}</span></div>
            </div>
            <div class="flex flex-wrap gap-1.5">${acciones(m)}</div>
          </li>`;
    }

    const inputCls = 'rounded-2xl border border-neutral-300 px-4 py-3 text-base md:text-sm min-w-0 bg-white focus:outline-none focus:border-lakeDeep';
    function seccionBeneficios() {
        const pubs = LM.listarBeneficios();
        return `
            <div class="bg-white rounded-[2rem] p-5 md:p-8 flex flex-col gap-6">
              <div>
                <h2 class="font-serif text-2xl text-ink">Beneficios en Carlos Paz <span class="text-neutral-400 text-lg">(${pubs.length})</span></h2>
                <p class="text-xs text-neutral-600 mt-1">Promos de lugares turísticos, gastronómicos y de entretenimiento. Los miembros las ven debajo de su voucher. Publicá solo lo que el lugar ofrece o acordaste con el dueño.</p>
              </div>
              <form data-form="beneficio" class="bg-cardBg rounded-[1.5rem] p-5 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-3">
                <select name="categoria" required class="${inputCls}">
                  <option value="">Categoría…</option>
                  ${Object.entries(LM.CATEGORIAS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}
                </select>
                <input name="lugar" required placeholder="Nombre del lugar" class="${inputCls}">
                <input name="beneficio" required placeholder="Beneficio (ej. 2x1 en tragos de 19 a 21)" class="${inputCls}">
                <input name="etiqueta" maxlength="18" placeholder="Etiqueta de la imagen (ej. 2 x 1, 15 % OFF)" class="${inputCls}">
                <label class="md:col-span-2 flex flex-col sm:flex-row sm:items-center gap-3 rounded-2xl border border-dashed border-neutral-400 bg-white px-4 py-3 text-sm text-neutral-600 cursor-pointer hover:border-lakeDeep">
                  <iconify-icon icon="solar:gallery-add-linear" class="text-2xl text-lakeDeep"></iconify-icon>
                  <span class="flex-1"><strong class="font-semibold text-ink">Foto del lugar</strong> (opcional). Subila como sale del celular: se achica sola antes de guardarse. <span data-foto-info class="block text-xs text-lakeDeep"></span></span>
                  <input name="archivo" type="file" accept="image/*" class="text-xs file:mr-3 file:rounded-full file:border-0 file:bg-cardBg file:px-4 file:py-2 file:text-xs file:font-semibold">
                </label>
                <textarea name="descripcion" rows="3" placeholder="Descripción, días y condiciones: qué es el lugar, horarios, cómo se pide el beneficio" class="${inputCls} md:col-span-2"></textarea>
                <input name="instagram" placeholder="Instagram (usuario, ej. lakevilla)" class="${inputCls}">
                <input name="ubicacion" placeholder="Ubicación (dirección en Carlos Paz)" class="${inputCls}">
                <label class="flex items-center gap-3 text-sm text-neutral-600">Válido hasta <input name="vigencia" type="date" class="${inputCls} flex-1"></label>
                <button class="md:justify-self-end rounded-full bg-lakeDeep text-white px-6 py-3 text-[10px] font-semibold uppercase tracking-widest">Publicar</button>
              </form>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                ${pubs.map((p) => tarjetaBeneficio(p, { borrable: true })).join('') || '<p class="text-sm text-neutral-500">Todavía no hay publicaciones.</p>'}
              </div>
            </div>`;
    }

    function vistaPanel(s) {
        const todos = LM.listar().sort((a, b) => b.alta.localeCompare(a.alta));
        const cuenta = (e) => todos.filter((m) => m.estadoActual === e).length;
        const q = filtro.toLowerCase();
        const visibles = q ? todos.filter((m) => [m.nombre, m.email, m.ciudad, m.codigo, m.whatsapp].join(' ').toLowerCase().includes(q)) : todos;

        return `
          <div class="max-w-7xl mx-auto pt-12 md:pt-16 flex flex-col gap-8">
            <div class="flex flex-wrap items-center justify-between gap-4">
              <p class="text-sm text-neutral-700">Entraste como <strong class="font-semibold">${esc(s.email)}</strong></p>
              <div class="flex gap-2">
                ${boton('salir', 'Salir', '', 'border border-neutral-400/60 text-ink hover:border-ink')}
              </div>
            </div>

            ${aviso ? `<div class="rounded-2xl px-6 py-4 text-sm ${aviso.tipo === 'ok' ? 'bg-accentPrimary/25 text-lakeDeep' : 'bg-accentSecondary/25 text-terracotaDark'}">${aviso.html}</div>` : ''}

            <div class="bg-white/70 rounded-[1.75rem] px-6 py-5 flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
              <span class="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500">Vouchers sin entregar</span>
              <div class="flex flex-wrap gap-6 text-sm text-ink">${Object.entries(LM.disponibles()).map(([p, n]) => `<span><strong class="font-serif text-2xl text-lakeDeep">${n.toLocaleString('es-AR')}</strong> de ${p} %</span>`).join('')}</div>
              ${boton('exportar', 'Descargar planilla', '', 'md:ml-auto border border-neutral-400/60 text-ink hover:border-ink')}
            </div>

            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
              ${[['Miembros', todos.length], ['Activos', cuenta('activo')], ['Usados', cuenta('usado')], ['Vencidos', cuenta('vencido')]].map(([t, n]) => `
                <div class="bg-white/70 rounded-[1.75rem] p-6"><span class="block text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500 mb-2">${t}</span><span class="font-serif text-4xl text-ink">${n}</span></div>`).join('')}
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form data-form="buscar" class="bg-cardBg rounded-[2rem] p-7 md:p-8 flex flex-col gap-4">
                <div>
                  <h2 class="font-serif text-2xl text-ink">Verificar un código</h2>
                  <p class="text-xs text-neutral-600 mt-1">Pegá el código que te mandan por WhatsApp o por Airbnb. El último número indica el descuento: -1 = 5 %, -2 = 10 %, -3 = 15 %.</p>
                </div>
                <div class="flex gap-2">
                  <input name="codigo" required placeholder="LAKEDESC-XXXXXX-2" autocomplete="off" class="flex-1 min-w-0 rounded-full border border-neutral-300 px-5 py-3 text-base md:text-sm uppercase tracking-wider bg-white focus:outline-none focus:border-lakeDeep">
                  <button class="rounded-full bg-lakeDeep text-white px-6 text-[10px] font-semibold uppercase tracking-widest">Buscar</button>
                </div>
                <div data-resultado></div>
              </form>

              <form data-form="agregar" class="bg-cardBg rounded-[2rem] p-7 md:p-8 flex flex-col gap-4">
                <div>
                  <h2 class="font-serif text-2xl text-ink">Agregar huésped</h2>
                  <p class="text-xs text-neutral-600 mt-1">1 vez = Friends 10 %, 2 o más = Signature 15 %. El código se genera solo. El huésped ve su descuento y su código al entrar con ese Gmail.</p>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input name="email" type="email" required placeholder="Gmail del huésped" class="rounded-full border border-neutral-300 px-5 py-3 text-base md:text-sm bg-white focus:outline-none focus:border-lakeDeep">
                  <input name="nombre" required placeholder="Nombre" class="rounded-full border border-neutral-300 px-5 py-3 text-base md:text-sm bg-white focus:outline-none focus:border-lakeDeep">
                </div>
                <div class="flex flex-wrap items-center gap-3">
                  <label class="flex items-center gap-2 bg-white rounded-full pl-4 pr-2 py-1.5 text-sm border border-neutral-300">
                    Veces que vino
                    <input name="estadias" type="number" min="1" max="50" value="1" required class="w-14 rounded-full bg-cardBg px-2 py-1.5 text-center focus:outline-none">
                  </label>
                  <span data-pct-preview class="text-sm text-lakeDeep font-medium">Friends · 10 %</span>
                  <button class="ml-auto rounded-full bg-lakeDeep text-white px-6 py-3 text-[10px] font-semibold uppercase tracking-widest">Agregar</button>
                </div>
              </form>
            </div>

            ${seccionBeneficios()}

            <div class="bg-white rounded-[2rem] p-5 md:p-8">
              <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
                <h2 class="font-serif text-2xl text-ink">Miembros <span class="text-neutral-400 text-lg">(${visibles.length})</span></h2>
                <input data-filtro value="${esc(filtro)}" aria-label="Filtrar miembros" placeholder="Filtrar por nombre, Gmail o código" class="w-full md:w-96 rounded-full border border-neutral-300 px-5 py-2.5 text-base md:text-sm focus:outline-none focus:border-lakeDeep">
              </div>
              ${visibles.length ? `
              <ul class="xl:hidden grid grid-cols-1 md:grid-cols-2 gap-4">${visibles.map(ficha).join('')}</ul>
              <table class="hidden xl:table w-full text-sm text-neutral-700">
                <thead>
                  <tr class="text-left text-[10px] font-semibold uppercase tracking-[0.15em] text-neutral-500 border-b border-neutral-200">
                    ${['Nombre · Gmail', 'WhatsApp · ciudad', 'Nivel · estadías', 'Código', 'Estado', 'Alta'].map((t) => `<th class="py-3 pr-4 font-semibold">${t}</th>`).join('')}<th class="py-3" aria-label="Acciones"></th>
                  </tr>
                </thead>
                <tbody>${visibles.map(fila).join('')}</tbody>
              </table>`
              : `<p class="py-10 text-center text-sm text-neutral-500">${todos.length ? 'No hay miembros que coincidan.' : 'Todavía no hay miembros.'}</p>`}
            </div>
          </div>`;
    }

    // Sin la cuenta de Lake Villa acá no hay nada para ver: se vuelve a Miembros, el único ingreso.
    function render() {
        if (!LM.esDueno()) { location.replace(panel.dataset.miembros); return; }
        document.title = 'Panel del anfitrión — Lake Miembros';
        document.getElementById('portada-panel').classList.remove('invisible');
        panel.innerHTML = vistaPanel(LM.sesion());
    }

    // Mientras se guarda algo, el panel se atenúa y no acepta otro clic.
    function ocupar(si) {
        panel.toggleAttribute('aria-busy', si);
        panel.style.opacity = si ? '.55' : '';
        panel.style.pointerEvents = si ? 'none' : '';
    }

    panel.addEventListener('click', async (e) => {
        const b = e.target.closest('[data-accion]');
        if (!b) return;
        const accion = b.dataset.accion;
        if (accion === 'reintentar') { location.reload(); return; }
        if (panel.hasAttribute('aria-busy')) return;
        ocupar(true);
        try {
            if (accion === 'salir') {
                await LM.salir(); aviso = null;
            } else if (accion === 'exportar') {
                const url = URL.createObjectURL(new Blob([await LM.exportarCSV()], { type: 'text/csv;charset=utf-8' }));
                const a = Object.assign(document.createElement('a'), { href: url, download: `vouchers-lake-${new Date().toISOString().slice(0, 10)}.csv` });
                document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
                return;
            } else if (accion === 'usado') {
                const m = await LM.marcarUsado(b.dataset.email);
                aviso = { tipo: 'ok', html: `Código <strong>${esc(m.codigo)}</strong> de ${esc(m.nombre || m.email)} marcado como usado.` };
            } else if (accion === 'estadia') {
                const email = b.dataset.email;
                if (!confirm(`¿Sumar una estadía a ${email}? Su descuento se renueva con un código nuevo y 12 meses de vigencia.`)) return;
                const m = await LM.registrarEstadia(email);
                aviso = { tipo: 'ok', html: `${esc(m.nombre || m.email)} ya vino ${m.estadias} ${m.estadias === 1 ? 'vez' : 'veces'}: ahora tiene ${m.pct} % con el código <strong class="font-serif text-lg tracking-wider">${esc(m.codigo)}</strong>, vence el ${fecha(m.vence)}.` };
            } else if (accion === 'ver-beneficio') {
                const p = LM.beneficioPorId(b.dataset.id);
                if (p) verBeneficio(p);
                return;
            } else if (accion === 'borrar-beneficio') {
                if (!confirm(`¿Borrar la publicación de ${b.dataset.lugar}? Los miembros dejan de verla.`)) return;
                await LM.borrarBeneficio(b.dataset.id);
                aviso = { tipo: 'ok', html: `Publicación de ${esc(b.dataset.lugar)} borrada.` };
            } else if (accion === 'borrar') {
                const email = b.dataset.email;
                if (!confirm(`¿Borrar a ${email} de Lake Miembros? Se eliminan todos sus datos y no se puede deshacer.`)) return;
                await LM.borrar(email);
                aviso = { tipo: 'ok', html: `${esc(email)} fue borrado.` };
            }
        } catch (err) {
            aviso = { tipo: 'error', html: esc(err.message) };
        } finally { ocupar(false); }
        render();
        if (aviso) panel.scrollIntoView({ block: 'start' });
    });

    // Achica la foto a 900 px de ancho máximo y la pasa a WebP (o JPEG) liviano.
    function comprimirFoto(archivo, ancho = 900, calidad = 0.72) {
        return new Promise((ok, mal) => {
            if (!archivo.type.startsWith('image/')) { mal(new Error('El archivo no es una imagen.')); return; }
            const url = URL.createObjectURL(archivo);
            const img = new Image();
            img.onload = () => {
                const k = Math.min(1, ancho / img.naturalWidth);
                const c = Object.assign(document.createElement('canvas'), { width: Math.round(img.naturalWidth * k), height: Math.round(img.naturalHeight * k) });
                c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
                URL.revokeObjectURL(url);
                let dato = c.toDataURL('image/webp', calidad);
                if (!dato.startsWith('data:image/webp')) dato = c.toDataURL('image/jpeg', calidad);
                ok(dato);
            };
            img.onerror = () => { URL.revokeObjectURL(url); mal(new Error('No se pudo leer la foto.')); };
            img.src = url;
        });
    }
    const pesoKB = (dataUrl) => Math.round((dataUrl.length - dataUrl.indexOf(',') - 1) * 0.75 / 1024);

    panel.addEventListener('change', async (e) => {
        if (e.target.name !== 'archivo') return;
        const info = panel.querySelector('[data-foto-info]');
        const f = e.target.files[0];
        if (!f) { info.textContent = ''; return; }
        try {
            const d = await comprimirFoto(f);
            info.textContent = `${f.name}: ${Math.round(f.size / 1024).toLocaleString('es-AR')} KB → ${pesoKB(d)} KB`;
        } catch (err) { info.textContent = err.message; }
    });

    panel.addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.target;
        if (panel.hasAttribute('aria-busy')) return;
        ocupar(true);
        try {
            if (form.dataset.form === 'buscar') {
                const r = await LM.buscarPorCodigo(form.codigo.value);
                form.querySelector('[data-error]')?.remove();
                const msg = (clase, html) => `<div class="rounded-2xl px-5 py-4 text-sm ${clase}">${html}</div>`;
                form.querySelector('[data-resultado]').innerHTML =
                    r.tipo === 'miembro' ? tarjetaMiembro(r.miembro)
                    : r.tipo === 'historial' ? msg('bg-white text-neutral-700', `<strong class="font-mono">${esc(r.codigo)}</strong> (${r.pct} %) está <strong>${esc(r.estado.toLowerCase())}</strong>${r.email ? ` · era de ${esc(r.email)}` : ''} · ${fecha(r.fecha)}. No aplicar el descuento.`)
                    : r.tipo === 'disponible' ? msg('bg-accentSecondary/25 text-terracotaDark', `<strong class="font-mono">${esc(r.codigo)}</strong> es de la lista pero <strong>todavía no se le entregó a nadie</strong>. No aplicar el descuento.`)
                    : msg('bg-accentSecondary/25 text-terracotaDark', `<strong class="font-mono">${esc(r.codigo || '—')}</strong> <strong>no existe</strong> en la lista de vouchers. Puede estar mal copiado o modificado: no aplicar el descuento.`);
                return;
            }
            if (form.dataset.form === 'beneficio') {
                const d = Object.fromEntries(new FormData(form));
                d.imagen = d.archivo && d.archivo.size ? await comprimirFoto(d.archivo) : '';
                delete d.archivo;
                const p = await LM.agregarBeneficio(d);
                aviso = { tipo: 'ok', html: `Publicado: <strong>${esc(p.lugar)}</strong> · ${esc(p.beneficio)}. Ya lo ven los miembros.` };
                render();
                return;
            }
            if (form.dataset.form === 'agregar') {
                const m = await LM.agregarHuesped({ email: form.email.value, nombre: form.nombre.value, estadias: form.estadias.value });
                aviso = { tipo: 'ok', html: `Listo: ${esc(m.nombre)} tiene ${m.pct} % con el código <strong class="font-serif text-lg tracking-wider">${esc(m.codigo)}</strong>, vence el ${fecha(m.vence)}.` };
                filtro = '';
                render();
            }
        } catch (err) {
            // El error se muestra en el mismo formulario, sin perder lo que ya se escribió.
            let p = form.querySelector('[data-error]');
            if (!p) { p = document.createElement('p'); p.dataset.error = ''; p.className = 'text-sm text-terracotaDark'; p.setAttribute('role', 'alert'); form.append(p); }
            p.textContent = err.message;
            return;
        } finally { ocupar(false); }
        if (aviso && form.dataset.form !== 'buscar') panel.scrollIntoView({ block: 'start' });
    });

    panel.addEventListener('input', (e) => {
        if (e.target.name === 'estadias') {
            const n = Number(e.target.value);
            panel.querySelector('[data-pct-preview]').textContent = n >= 2 ? 'Signature · 15 %' : n === 1 ? 'Friends · 10 %' : '';
            return;
        }
        if (!e.target.matches('[data-filtro]')) return;
        filtro = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const inp = panel.querySelector('[data-filtro]');
        inp.focus(); inp.setSelectionRange(pos, pos);
    });

    async function arrancar() {
        panel.innerHTML = `
          <div class="pt-20 flex flex-col items-center gap-4 text-neutral-500" role="status">
            <iconify-icon icon="svg-spinners:ring-resize" class="text-3xl text-lakeDeep"></iconify-icon>
            <span class="text-sm">Abriendo…</span>
          </div>`;
        try { await LM.iniciar(); render(); } catch (err) {
            panel.innerHTML = `
              <div class="max-w-md mx-auto pt-20 text-center flex flex-col items-center gap-5" role="alert">
                <p class="text-base text-neutral-700">${esc(err.message)}</p>
                ${boton('reintentar', 'Probar de nuevo', '', 'bg-lakeDeep text-white hover:bg-ink')}
              </div>`;
        }
    }
    window.addEventListener('pageshow', (e) => { if (e.persisted) { ocupar(false); arrancar(); } });
    arrancar();
})();

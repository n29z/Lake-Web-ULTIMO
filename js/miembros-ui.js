/* Lake Miembros · utilidades de interfaz compartidas. */
(function () {
    'use strict';

    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    function fecha(isoStr) {
        if (!isoStr) return '—';
        const [y, m, d] = isoStr.split('-').map(Number);
        return `${d} ${MESES[m - 1]} ${y}`;
    }

    const ESTADOS = {
        activo:  { texto: 'Activo',  clase: 'bg-accentPrimary/20 text-lakeDeep' },
        usado:   { texto: 'Usado',   clase: 'bg-neutral-200 text-neutral-600' },
        vencido: { texto: 'Vencido', clase: 'bg-accentSecondary/25 text-terracotaDark' },
    };
    const chipEstado = (e) => `<span class="inline-block px-3 py-1 rounded-full text-[9px] font-semibold uppercase tracking-widest ${ESTADOS[e].clase}">${ESTADOS[e].texto}</span>`;

    /* Voucher "Lake Villa · Members Club" con el color de cada nivel. */
    const TEMAS = {
        nuevo:  'bg-[#F3E5D6] text-[#6B5440]',
        estuvo: 'bg-[#DCEAF0] text-[#3D6170]',
        vuelve: 'bg-[#EAD0C2] text-[#7A4A36]',
    };
    function voucher({ nivel, nombre, lema, pct, codigo, grande = false, tachado = false }) {
        return `
          <div class="rounded-2xl ${grande ? 'p-7 md:p-9' : 'p-6'} ${TEMAS[nivel]} ${tachado ? 'opacity-60' : ''}">
            <span class="block text-[11px] ${grande ? 'md:text-xs' : ''} uppercase tracking-[0.08em] opacity-90 mb-3">Lake Villa · Members Club</span>
            <div class="flex items-baseline justify-between gap-4">
              <h3 class="font-semibold ${grande ? 'text-3xl md:text-4xl' : 'text-xl'}">${esc(nombre)}</h3>
              <span class="font-semibold ${grande ? 'text-4xl md:text-5xl' : 'text-2xl'}">${pct}%</span>
            </div>
            <p class="${grande ? 'text-base' : 'text-sm'} mt-2 opacity-90">${esc(lema)}</p>
            <div class="border-t border-current/20 mt-5 pt-4 ${grande ? 'text-base' : 'text-sm'}">
              Código: <span class="${grande ? 'font-mono font-semibold tracking-wide select-all break-all' : ''} ${tachado ? 'line-through' : ''}">${esc(codigo)}</span>
            </div>
          </div>`;
    }

    const ICONO_CAT = { turismo: 'solar:map-point-wave-linear', gastronomia: 'solar:chef-hat-minimalistic-linear', entretenimiento: 'solar:music-note-2-linear' };

    function portada(p, alto) {
        const LM = window.LakeMiembros;
        return `
            <div class="relative ${alto} overflow-hidden bg-gradient-to-br from-lakeDeep to-[#2f6b7a]">
              ${p.imagen
                ? `<img src="${esc(p.imagen)}" alt="${esc(p.lugar)}" loading="lazy" class="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105">`
                : `<div class="absolute inset-0 flex items-center justify-center"><iconify-icon icon="${ICONO_CAT[p.categoria]}" class="text-6xl text-white/40"></iconify-icon></div>`}
              <div class="absolute top-3 inset-x-3 flex items-start justify-between gap-2">
                <span class="min-w-0 inline-flex items-center gap-1.5 rounded-full bg-white/90 text-ink px-3 py-1 text-[10px] font-semibold uppercase tracking-widest"><iconify-icon icon="${ICONO_CAT[p.categoria]}" class="shrink-0"></iconify-icon><span class="truncate">${esc(LM.CATEGORIAS[p.categoria])}</span></span>
                ${p.etiqueta ? `<span class="shrink-0 rounded-full bg-[#F6D58E] text-ink px-3.5 py-1.5 text-xs font-semibold shadow-md whitespace-nowrap">${esc(p.etiqueta)}</span>` : ''}
              </div>
            </div>`;
    }

    /* Tarjeta flotante: imagen con etiqueta, lugar, beneficio, condiciones y botones. */
    function tarjetaBeneficio(p, { borrable = false } = {}) {
        const LM = window.LakeMiembros;
        const negocio = LM.linkInstagram(p) || LM.linkMapa(p);
        const condiciones = [p.descripcion, p.vigencia ? `${p.vigente === false ? 'Venció' : 'Válido hasta'} el ${fecha(p.vigencia)}.` : ''].filter(Boolean).join('\n');
        return `
          <article data-cat="${esc(p.categoria)}" class="group bg-white rounded-2xl border border-neutral-200/70 shadow-md shadow-neutral-900/5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col ${p.vigente === false ? 'opacity-60' : ''}">
            ${portada(p, 'aspect-[16/10]')}
            <div class="p-4 flex flex-col gap-2 flex-1">
              <h3 class="text-sm font-semibold text-ink leading-snug">${esc(p.lugar)}</h3>
              <p class="text-sm text-lakeDeep font-medium leading-snug">${esc(p.beneficio)}</p>
              ${condiciones ? `<details class="text-xs text-neutral-600"><summary class="cursor-pointer font-semibold text-ink/80 hover:text-ink">Días y condiciones</summary><p class="mt-1.5 leading-relaxed whitespace-pre-line">${esc(condiciones)}</p></details>` : ''}
              <div class="mt-auto pt-2 flex flex-col items-center gap-1">
                <button data-accion="ver-beneficio" data-id="${esc(p.id)}" class="w-full rounded-xl bg-lakeDeep hover:bg-ink text-white py-3 text-xs font-semibold shadow-md transition-colors">Ver beneficio</button>
                ${negocio ? `<a href="${esc(negocio)}" target="_blank" rel="noopener" class="py-1.5 text-xs font-semibold text-ink hover:text-lakeDeep">Ver negocio</a>` : ''}
                ${borrable ? `<button data-accion="borrar-beneficio" data-id="${esc(p.id)}" data-lugar="${esc(p.lugar)}" class="py-1.5 text-xs font-semibold text-terracotaDark hover:underline">Borrar publicación</button>` : ''}
              </div>
            </div>
          </article>`;
    }

    /* Ficha completa de un beneficio, en una ventana sobre la página. */
    function verBeneficio(p) {
        const LM = window.LakeMiembros;
        const ig = LM.linkInstagram(p), mapa = LM.linkMapa(p);
        const enlace = (href, icono, texto) => `<a href="${esc(href)}" target="_blank" rel="noopener" class="inline-flex items-center gap-2 rounded-full border border-neutral-300 hover:border-lakeDeep px-4 py-2.5 text-[11px] font-semibold uppercase tracking-widest text-ink transition-colors"><iconify-icon icon="${icono}" class="text-base"></iconify-icon>${texto}</a>`;
        const fondo = document.createElement('div');
        fondo.className = 'fixed inset-0 z-[100] bg-ink/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6';
        fondo.innerHTML = `
          <div role="dialog" aria-modal="true" aria-label="${esc(p.lugar)}" class="group bg-white w-full sm:max-w-lg rounded-t-[2rem] sm:rounded-[2rem] overflow-hidden shadow-2xl max-h-[92vh] overflow-y-auto">
            <div class="relative">
              ${portada(p, 'aspect-[16/9]')}
              <button data-cerrar aria-label="Cerrar" class="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-ink flex items-center justify-center shadow"><iconify-icon icon="solar:close-circle-linear" class="text-2xl"></iconify-icon></button>
            </div>
            <div class="p-6 md:p-8 flex flex-col gap-4">
              <div>
                <h3 class="font-serif text-3xl text-ink leading-tight">${esc(p.lugar)}</h3>
                <p class="text-lakeDeep font-semibold mt-1">${esc(p.beneficio)}</p>
              </div>
              ${p.descripcion ? `<p class="text-sm text-neutral-700 leading-relaxed whitespace-pre-line">${esc(p.descripcion)}</p>` : ''}
              <dl class="text-sm text-neutral-700 flex flex-col gap-2">
                ${p.vigencia ? `<div class="flex gap-2"><dt class="text-neutral-500">Válido hasta</dt><dd class="font-medium">${fecha(p.vigencia)}</dd></div>` : ''}
                ${p.ubicacion ? `<div class="flex gap-2"><dt class="text-neutral-500">Dirección</dt><dd class="font-medium">${esc(p.ubicacion)}</dd></div>` : ''}
              </dl>
              <div class="flex flex-wrap gap-2">
                ${ig ? enlace(ig, 'mdi:instagram', '@' + esc(p.instagram)) : ''}
                ${mapa ? enlace(mapa, 'solar:map-point-linear', 'Cómo llegar') : ''}
              </div>
            </div>
          </div>`;
        const cerrar = () => { fondo.remove(); document.removeEventListener('keydown', tecla); };
        const tecla = (e) => { if (e.key === 'Escape') cerrar(); };
        fondo.addEventListener('click', (e) => { if (e.target === fondo || e.target.closest('[data-cerrar]')) cerrar(); });
        document.addEventListener('keydown', tecla);
        document.body.appendChild(fondo);
        fondo.querySelector('[data-cerrar]').focus();
    }

    window.LakeMiembrosUI = { esc, fecha, chipEstado, voucher, tarjetaBeneficio, verBeneficio };
})();

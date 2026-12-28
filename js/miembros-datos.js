/*
 * Lake Miembros · conexión con la base real (Supabase).
 * La clave de abajo es pública a propósito: los permisos los controla la base de datos, no la web.
 */
(function () {
    'use strict';

    const URL_BASE = 'https://juthbvhgrigxrownbiwp.supabase.co';
    const CLAVE_PUBLICA = 'sb_publishable_W3v3hY9JQNS65mG7g5QO_Q_T2VgEgcs';

    const NIVELES = {
        nuevo:  { pct: 5,  nombre: 'Welcome',   lema: 'Bienvenido a nuestro universo' },
        estuvo: { pct: 10, nombre: 'Friends',   lema: 'Qué lindo volver a encontrarnos' },
        vuelve: { pct: 15, nombre: 'Signature', lema: 'Ya sos parte de nuestra historia' },
    };
    const CATEGORIAS = { turismo: 'Turismo', gastronomia: 'Gastronomía', entretenimiento: 'Entretenimiento' };
    const NIVEL_POR_DIGITO = { '1': NIVELES.nuevo, '2': NIVELES.estuvo, '3': NIVELES.vuelve };
    const VOLVER = 'lakeMiembros.volviendo';

    const sb = window.supabase && window.supabase.createClient(URL_BASE, CLAVE_PUBLICA, { auth: { flowType: 'pkce' } });

    // Lo último que se leyó de la base. Las páginas dibujan a partir de esto.
    const cache = { sesion: null, dueno: false, ficha: null, miembros: [], pubs: [], disponibles: {} };

    const hoy = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Cordoba' });
    const normEmail = (e) => String(e || '').trim().toLowerCase();

    // ---- Lectura y errores -------------------------------------------------------
    function traducir(error) {
        const msg = String(error.message || '');
        if (error.code === 'P0001' || (error.code === '42501' && !/permission denied|row-level/i.test(msg))) return msg;
        if (error.code === '42501' || error.status === 401 || error.status === 403) return 'No tenés permiso para hacer esto. Salí y volvé a entrar.';
        if (error.code === '23514') return 'Hay un dato que no es válido o es demasiado largo.';
        if (/fetch|network/i.test(msg)) return 'No se pudo conectar. Revisá tu internet y probá de nuevo.';
        return 'Algo falló. Probá de nuevo en un rato.';
    }
    async function pedir(consulta) {
        const { data, error, status } = await consulta;
        if (error) {
            console.error(error);
            const fallo = new Error(traducir(error));
            fallo.sesionVencida = status === 401;
            throw fallo;
        }
        return data;
    }
    // La base entrega de a 1000 filas: se piden todas las páginas.
    async function todas(armar) {
        const filas = [];
        for (let i = 0; ; i += 1000) {
            const tanda = await pedir(armar().range(i, i + 999));
            filas.push(...tanda);
            if (tanda.length < 1000) return filas;
        }
    }

    function miembro(m) {
        const nivel = m.estadias >= 2 ? 'vuelve' : m.estadias === 1 ? 'estuvo' : 'nuevo';
        const { pct, nombre, lema } = NIVELES[nivel];
        const estadoActual = m.estado === 'usado' ? 'usado' : m.vence && m.vence < hoy() ? 'vencido' : 'activo';
        return Object.assign({}, m, { usadoEl: m.usado_el, nivel, pct, nivelNombre: nombre, lema, estadoActual });
    }
    const publicacion = (p) => Object.assign({}, p, {
        vigencia: p.vigencia || '', alta: p.creado.slice(0, 10), vigente: !p.vigencia || p.vigencia >= hoy(),
    });

    async function refrescar() {
        const leerPubs = () => todas(() => sb.from('beneficios').select('*').order('creado', { ascending: false }).order('id'));
        if (cache.dueno) {
            const [miembros, pubs, libres] = await Promise.all([
                todas(() => sb.from('miembros').select('*').order('alta', { ascending: false }).order('email')),
                leerPubs(),
                pedir(sb.rpc('codigos_disponibles')),
            ]);
            cache.miembros = miembros.map(miembro);
            cache.pubs = pubs.map(publicacion);
            cache.disponibles = { 5: 0, 10: 0, 15: 0 };
            libres.forEach((x) => { cache.disponibles[x.pct] = x.cantidad; });
            return;
        }
        const f = await pedir(sb.from('miembros').select('*').eq('email', cache.sesion.email).maybeSingle());
        cache.ficha = f && miembro(f);
        cache.pubs = f && f.consentimiento ? (await leerPubs()).map(publicacion) : [];
    }

    // ---- Sesión ------------------------------------------------------------------
    // Devuelve true si la persona recién vuelve de la ventana de Google.
    async function iniciar() {
        if (!sb) throw new Error('No se pudo cargar la página completa. Revisá tu internet y recargá.');
        const vuelta = new URLSearchParams(location.search + '&' + location.hash.slice(1));
        const { data, error } = await sb.auth.getSession();
        if (error) console.error(error);
        const u = data.session && data.session.user;
        if (vuelta.has('error') || vuelta.has('code')) {
            history.replaceState(null, '', location.pathname);
            // Si la persona canceló en Google no es un error: vuelve a ver el botón.
            if (!u && vuelta.get('error') !== 'access_denied') {
                sessionStorage.removeItem(VOLVER);
                throw new Error('No se pudo terminar el ingreso con Google. Probá de nuevo.');
            }
        }
        cache.sesion = u ? { email: normEmail(u.email), nombre: String((u.user_metadata && u.user_metadata.full_name) || '') } : null;
        cache.dueno = false; cache.ficha = null; cache.miembros = []; cache.pubs = [];
        const volviendo = sessionStorage.getItem(VOLVER) === '1';
        sessionStorage.removeItem(VOLVER);
        if (cache.sesion) {
            try {
                cache.dueno = await pedir(sb.rpc('soy_dueno'));
                await refrescar();
            } catch (e) {
                // Sesión vencida o cuenta borrada: se vuelve a mostrar "Entrar con Google".
                if (!e.sesionVencida) throw e;
                await salir();
            }
        }
        return volviendo;
    }
    // Abre la ventana de Google. La página se va y vuelve con la sesión iniciada.
    async function conectar() {
        sessionStorage.setItem(VOLVER, '1');
        const { error } = await sb.auth.signInWithOAuth({
            provider: 'google',
            options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } },
        });
        if (error) { sessionStorage.removeItem(VOLVER); throw new Error('No se pudo abrir Google. Probá de nuevo.'); }
        return new Promise(() => {});
    }
    async function salir() {
        await sb.auth.signOut({ scope: 'local' });
        Object.assign(cache, { sesion: null, dueno: false, ficha: null, miembros: [], pubs: [], disponibles: {} });
    }

    // Ejecuta un cambio en la base y vuelve a leer lo que quedó.
    async function cambiar(consulta) {
        const r = await pedir(consulta);
        await refrescar();
        return r;
    }

    // ---- Huésped -----------------------------------------------------------------
    async function registrar(d) {
        await cambiar(sb.rpc('registrar', {
            p_nombre: d.nombre, p_whatsapp: d.whatsapp, p_ciudad: d.ciudad,
            p_grupo: d.grupo ? Number(d.grupo) : null, p_acepta: d.acepta === true,
        }));
    }

    // ---- Dueños ------------------------------------------------------------------
    const agregarHuesped = async (d) => miembro(await cambiar(sb.rpc('agregar_huesped', {
        p_email: d.email, p_nombre: d.nombre, p_estadias: Number(d.estadias),
    })));
    const registrarEstadia = async (email) => miembro(await cambiar(sb.rpc('registrar_estadia', { p_email: email })));
    const marcarUsado = async (email) => miembro(await cambiar(sb.rpc('marcar_usado', { p_email: email })));
    const borrar = (email) => cambiar(sb.rpc('borrar_miembro', { p_email: email }));

    async function buscarPorCodigo(texto) {
        const codigo = String(texto || '').trim().toUpperCase().replace(/\s+/g, '');
        await refrescar();
        const m = cache.miembros.find((x) => x.codigo === codigo);
        if (m) return { tipo: 'miembro', miembro: m };
        const v = await pedir(sb.from('vouchers').select('*').eq('codigo', codigo).maybeSingle());
        if (!v) return { tipo: 'inexistente', codigo };
        const pct = NIVEL_POR_DIGITO[codigo.slice(-1)].pct;
        if (v.estado === 'Disponible') return { tipo: 'disponible', codigo, pct };
        return { tipo: 'historial', codigo, pct, estado: v.estado, email: v.email, fecha: v.fecha };
    }

    async function exportarCSV() {
        const filas = await todas(() => sb.from('vouchers').select('*').order('n'));
        const q = (v) => (/[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v);
        const tabla = [['N°', 'Código', 'Descuento', 'Nivel', 'Estado', 'Entregado a (Gmail)', 'Fecha']];
        filas.forEach((v) => {
            const nivel = NIVEL_POR_DIGITO[v.codigo.slice(-1)];
            tabla.push([v.n, v.codigo, nivel.pct + '%', nivel.nombre, v.estado, v.email || '', v.fecha ? v.fecha.split('-').reverse().join('/') : '']);
        });
        return '\ufeff' + tabla.map((r) => r.map((x) => q(String(x))).join(';')).join('\r\n');
    }

    // ---- Beneficios --------------------------------------------------------------
    const normInstagram = (s) => String(s || '').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/[/?].*$/, '');
    const fotos = () => sb.storage.from('beneficios');

    async function agregarBeneficio(d) {
        const p = {
            categoria: d.categoria, lugar: String(d.lugar || '').trim(), beneficio: String(d.beneficio || '').trim(),
            descripcion: String(d.descripcion || '').trim(), etiqueta: String(d.etiqueta || '').trim().slice(0, 18),
            instagram: normInstagram(d.instagram), ubicacion: String(d.ubicacion || '').trim(), vigencia: d.vigencia || null, imagen: '',
        };
        if (!CATEGORIAS[p.categoria]) throw new Error('Elegí una categoría.');
        if (!p.lugar || !p.beneficio) throw new Error('Faltan el nombre del lugar y el beneficio.');
        if (p.instagram && !/^[A-Za-z0-9._]{1,30}$/.test(p.instagram)) throw new Error('El Instagram no parece válido: poné solo el usuario, por ejemplo lakevilla.');

        let archivo = null;
        if (d.imagen) {
            const foto = await (await fetch(d.imagen)).blob();
            if (foto.size > 1048576) throw new Error('La foto quedó muy pesada. Probá con otra.');
            archivo = `${crypto.randomUUID()}.${foto.type === 'image/webp' ? 'webp' : 'jpg'}`;
            await pedir(fotos().upload(archivo, foto, { contentType: foto.type, cacheControl: '31536000' }));
            p.imagen = fotos().getPublicUrl(archivo).data.publicUrl;
        }
        let creada;
        try {
            creada = await pedir(sb.from('beneficios').insert(p).select().single());
        } catch (e) {
            if (archivo) await fotos().remove([archivo]);
            throw e;
        }
        await refrescar();
        return publicacion(creada);
    }
    async function borrarBeneficio(id) {
        const p = beneficioPorId(id);
        await pedir(sb.from('beneficios').delete().eq('id', id));
        if (p && p.imagen) await fotos().remove([p.imagen.split('/').pop()]);
        await refrescar();
    }
    const beneficioPorId = (id) => cache.pubs.find((p) => p.id === id) || null;
    const linkInstagram = (p) => (p.instagram ? `https://www.instagram.com/${encodeURIComponent(p.instagram)}/` : '');
    const linkMapa = (p) => (p.ubicacion ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(/carlos paz/i.test(p.ubicacion) ? p.ubicacion : p.ubicacion + ', Villa Carlos Paz')}` : '');

    window.LakeMiembros = {
        NIVELES, CATEGORIAS,
        iniciar, conectar, salir, registrar,
        sesion: () => cache.sesion, esDueno: () => cache.dueno, miFicha: () => cache.ficha,
        listar: () => cache.miembros.slice(), disponibles: () => cache.disponibles,
        agregarHuesped, registrarEstadia, buscarPorCodigo, marcarUsado, borrar, exportarCSV,
        beneficios: () => cache.pubs.filter((p) => p.vigente), listarBeneficios: () => cache.pubs.slice(),
        beneficioPorId, agregarBeneficio, borrarBeneficio, linkInstagram, linkMapa,
    };
})();

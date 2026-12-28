/* Lake Villa · menú cápsula compartido */
(function () {
    var nav = document.getElementById('navbar');
    if (!nav) return;
    var btn = document.getElementById('menu-btn');
    var mm = document.getElementById('mobile-menu');
    var root = document.documentElement;
    var siempre = nav.hasAttribute('data-pill-always');

    function actualizar() {
        var on = siempre || window.scrollY > 100 || root.classList.contains('menu-abierto');
        nav.classList.toggle('is-pill', on);
        if (btn) btn.classList.toggle('scrolled', on);
    }
    window.addEventListener('scroll', actualizar, { passive: true });
    actualizar();

    // Marca la página actual en el desplegable y en el menú del celular
    // (la web publicada muestra las direcciones sin .html)
    var aqui = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '');
    document.querySelectorAll('.dropdown-menu a, #mobile-menu a').forEach(function (a) {
        var destino = (a.getAttribute('href') || '').split('#')[0].replace(/\.html$/, '');
        if (destino && destino === aqui && aqui !== 'index') a.classList.add('nav-actual');
    });

    // Desplegable: también con toque (tablets) y teclado
    var dd = document.querySelector('.dropdown-parent');
    if (dd) {
        var ddBtn = dd.querySelector('button');
        ddBtn.setAttribute('aria-haspopup', 'true');
        ddBtn.addEventListener('click', function (e) { e.stopPropagation(); dd.classList.toggle('dd-open'); });
        document.addEventListener('click', function (e) { if (!dd.contains(e.target)) dd.classList.remove('dd-open'); });
        var st = document.createElement('style');
        st.textContent = '.dropdown-parent.dd-open .dropdown-menu{opacity:1;visibility:visible;transform:translateY(0)}';
        document.head.appendChild(st);
    }

    if (!mm || !btn) return;
    btn.setAttribute('aria-controls', 'mobile-menu');
    btn.setAttribute('aria-expanded', 'false');

    var scrim = document.createElement('div');
    scrim.className = 'mm-scrim';
    document.body.appendChild(scrim);
    scrim.addEventListener('click', function () { if (mm.classList.contains('open')) btn.click(); });

    var greca = document.createElement('div');
    greca.className = 'mm-greca';
    greca.setAttribute('aria-hidden', 'true');
    mm.appendChild(greca);

    new MutationObserver(function () {
        var abierto = mm.classList.contains('open');
        root.classList.toggle('menu-abierto', abierto);
        btn.setAttribute('aria-expanded', abierto ? 'true' : 'false');
        btn.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
        actualizar();
    }).observe(mm, { attributes: true, attributeFilter: ['class'] });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && mm.classList.contains('open')) { btn.click(); btn.focus(); }
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', function (m) {
        if (m.matches && mm.classList.contains('open')) btn.click();
    });
})();

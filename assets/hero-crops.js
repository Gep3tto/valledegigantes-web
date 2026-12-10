/* AFER Greens — hero crop switcher (GSAP 3, loaded from cdnjs) */
(function () {
    'use strict';

    var hero = document.querySelector('.hero-crops');
    if (!hero) return;

    /* ------------------------------------------------------------
       EDITABLE: copy, colours and images per crop.
       Placeholder copy taken from each product page. The chiltepín
       text is also in index.html (shown before this script runs),
       so change it in both places.
       ------------------------------------------------------------ */
    var IMG = 'assets/img/hero/';
    var CROPS = {
        chiltepin: {
            line1: 'Chiltepín',
            line2: 'del desierto.',
            sub: 'Chiltepín fresco y seco de 50,000 a 100,000 SHU, cultivado y empacado en el Valle de Saucillo, Chihuahua. Presentaciones de 100 g, 1 kg y 10 kg.',
            cta: 'Cotizar chiltepín',
            link: '/chiltepin/',
            producto: 'Chiltepín seco',
            alt: 'Chiltepín de Valle de Gigantes',
            colors: ['#9A4A2C', '#3A1A10', '#140C0A'],
            size: [980, 813],
            pieces: ['single', 'trio', 'sprig'],
            pieceScale: 0.5
        },
        jalapeno: {
            line1: 'Jalapeño',
            line2: 'de primera.',
            sub: 'Jalapeño fresco de pared gruesa y calibre uniforme, de 2,500 a 8,000 SHU. Caja de 17 kg y arpilla de 30 kg para mayoreo y exportación.',
            cta: 'Cotizar jalapeño',
            link: '/jalapeno/',
            producto: 'Jalapeño fresco',
            alt: 'Jalapeño fresco de Valle de Gigantes',
            colors: ['#4F7A35', '#142A13', '#0C120B'],
            size: [967, 840],
            pieces: ['whole', 'ring', 'leaf'],
            pieceScale: 1
        },
        chipotle: {
            line1: 'Chipotle',
            line2: 'al mezquite.',
            sub: 'Chipotle artesanal ahumado lento con leña de mezquite. Color caoba, de 8,000 a 25,000 SHU, en arpilla de 30 kg para salsas e industria.',
            cta: 'Cotizar chipotle',
            link: '/chipotle/',
            producto: 'Chipotle ahumado con mezquite',
            alt: 'Chipotle ahumado con mezquite de Valle de Gigantes',
            colors: ['#B07040', '#2A1811', '#100C0A'],
            size: [960, 897],
            pieces: ['single', 'cross', 'mezquite'],
            pieceScale: 1.1
        },
        melon: {
            line1: 'Melón',
            line2: 'Gran Torino.',
            sub: 'Melón Gran Torino de pulpa naranja y piel reticulada, calibre de 2 a 3 kg en tamaños 9\'s y 9j\'s. Venta a granel.',
            cta: 'Cotizar melón',
            link: '/melon/',
            producto: 'Melón Gran Torino',
            alt: 'Melón Gran Torino de Valle de Gigantes',
            colors: ['#B8743A', '#3A2212', '#120D0A'],
            size: [809, 914],
            pieces: ['half', 'slice', 'leaf'],
            pieceScale: 1
        }
    };

    /* Piece slots: x/y in % of the stage, s = size in px, p = piece index.
       Piece 2 (leaf, sprig, twig) always goes on the far "leaves" layer. */
    var SLOTS_DESKTOP = [
        { layer: 'front',  x: 16, y: 92, s: 130, p: 0 },
        { layer: 'front',  x: 88, y: 20, s: 150, p: 1 },
        { layer: 'front',  x: 82, y: 84, s: 110, p: 0 },
        { layer: 'back',   x: 22, y: 16, s: 80,  p: 1 },
        { layer: 'back',   x: 94, y: 56, s: 72,  p: 0 },
        { layer: 'back',   x: 52, y: 4,  s: 64,  p: 1 },
        { layer: 'leaves', x: 4,  y: 38, s: 96,  p: 2 },
        { layer: 'leaves', x: 66, y: 98, s: 104, p: 2 }
    ];
    var SLOTS_MOBILE = [
        { layer: 'front',  x: 15, y: 70, s: 64, p: 0 },
        { layer: 'front',  x: 86, y: 22, s: 58, p: 1 },
        { layer: 'back',   x: 90, y: 74, s: 46, p: 0 },
        { layer: 'back',   x: 9, y: 24, s: 44, p: 1 }
    ];

    /* ------------------------------------------------------------ */
    var G = window.gsap;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var smallMq = window.matchMedia('(max-width: 760px)');
    var touch = window.matchMedia('(hover: none)').matches;

    var stage = hero.querySelector('.hc-stage');
    var layers = {
        front: hero.querySelector('.hc-front'),
        back: hero.querySelector('.hc-back'),
        leaves: hero.querySelector('.hc-leaves')
    };
    var product = hero.querySelector('.hc-product');
    var copy = hero.querySelector('.hc-copy');
    var cards = hero.querySelectorAll('.hc-card');
    var field = function (name) { return hero.querySelector('[data-field="' + name + '"]'); };

    var current = hero.getAttribute('data-crop') || 'chiltepin';
    var busy = false;
    var pieces = [];

    function heroSrcset(key) {
        return IMG + key + '-hero-600.webp 600w, ' + IMG + key + '-hero-1024.webp 1024w';
    }
    function pieceSrc(key, i) { return IMG + key + '-' + CROPS[key].pieces[i] + '.webp'; }

    /* ---------- Floating pieces ---------- */
    function buildPieces() {
        Object.keys(layers).forEach(function (k) { layers[k].textContent = ''; });
        var slots = smallMq.matches ? SLOTS_MOBILE : SLOTS_DESKTOP;
        var c = CROPS[current];
        pieces = slots.map(function (slot, i) {
            var el = document.createElement('div');
            el.className = 'hc-piece';
            el.style.left = slot.x + '%';
            el.style.top = slot.y + '%';
            el.style.setProperty('--s', Math.round(slot.s * c.pieceScale) + 'px');
            var img = document.createElement('img');
            img.alt = '';
            img.decoding = 'async';
            img.loading = 'lazy';
            img.src = pieceSrc(current, slot.p);
            el.appendChild(img);
            layers[slot.layer].appendChild(el);
            if (G) G.set(el, { xPercent: -50, yPercent: -50, x: 0, y: 0 });
            return {
                el: el, img: img, slot: slot,
                angle: Math.random() * 360,
                spin: (Math.random() < 0.5 ? -1 : 1) * (4 + Math.random() * 6), // deg per second
                phase: i * 0.7,
                dur: [5, 7, 6, 8, 5.5, 6.5, 9, 11][i % 8]
            };
        });
    }

    /* ---------- Preload the other crops so a swap never shows a blank ---------- */
    var ready = {};
    function preload(key) {
        if (ready[key]) return ready[key];
        var big = new Image();
        big.sizes = product.sizes;
        big.srcset = heroSrcset(key);
        big.src = IMG + key + '-hero-600.webp';
        var jobs = [big.decode ? big.decode() : Promise.resolve()];
        CROPS[key].pieces.forEach(function (_, i) {
            var im = new Image();
            im.src = pieceSrc(key, i);
            if (im.decode) jobs.push(im.decode());
        });
        // Never wait more than 1.5s: a failed image must not lock the switcher.
        ready[key] = Promise.race([
            Promise.all(jobs).catch(function () {}),
            new Promise(function (r) { setTimeout(r, 1500); })
        ]);
        return ready[key];
    }
    function preloadAll() {
        Object.keys(CROPS).forEach(preload);
    }
    if (document.readyState === 'complete') setTimeout(preloadAll, 600);
    else window.addEventListener('load', function () { setTimeout(preloadAll, 600); });

    /* ---------- Apply crop content ---------- */
    function applyCopy(c) {
        field('line1').textContent = c.line1;
        field('line2').textContent = c.line2;
        field('sub').textContent = c.sub;
        field('cta').innerHTML = c.cta + ' <span class="arr" aria-hidden="true">→</span>';
        field('link').setAttribute('href', c.link);
    }
    function applyProduct(key) {
        var c = CROPS[key];
        product.srcset = heroSrcset(key);
        product.src = IMG + key + '-hero-600.webp';
        product.alt = c.alt;
        product.width = c.size[0];
        product.height = c.size[1];
    }
    function applyColors(c) {
        hero.style.setProperty('--bg-inner', c.colors[0]);
        hero.style.setProperty('--bg-mid', c.colors[1]);
        hero.style.setProperty('--bg-outer', c.colors[2]);
    }
    function applyPieces(key) {
        var c = CROPS[key];
        pieces.forEach(function (pc) {
            pc.img.src = pieceSrc(key, pc.slot.p);
            pc.el.style.setProperty('--s', Math.round(pc.slot.s * c.pieceScale) + 'px');
        });
    }
    function setActiveCard(key) {
        cards.forEach(function (card) {
            var on = card.getAttribute('data-crop') === key;
            card.classList.toggle('is-active', on);
            card.setAttribute('aria-pressed', String(on));
        });
    }

    /* ---------- Switch ---------- */
    function finish() {
        busy = false;
        hero.removeAttribute('aria-busy');
    }

    // Keep a piece fully on screen after it bursts out (24px margin for drift and parallax).
    function clampOffset(offset, slotPct, size, pieceSize) {
        var centre = (slotPct / 100) * size;
        var min = pieceSize / 2 + 24 - centre;
        var max = size - pieceSize / 2 - 24 - centre;
        return Math.max(Math.min(offset, max), Math.min(min, max));
    }

    function switchCrop(key) {
        if (busy || key === current || !CROPS[key]) return;
        busy = true;
        hero.setAttribute('aria-busy', 'true');
        current = key;
        hero.setAttribute('data-crop', key);
        setActiveCard(key);
        var c = CROPS[key];

        // No GSAP (CDN blocked): swap instantly.
        if (!G) {
            applyColors(c); applyCopy(c); applyProduct(key); applyPieces(key);
            finish();
            return;
        }

        // Reduced motion: a plain cross-fade.
        if (reduce) {
            var fadeEls = [product, copy, layers.front, layers.back, layers.leaves];
            G.to(hero, { '--bg-inner': c.colors[0], '--bg-mid': c.colors[1], '--bg-outer': c.colors[2], duration: 0.6, ease: 'power1.inOut' });
            G.to(fadeEls, {
                opacity: 0, duration: 0.25, ease: 'power1.in',
                onComplete: function () {
                    preload(key).then(function () {
                        applyCopy(c); applyProduct(key); applyPieces(key);
                        G.to(fadeEls, { opacity: 1, duration: 0.35, ease: 'power1.out', onComplete: finish });
                    });
                }
            });
            return;
        }

        var jobs = [];

        // 1. Background colour morph
        jobs.push(G.to(hero, {
            '--bg-inner': c.colors[0], '--bg-mid': c.colors[1], '--bg-outer': c.colors[2],
            duration: 1.5, ease: 'power2.inOut'
        }));

        // 2. Copy out, swap, in
        jobs.push(G.timeline()
            .to(copy, { opacity: 0, y: 10, duration: 0.3, ease: 'power2.in' })
            .add(function () { applyCopy(c); })
            .to(copy, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, '+=0.15'));

        // 3. Product: spin + blur out, swap at the peak, settle back
        var blurPeak = smallMq.matches ? 8 : 14;
        var tl = G.timeline();
        tl.to(product, { rotation: 180, scale: 0.75, opacity: 0.35, filter: 'blur(' + blurPeak + 'px)', duration: 0.6, ease: 'power2.in' })
          .add(function () {
              tl.pause();
              preload(key).then(function () {
                  applyProduct(key);
                  requestAnimationFrame(function () { tl.resume(); });
              });
          })
          .to(product, { rotation: 360, scale: 1, opacity: 1, filter: 'blur(0px)', duration: 1.5, ease: 'back.out(1.4)' })
          .set(product, { rotation: 0, clearProps: 'filter' });
        jobs.push(tl);

        // 4. Pieces implode to the centre, swap, burst back out
        var sw = stage.clientWidth, sh = stage.clientHeight;
        var spread = smallMq.matches ? 28 : 60;
        pieces.forEach(function (pc, i) {
            var dx = sw / 2 - (pc.slot.x / 100) * sw;
            var dy = sh / 2 - (pc.slot.y / 100) * sh;
            jobs.push(G.timeline({ delay: i * 0.02 })
                .to(pc.el, { x: dx, y: dy, scale: 0.1, opacity: 0, rotation: '+=45', duration: 0.5, ease: 'power2.in' })
                .add(function () {
                    pc.img.src = pieceSrc(key, pc.slot.p);
                    pc.el.style.setProperty('--s', Math.round(pc.slot.s * c.pieceScale) + 'px');
                })
                .to(pc.el, {
                    x: clampOffset((Math.random() - 0.5) * 2 * spread, pc.slot.x, sw, pc.el.offsetWidth),
                    y: clampOffset((Math.random() - 0.5) * 2 * spread, pc.slot.y, sh, pc.el.offsetHeight),
                    scale: 1, opacity: 1, rotation: '+=45',
                    duration: 0.9, ease: 'back.out(1.5)'
                }, '+=0.3'));
        });

        Promise.all(jobs.map(function (t) { return t.then(); })).then(finish);
    }

    cards.forEach(function (card) {
        card.addEventListener('click', function () { switchCrop(card.getAttribute('data-crop')); });
    });

    // The CTA pre-selects the product in the quote form.
    field('cta').addEventListener('click', function () {
        var select = document.getElementById('producto');
        if (select) select.value = CROPS[current].producto;
    });

    /* ---------- Idle drift + parallax ---------- */
    // Phone: the copy is pinned to the bottom of the screen, so size the stage to
    // end where the headline starts. The product then sits right above it on any phone height.
    function fitStage() {
        if (!smallMq.matches) { stage.style.height = ''; return; }
        var gap = copy.getBoundingClientRect().top - stage.getBoundingClientRect().top;
        stage.style.height = Math.max(gap - 8, 160) + 'px';
    }
    fitStage();
    if ('ResizeObserver' in window) new ResizeObserver(fitStage).observe(hero);

    buildPieces();
    smallMq.addEventListener('change', function () {
        var rebuild = function () { if (busy) setTimeout(rebuild, 300); else buildPieces(); };
        rebuild();
    });

    if (reduce) return; // no drift, no parallax

    var target = { x: 0, y: 0 };
    var smooth = { x: 0, y: 0 };
    if (!touch) {
        window.addEventListener('pointermove', function (e) {
            if (e.pointerType !== 'mouse') return;
            target.x = e.clientX / window.innerWidth - 0.5;
            target.y = e.clientY / window.innerHeight - 0.5;
        }, { passive: true });
    }

    var visible = true;
    var running = false;
    function start() {
        if (running) return;
        running = true;
        last = performance.now();
        requestAnimationFrame(tick);
    }
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
            visible = entries[0].isIntersecting;
            if (visible) start();
        }).observe(hero);
    }

    var last = performance.now();
    function tick(now) {
        var dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        var t = now / 1000;

        if (touch) { // no cursor: slow automatic drift
            target.x = Math.sin(t * 0.25) * 0.35;
            target.y = Math.cos(t * 0.19) * 0.35;
        }
        smooth.x += (target.x - smooth.x) * 0.05;
        smooth.y += (target.y - smooth.y) * 0.05;

        var d = smallMq.matches ? 0.5 : 1;
        layers.front.style.transform = 'translate3d(' + (smooth.x * 60 * d) + 'px,' + (smooth.y * 60 * d) + 'px,0)';
        layers.back.style.transform = 'translate3d(' + (smooth.x * -30 * d) + 'px,' + (smooth.y * -30 * d) + 'px,0)';
        layers.leaves.style.transform = 'translate3d(' + (smooth.x * -15 * d) + 'px,' + (smooth.y * -15 * d) + 'px,0)';

        for (var i = 0; i < pieces.length; i++) {
            var pc = pieces[i];
            pc.angle += pc.spin * dt;
            var ph = (t + pc.phase) * (Math.PI * 2 / pc.dur);
            pc.img.style.transform = 'translate3d(0,' + (Math.sin(ph) * 14 * d) + 'px,0) rotate(' + (pc.angle + Math.cos(ph) * 6) + 'deg)';
        }

        if (visible) requestAnimationFrame(tick);
        else running = false;
    }
    start();
})();

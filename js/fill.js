// Square-fill hover for clickable grid cells.
// On hover, a grid of squares (CELLS per cell height) fills the cell, spreading
// out from the cursor with some randomness, and empties the same way from
// where the cursor leaves. Desktop (mouse) only; keyboard focus fills from the centre.
//
// The fill colour comes from the cell's --fill CSS variable (volt by default):
//   .work-tile a → #181818, .cta (volt) → white, .p-nav → #181818, a.sign / a.p-site → volt.
// Project tiles carry data-reveal: with a value (an image, SVG or .webm video)
// that media shows through the squares instead of a colour (the colour shows
// until it loads); empty, the tile fills with its own --fill colour. Either way
// the tile gets .is-revealed while filled, so CSS can recolour the logo.
(function () {
    var TARGETS = '.work-tile a, a.cta, a.p-nav, a.sign, a.p-site';
    var CELLS = 10;      // squares per cell height
    var SPREAD = 12;     // ms of delay per square of distance from the cursor
    var JITTER = 0.35;   // random deviation, as a share of that delay (±)
    var FADE = 31;       // ms for one square to fade in or out

    var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    document.querySelectorAll(TARGETS).forEach(function (link) {
        var canvas = document.createElement('canvas');
        canvas.className = 'tile-fill';
        canvas.setAttribute('aria-hidden', 'true');
        link.prepend(canvas);
        link.classList.add('has-fill');
        var ctx = canvas.getContext('2d');
        var cols, rows, size, squares = [], frame = null, colour;
        var media = null, still = null, src = link.dataset.reveal || null;
        var reveals = link.hasAttribute('data-reveal');
        var isVideo = /\.(webm|mp4)$/i.test(src || '');

        // Load the reveal media once the page has settled (mouse users only)
        function load() {
            if (media || !src) return;
            if (isVideo) {
                media = document.createElement('video');
                media.muted = true; media.loop = true; media.playsInline = true; media.preload = 'auto';
                media.addEventListener('loadeddata', kick);
                // The poster stands in until (or if) the video can play
                if (link.dataset.poster) {
                    still = new Image();
                    still.addEventListener('load', kick);
                    still.src = link.dataset.poster;
                }
            } else {
                media = new Image();
                media.decoding = 'async';
                media.addEventListener('load', kick);
            }
            media.src = src;
        }
        function loaded(m) { return m && m.complete && m.naturalWidth > 0; }
        function ready() {
            return media && (isVideo ? media.readyState >= 2 : loaded(media));
        }
        // What to draw right now: the media, the poster, or nothing (colour only)
        function source() {
            if (ready()) return media;
            if (loaded(still)) return still;
            return null;
        }
        function kick() { if (!frame && squares.length) frame = requestAnimationFrame(draw); }
        if (reveals) link.classList.add('has-reveal');
        if (src) {
            if (fine.matches) {
                if (document.readyState === 'complete') setTimeout(load, 300);
                else window.addEventListener('load', function () { setTimeout(load, 300); });
            }
        }

        // Draw the media scaled to cover the cell (like object-fit: cover)
        function cover(m, w, h) {
            var mw = m.videoWidth || m.naturalWidth;
            var mh = m.videoHeight || m.naturalHeight;
            var k = Math.max(w / mw, h / mh);
            ctx.drawImage(m, (w - mw * k) / 2, (h - mh * k) / 2, mw * k, mh * k);
        }

        function setup() {
            var w = link.clientWidth, h = link.clientHeight, dpr = window.devicePixelRatio || 1;
            // Short cells (nav, sign-off) still use squares the size of a tall
            // cell's, so the texture matches across the page.
            size = Math.min(h, w) / CELLS;
            // (wide work tiles are exactly 2:1, so they stay on CELLS squares tall)
            if (h < w / 2.5) size = Math.max(size, h / 3);
            cols = Math.ceil(w / size);
            rows = Math.ceil(h / size);
            colour = getComputedStyle(link).getPropertyValue('--fill').trim() || '#f8ff2a';
            if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr) || squares.length !== cols * rows) {
                canvas.width = Math.round(w * dpr);
                canvas.height = Math.round(h * dpr);
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                squares = [];
                for (var i = 0; i < cols * rows; i++) squares.push({ from: 0, to: 0, start: 0, value: 0 });
            }
        }

        // Point every square towards `target` (1 = filled, 0 = clear),
        // timed by its distance from (x, y) plus a random deviation.
        function wave(x, y, target) {
            setup();
            if (src) load();
            if (reveals) link.classList.toggle('is-revealed', target === 1);
            var now = performance.now(), cx = x / size, cy = y / size;
            squares.forEach(function (sq, i) {
                var col = i % cols, row = Math.floor(i / cols);
                var dist = Math.hypot(col + 0.5 - cx, row + 0.5 - cy);
                var delay = reduce.matches ? 0 : dist * SPREAD * (1 + (Math.random() * 2 - 1) * JITTER);
                sq.from = sq.value;
                sq.to = target;
                sq.start = now + Math.max(0, delay);
            });
            if (!frame) frame = requestAnimationFrame(draw);
        }

        function draw(now) {
            var busy = false;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = colour;
            squares.forEach(function (sq, i) {
                var t = reduce.matches ? 1 : Math.min(1, Math.max(0, (now - sq.start) / FADE));
                sq.value = sq.from + (sq.to - sq.from) * t;
                if (t < 1) busy = true;
                if (sq.value > 0.001) {
                    ctx.globalAlpha = sq.value;
                    // Snap edges to whole pixels so neighbouring squares meet without seams
                    var col = i % cols, row = Math.floor(i / cols);
                    var x0 = Math.round(col * size), y0 = Math.round(row * size);
                    ctx.fillRect(x0, y0, Math.round((col + 1) * size) - x0, Math.round((row + 1) * size) - y0);
                }
            });
            ctx.globalAlpha = 1;
            var shown = squares.some(function (sq) { return sq.value > 0.001; });
            var m = shown && source();
            if (m) {
                // Keep only the media where the squares are
                var w = link.clientWidth, h = link.clientHeight;
                ctx.globalCompositeOperation = 'source-in';
                cover(m, w, h);
                ctx.globalCompositeOperation = 'source-over';
            }
            if (isVideo && media) {
                if (shown && !reduce.matches && media.paused && media.readyState >= 2) media.play().catch(function () {});
                if (!shown && !media.paused) media.pause();
            }
            // A playing video needs every frame redrawn while it is visible
            var playing = isVideo && shown && ready() && !media.paused;
            frame = busy || playing ? requestAnimationFrame(draw) : null;
        }

        function point(e) {
            var r = link.getBoundingClientRect();
            return [e.clientX - r.left, e.clientY - r.top];
        }
        link.addEventListener('pointerenter', function (e) {
            if (e.pointerType === 'mouse' && fine.matches) wave.apply(null, point(e).concat(1));
        });
        link.addEventListener('pointerleave', function (e) {
            if (e.pointerType === 'mouse' && fine.matches) wave.apply(null, point(e).concat(0));
        });
        link.addEventListener('focus', function () {
            if (link.matches(':focus-visible')) wave(link.clientWidth / 2, link.clientHeight / 2, 1);
        });
        link.addEventListener('blur', function () {
            if (squares.some(function (sq) { return sq.to === 1; }) && !link.matches(':hover')) wave(link.clientWidth / 2, link.clientHeight / 2, 0);
        });
    });
})();

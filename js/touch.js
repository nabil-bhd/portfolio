// "Get in touch" hover (Figma 170-73415), also on the project pages' "Visit"
// and previous / next links: a dark circle grows from the cursor until the
// block is fully dark, and shrinks back towards where the cursor leaves. The
// block's content is copied into a white-on-dark layer that the circle
// reveals, so text is white exactly where the circle covers it.
// On desktop the blocks also grow 127px (at full width) on hover (CSS), away
// from the edge they're anchored to: the previous link grows to the right,
// everything else to the left. Keyboard focus grows the circle from the centre.
(function () {
    var wide = window.matchMedia('(min-width: 900px)');
    var frame = document.querySelector('.frame');

    document.querySelectorAll('.avail, .end-cta, .visit, .p-nav').forEach(function (link) {
        var layer = document.createElement('span');
        layer.className = 'ink-fill';
        layer.setAttribute('aria-hidden', 'true');
        layer.innerHTML = link.innerHTML;
        link.appendChild(layer);

        var fromLeft = link.classList.contains('prev'); // anchored left, grows right

        // grow = true: circle covers the block from the cursor; false: shrinks back to it
        function circle(e, grow) {
            var r = link.getBoundingClientRect();
            // Distance from the anchored edge, so the circle stays put while the block grows
            var x = e ? (fromLeft ? e.clientX - r.left : r.right - e.clientX) : r.width / 2;
            var y = e ? e.clientY - r.top : r.height / 2;
            var extra = grow && wide.matches && frame ? frame.clientWidth * 127 / 1600 : 0;
            var w = r.width + extra;
            var full = Math.hypot(Math.max(x, w - x), Math.max(y, r.height - y));
            var cx = fromLeft ? x + 'px' : 'calc(100% - ' + x + 'px)';
            if (grow) {
                // Start from a dot under the cursor, without animating the jump there
                layer.style.transition = 'none';
                layer.style.setProperty('--cx', cx);
                layer.style.setProperty('--y', y + 'px');
                layer.style.setProperty('--r', '0px');
                layer.getBoundingClientRect();
                layer.style.transition = '';
            }
            layer.style.setProperty('--cx', cx);
            layer.style.setProperty('--y', y + 'px');
            layer.style.setProperty('--r', (grow ? full + 1 : 0) + 'px');
        }
        link.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') circle(e, true); });
        link.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') circle(e, false); });
        link.addEventListener('focus', function () { if (link.matches(':focus-visible')) circle(null, true); });
        link.addEventListener('blur', function () { if (!link.matches(':hover')) circle(null, false); });
    });
})();

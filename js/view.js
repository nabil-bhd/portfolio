// "View" bubble: over a project card or logo tile, the mouse cursor becomes a
// dark circle labelled "View", fixed to the pointer. It fades in while growing
// from 40% to full size, and checks again on scroll, so it appears or goes
// away when a tile slides under or out from under a still pointer.
// Mouse only; touch screens and keyboards keep the normal behaviour.
(function () {
    var TILES = '.work .card, .logos .card';
    if (!document.querySelector(TILES)) return;

    var bubble = document.createElement('div');
    bubble.className = 'view-bubble';
    bubble.setAttribute('aria-hidden', 'true');
    bubble.textContent = 'View';
    document.body.appendChild(bubble);
    document.documentElement.classList.add('has-view');

    var at = null; // last pointer position

    // Show the bubble when `el` is inside a tile; white on the dark card
    function check(el) {
        var tile = el instanceof Element ? el.closest(TILES) : null;
        bubble.classList.toggle('is-on', !!tile);
        if (tile) bubble.classList.toggle('on-dark', tile.classList.contains('dark'));
    }
    function hide() { at = null; bubble.classList.remove('is-on'); }
    function move(e) {
        if (e.pointerType !== 'mouse') return hide();
        at = { x: e.clientX, y: e.clientY };
        bubble.style.translate = at.x + 'px ' + at.y + 'px';
        check(e.target);
    }

    document.addEventListener('pointermove', move);
    document.addEventListener('pointerover', move);
    window.addEventListener('scroll', function () {
        if (at) check(document.elementFromPoint(at.x, at.y));
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    window.addEventListener('pagehide', hide);
})();

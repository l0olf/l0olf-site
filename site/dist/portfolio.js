(() => {
    const deck = document.querySelector('.deck');
    if (!deck) return;

    const slides = [...deck.querySelectorAll('.slide')];
    const selectors = [...document.querySelectorAll('[data-select]')];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const count = document.querySelector('.folio-count');
    const status = document.querySelector('#announcement');
    const opening = document.querySelector('.opening');
    const measure = number => String(number).padStart(2, '0');
    let active = 0;
    function show(index, announce = true) {
        active = (index + slides.length) % slides.length;
        slides.forEach((slide, i) => {
            slide.hidden = active !== i;
            slide.classList.toggle('arrive', active === i && announce);
            selectors[i].setAttribute('aria-pressed', String(active === i));
        });
        count.textContent = measure(active + 1) + ' — ' + measure(slides.length);
        if (announce) status.textContent = slides[active].getAttribute('aria-label');
    }
    show(active, false);
    selectors.forEach((button, index) => button.addEventListener('click', () => show(index)));
    document.querySelectorAll('[data-step]').forEach(button => {
        button.addEventListener('click', () => show(active + Number(button.dataset.step)));
    });
    const gallery = document.querySelector('.showcase');
    gallery.addEventListener('keydown', event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        show(active + (event.key === 'ArrowRight' ? 1 : -1));
        if (event.target.closest('[data-select]')) selectors[active].focus();
    });
    let touchStart = null;
    deck.addEventListener('touchstart', event => {
        touchStart = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    deck.addEventListener('touchcancel', () => { touchStart = null; }, { passive: true });
    deck.addEventListener('touchend', event => {
        if (!touchStart) return;
        const dx = event.changedTouches[0].clientX - touchStart.clientX;
        const dy = event.changedTouches[0].clientY - touchStart.clientY;
        touchStart = null;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) show(active + (dx < 0 ? 1 : -1));
    }, { passive: true });
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
        opening.addEventListener('pointermove', event => {
            if (reduced.matches) return;
            const rect = opening.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width - .5;
            const y = (event.clientY - rect.top) / rect.height - .5;
            opening.style.setProperty('--mx', x * 20 + 'px');
            opening.style.setProperty('--my', y * 12 + 'px');
            opening.style.setProperty('--turn', x * 2.3 + 'deg');
        });
        opening.addEventListener('pointerleave', () => {
            ['--mx','--my','--turn'].forEach(key => opening.style.removeProperty(key));
        });
        deck.addEventListener('pointermove', event => {
            if (reduced.matches) return;
            const rect = deck.getBoundingClientRect();
            deck.style.setProperty('--tilt', ((event.clientX - rect.left) / rect.width - .5) * 16 + 'deg');
        });
        deck.addEventListener('pointerleave', () => deck.style.removeProperty('--tilt'));
    }
    if ('IntersectionObserver' in window) {
        let queued = false;
        function depth() {
            if (queued || reduced.matches) return;
            queued = true;
            requestAnimationFrame(() => {
                opening.style.setProperty('--lift', Math.min(55, window.scrollY * .12) + 'px');
                queued = false;
            });
        }
        new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) window.addEventListener('scroll', depth, { passive: true });
            else window.removeEventListener('scroll', depth);
        }).observe(opening);
    }
})();
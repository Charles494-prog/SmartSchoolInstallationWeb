/* Install guide as a notebook: one step per page, Previous/Next, arrow keys, swipe, page index,
   deep links (#install-step-3), click-to-zoom screenshots. Without JS the steps stay a stacked list. */
(() => {
    'use strict';
    const panel = document.getElementById('install-steps');
    const list = document.getElementById('steps');
    if (!panel || !list) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const str = (k) => panel.querySelector(`[data-nb="${k}"]`)?.textContent || k;
    const HASH = /^#install-step-(\d+)$/;
    let cur = 0; let ui = null; let dialog = null;

    const pages = () => [...list.children];

    function icon(d) {
        return `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
    }

    function buildUi() {
        panel.classList.add('nb-on');
        panel.setAttribute('role', 'region');
        panel.setAttribute('aria-roledescription', 'carousel');
        list.setAttribute('aria-live', 'off');
        const bar = document.createElement('div');
        bar.className = 'nb-bar';
        bar.innerHTML = `<button type="button" class="nb-btn nb-prev">${icon('M15 5l-7 7 7 7')}<span></span></button>
            <p class="nb-count"></p>
            <button type="button" class="nb-btn nb-next"><span></span>${icon('M9 5l7 7-7 7')}</button>`;
        const dots = document.createElement('div');
        dots.className = 'nb-dots';
        const live = document.createElement('p');
        live.className = 'nb-live'; live.setAttribute('aria-live', 'polite'); live.setAttribute('aria-atomic', 'true');
        const hint = document.createElement('p');
        hint.className = 'nb-hint';
        panel.append(bar, dots, hint, live);
        bar.querySelector('.nb-prev').addEventListener('click', () => go(cur - 1, true));
        bar.querySelector('.nb-next').addEventListener('click', () => go(cur + 1, true));
        dots.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) go(+b.dataset.i, true); });
        panel.addEventListener('keydown', onKey);
        swipe();
        list.addEventListener('click', (e) => { const b = e.target.closest('.nb-zoom'); if (b) zoom(b.querySelector('img')); });
        return { bar, dots, live, hint };
    }

    function onKey(e) {
        if (e.target.closest('input, textarea, select, [contenteditable], summary, pre')) return;
        const map = { ArrowLeft: cur - 1, ArrowRight: cur + 1, Home: 0, End: pages().length - 1 };
        if (!(e.key in map) || e.altKey || e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        go(map[e.key], true);
        // keep keyboard focus on the matching control so the user is never stranded on a hidden page
        if (e.target.closest('.nb-dots')) ui.dots.children[cur]?.focus();
    }

    function swipe() {
        let x0 = null; let y0 = 0;
        list.addEventListener('touchstart', (e) => { if (e.touches.length === 1) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; } }, { passive: true });
        list.addEventListener('touchend', (e) => {
            if (x0 === null) return;
            const dx = e.changedTouches[0].clientX - x0; const dy = e.changedTouches[0].clientY - y0; x0 = null;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(cur + (dx < 0 ? 1 : -1), true);
        }, { passive: true });
    }

    // called after every render (first load and each language switch replaces the <li>s)
    function setup() {
        const ps = pages(); if (!ps.length) return;
        ui ||= buildUi();
        const n = ps.length;
        panel.setAttribute('aria-label', str('label'));
        ui.bar.querySelector('.nb-prev span').textContent = str('prev');
        ui.bar.querySelector('.nb-next span').textContent = str('next');
        ui.hint.textContent = str('hint');
        ps.forEach((li, i) => {
            li.id = `install-step-${i + 1}`;
            li.setAttribute('role', 'group');
            li.setAttribute('aria-roledescription', 'slide');
            li.setAttribute('aria-label', `${str('step')} ${i + 1} ${str('of')} ${n}`);
            li.classList.add('in');
            // screenshot → zoom button
            const img = li.querySelector('.shot > img');
            if (img && !img.parentElement.matches('.nb-zoom')) {
                const b = document.createElement('button');
                b.type = 'button'; b.className = 'nb-zoom';
                img.replaceWith(b); b.append(img);
                b.insertAdjacentHTML('beforeend', `<span class="nb-zoom-ico">${icon('M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4M11 8v6M8 11h6')}</span>`);
            }
            if (img) img.parentElement.setAttribute('aria-label', `${str('zoom')}: ${img.alt}`);
        });
        ui.dots.setAttribute('aria-label', str('label'));
        ui.dots.replaceChildren(...ps.map((li, i) => {
            const b = document.createElement('button');
            b.type = 'button'; b.dataset.i = i; b.textContent = i + 1;
            b.setAttribute('aria-label', `${str('goto')} ${i + 1}: ${li.querySelector('h4')?.textContent || ''}`);
            return b;
        }));
        const m = HASH.exec(location.hash);
        const want = m ? Math.min(n, Math.max(1, +m[1])) - 1 : Math.min(cur, n - 1);
        go(want, false, !!m && !setup.done);
        setup.done = true;
    }

    function go(i, user, scrollTo = false) {
        const ps = pages(); const n = ps.length; if (!n) return;
        i = Math.max(0, Math.min(n - 1, i));
        const dir = i >= cur ? 'fwd' : 'back';
        const changed = i !== cur;
        cur = i;
        ps.forEach((li, k) => {
            li.hidden = k !== i;
            li.classList.remove('nb-turn-fwd', 'nb-turn-back');
        });
        if (user && changed && !reduce.matches) { void ps[i].offsetWidth; ps[i].classList.add(`nb-turn-${dir}`); }
        const label = `${str('step')} ${i + 1} ${str('of')} ${n}`;
        ui.bar.querySelector('.nb-count').textContent = label;
        ui.bar.querySelector('.nb-prev').disabled = i === 0;
        ui.bar.querySelector('.nb-next').disabled = i === n - 1;
        // a disabled button drops focus: move it to the other one
        if (user && document.activeElement?.disabled) ui.bar.querySelector(i === 0 ? '.nb-next' : '.nb-prev').focus();
        [...ui.dots.children].forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
        if (user) {
            ui.live.textContent = `${label}: ${ps[i].querySelector('h4')?.textContent || ''}`;
            history.replaceState(null, '', `#install-step-${i + 1}`);
            if (ps[i].classList.contains('celebrate')) ps[i].classList.add('go');
            const r = panel.getBoundingClientRect();
            if (r.top < 0) panel.scrollIntoView({ block: 'start', behavior: reduce.matches ? 'auto' : 'smooth' });
        }
        if (scrollTo) requestAnimationFrame(() => panel.scrollIntoView({ block: 'start' }));
    }

    function zoom(img) {
        if (!img) return;
        if (!dialog) {
            dialog = document.createElement('dialog');
            dialog.className = 'nb-dialog';
            dialog.innerHTML = `<button type="button" class="nb-btn nb-close">${icon('M6 6l12 12M18 6L6 18')}<span></span></button><img alt="">`;
            dialog.querySelector('.nb-close').addEventListener('click', () => dialog.close());
            dialog.addEventListener('click', (e) => { if (e.target === dialog || e.target.tagName === 'IMG') dialog.close(); });
            dialog.addEventListener('close', () => dialog.opener?.focus());
            document.body.append(dialog);
        }
        dialog.querySelector('.nb-close span').textContent = str('close');
        const big = dialog.querySelector('img');
        big.src = img.currentSrc || img.src; big.alt = img.alt;
        dialog.opener = img.parentElement;
        dialog.showModal();
        dialog.querySelector('.nb-close').focus();
    }

    addEventListener('hashchange', () => { const m = HASH.exec(location.hash); if (m && ui) go(+m[1] - 1, false, true); });
    document.addEventListener('ss:rendered', () => setTimeout(setup, 0));
    if (list.children.length) setup();
})();

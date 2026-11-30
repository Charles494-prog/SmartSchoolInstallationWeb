/* Requirements + Recommended setups: pen marks, highlighter rows, size picker, jargon notes. */
(() => {
    const NS = 'http://www.w3.org/2000/svg';
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const MARKS = {
        check: ['M5 17 C8 19 10 22 12 25 C15 17 20 10 27 5'],
        cross: ['M7 7 C13 13 19 19 25 25', 'M25 7 C19 13 13 19 7 25'],
        note: ['M16 5 C16 11 16 15 16.5 19', 'M16 25.5 L16.4 25.8'],
    };
    const svg = (kind, cls, paths, vb) => {
        const s = document.createElementNS(NS, 'svg');
        s.setAttribute('class', cls); s.setAttribute('viewBox', vb); s.setAttribute('aria-hidden', 'true');
        s.setAttribute('focusable', 'false'); if (kind) s.dataset.kind = kind;
        paths.forEach((d) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('pathLength', '1'); s.append(p); });
        return s;
    };

    function marks() {
        document.querySelectorAll('.rq [data-mark]').forEach((n, i) => {
            if (n.querySelector('.rq-mark')) return;
            const m = svg(n.dataset.mark, 'rq-mark', MARKS[n.dataset.mark], '0 0 32 32');
            n.style.setProperty('--i', String(i % 5));
            n.prepend(m);
        });
        const cards = document.querySelectorAll('.rq-card');
        if (!('IntersectionObserver' in window) || reduce.matches) { cards.forEach((c) => c.classList.add('rq-static')); return; }
        const io = new IntersectionObserver((es) => es.forEach((e) => {
            if (!e.isIntersecting) return;
            e.target.classList.add('rq-drawn'); io.unobserve(e.target);
        }), { threshold: 0.35 });
        cards.forEach((c) => io.observe(c));
    }

    function table() {
        const t = document.querySelector('.rq-table'); if (!t) return;
        const heads = [...t.querySelectorAll('thead th')].map((h) => h.textContent);
        t.querySelectorAll('tbody tr').forEach((tr) => {
            [...tr.children].forEach((c, i) => { if (c.tagName === 'TD') c.dataset.label = heads[i] || ''; });
            if (!tr.querySelector('.rq-circle')) tr.querySelector('th').append(svg(null, 'rq-circle', ['M10 8 C40 1 85 2 96 14 C102 26 80 36 48 37 C18 38 2 30 3 20 C4 11 18 5 34 4'], '0 0 100 40'));
            tr.querySelector('.rq-circle').setAttribute('preserveAspectRatio', 'none');
        });
        if (t.dataset.bound) return; t.dataset.bound = '1';
        // Tap (touch) toggles the highlighter on one row at a time.
        t.addEventListener('click', (e) => {
            const tr = e.target.closest('tbody tr'); if (!tr) return;
            const on = !tr.classList.contains('is-hl');
            t.querySelectorAll('tr.is-hl').forEach((r) => r.classList.remove('is-hl'));
            tr.classList.toggle('is-hl', on);
        });
    }

    function picker() {
        const box = document.querySelector('.rq-picker'); if (!box || box.dataset.bound) return; box.dataset.bound = '1';
        const out = box.querySelector('.rq-picker-out');
        box.addEventListener('click', (e) => {
            const b = e.target.closest('button[data-size]'); if (!b) return;
            const size = b.dataset.size;
            box.querySelectorAll('button[data-size]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
            const rows = document.querySelectorAll('.rq-table tbody tr');
            rows.forEach((r) => r.classList.remove('rq-picked'));
            // Next frame so the circle redraws from zero when switching sizes.
            requestAnimationFrame(() => rows.forEach((r) => r.classList.toggle('rq-picked', r.dataset.sizes.split(' ').includes(size))));
            const key = out.dataset.i18nKey || 'host.pick_out';
            out.textContent = window.__rqT ? window.__rqT(key) : out.dataset.text || '';
        });
    }

    function terms() {
        const list = document.querySelector('.rq-words-list'); if (!list || list.dataset.bound) return; list.dataset.bound = '1';
        const closeAll = (except) => list.querySelectorAll('.rq-term[aria-expanded="true"]').forEach((b) => { if (b !== except) b.setAttribute('aria-expanded', 'false'); });
        list.addEventListener('click', (e) => {
            const b = e.target.closest('.rq-term'); if (!b) return;
            closeAll(b); b.setAttribute('aria-expanded', String(b.getAttribute('aria-expanded') !== 'true'));
        });
        document.addEventListener('click', (e) => { if (!e.target.closest('.rq-words-list')) closeAll(); });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });
    }

    // Picker caption comes from i18n: fetch the active dictionary lazily.
    const dicts = {};
    async function caption() {
        const lang = document.documentElement.lang === 'tl' ? 'tl' : 'en';
        try { dicts[lang] = dicts[lang] || await (await fetch(`i18n/${lang}.json`)).json(); } catch { return; }
        window.__rqT = (k) => dicts[lang][k] || dicts.en?.[k] || '';
        const out = document.querySelector('.rq-picker-out');
        if (out && out.textContent) out.textContent = window.__rqT('host.pick_out');
    }

    const init = () => { marks(); table(); picker(); terms(); caption(); };
    document.addEventListener('ss:rendered', init);
    if (document.readyState !== 'loading') init(); else document.addEventListener('DOMContentLoaded', init);
})();
